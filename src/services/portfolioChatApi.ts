export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface StreamCallbacks {
  onMeta?: (meta: { latencyMs?: Record<string, number> }) => void;
  onDelta: (text: string) => void;
  onDone?: (meta: { latencyMs?: Record<string, number> }) => void;
}

export type ChatApiResult =
  | { ok: true; reply: string; grounded: boolean }
  | { ok: false; aborted: boolean; fallback: boolean; code: string; error: string };

export const DEFAULT_PORTFOLIO_CHAT_URL =
  'https://hcpghdxlknxgrowmnfjj.supabase.co/functions/v1/portfolio-chat';

export function getPortfolioChatUrl(): string {
  const configured = import.meta.env?.VITE_PORTFOLIO_CHAT_URL as string | undefined;
  return configured?.trim() || DEFAULT_PORTFOLIO_CHAT_URL;
}

export interface SseFrame {
  event: string;
  data: string;
}

/**
 * Parses complete SSE frames from a buffer and returns the remaining incomplete tail.
 */
export function parseSseBuffer(buffer: string): { frames: SseFrame[]; rest: string } {
  const normalized = buffer.replace(/\r\n/g, '\n');
  const parts = normalized.split('\n\n');
  const rest = parts.pop() ?? '';
  const frames: SseFrame[] = [];

  for (const rawFrame of parts) {
    const lines = rawFrame.split('\n');
    let event = 'message';
    const dataLines: string[] = [];

    for (const line of lines) {
      if (line.startsWith('event:')) {
        event = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trim());
      }
    }

    if (dataLines.length > 0) {
      frames.push({ event, data: dataLines.join('\n') });
    }
  }

  return { frames, rest };
}

export async function sendPortfolioChatRequest(
  params: {
    message: string;
    history: ChatTurn[];
    stream?: boolean;
    signal?: AbortSignal;
    endpoint?: string;
    fetchImpl?: typeof fetch;
  },
  callbacks: StreamCallbacks
): Promise<ChatApiResult> {
  const endpoint = params.endpoint || getPortfolioChatUrl();
  const fetchFn = params.fetchImpl || fetch;

  let res: Response;
  try {
    res = await fetchFn(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: params.message,
        history: params.history.slice(-4),
        stream: params.stream ?? true,
      }),
      signal: params.signal,
    });
  } catch (err) {
    const isAbort =
      (err instanceof Error && err.name === 'AbortError') || Boolean(params.signal?.aborted);
    return {
      ok: false,
      aborted: isAbort,
      fallback: !isAbort,
      code: isAbort ? 'ABORTED' : 'NETWORK_ERROR',
      error: isAbort ? 'Generation stopped.' : 'Network error.',
    };
  }

  const contentType = res.headers.get('content-type') || '';

  if (!res.ok) {
    let code = res.status === 429 ? 'RATE_LIMITED' : 'PROVIDER_ERROR';
    let error = 'Service temporarily unavailable.';
    let fallback = true;
    try {
      const errJson = (await res.json()) as Record<string, unknown>;
      if (typeof errJson.code === 'string') code = errJson.code;
      if (typeof errJson.error === 'string') error = errJson.error;
      if (typeof errJson.fallback === 'boolean') fallback = errJson.fallback;
    } catch {
      // Ignore non-JSON error body
    }
    return { ok: false, aborted: false, fallback, code, error };
  }

  // Non-streaming JSON response (e.g. grounded: false polite decline or stream: false)
  if (contentType.includes('application/json')) {
    try {
      const json = (await res.json()) as {
        ok?: boolean;
        reply?: string;
        grounded?: boolean;
        fallback?: boolean;
        code?: string;
        error?: string;
      };
      if (json.ok && typeof json.reply === 'string' && json.reply.trim()) {
        return { ok: true, reply: json.reply, grounded: Boolean(json.grounded) };
      }
      return {
        ok: false,
        aborted: false,
        fallback: json.fallback ?? true,
        code: json.code || 'PROVIDER_ERROR',
        error: json.error || 'Empty response.',
      };
    } catch {
      return {
        ok: false,
        aborted: false,
        fallback: true,
        code: 'INVALID_JSON',
        error: 'Invalid server response.',
      };
    }
  }

  // Streaming SSE response
  const reader = res.body?.getReader();
  if (!reader) {
    return {
      ok: false,
      aborted: false,
      fallback: true,
      code: 'STREAM_UNAVAILABLE',
      error: 'Stream body unavailable.',
    };
  }

  const decoder = new TextDecoder();
  let buffer = '';
  let accumulated = '';
  let streamErrorCode: string | null = null;
  let receivedDone = false;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parsed = parseSseBuffer(buffer);
      buffer = parsed.rest;

      for (const frame of parsed.frames) {
        let payload: Record<string, unknown> = {};
        try {
          payload = JSON.parse(frame.data) as Record<string, unknown>;
        } catch {
          continue;
        }

        if (frame.event === 'meta') {
          callbacks.onMeta?.({ latencyMs: payload.latencyMs as Record<string, number> | undefined });
        } else if (frame.event === 'delta' && typeof payload.text === 'string') {
          accumulated += payload.text;
          callbacks.onDelta(payload.text);
        } else if (frame.event === 'done') {
          receivedDone = true;
          callbacks.onDone?.({ latencyMs: payload.latencyMs as Record<string, number> | undefined });
        } else if (frame.event === 'error') {
          streamErrorCode = typeof payload.code === 'string' ? payload.code : 'PROVIDER_ERROR';
        }
      }
    }
    buffer += decoder.decode();
    if (buffer.trim()) {
      const tail = parseSseBuffer(`${buffer}\n\n`);
      for (const frame of tail.frames) {
        try {
          const payload = JSON.parse(frame.data) as Record<string, unknown>;
          if (frame.event === 'delta' && typeof payload.text === 'string') {
            accumulated += payload.text;
            callbacks.onDelta(payload.text);
          } else if (frame.event === 'done') {
            receivedDone = true;
          } else if (frame.event === 'error') {
            streamErrorCode = typeof payload.code === 'string' ? payload.code : 'PROVIDER_ERROR';
          }
        } catch {
          // Ignore malformed tail
        }
      }
    }
  } catch (err) {
    const isAbort =
      (err instanceof Error && err.name === 'AbortError') || Boolean(params.signal?.aborted);
    return {
      ok: false,
      aborted: isAbort,
      fallback: !isAbort,
      code: isAbort ? 'ABORTED' : 'STREAM_INTERRUPTED',
      error: isAbort ? 'Generation stopped.' : 'Stream interrupted.',
    };
  }

  if (streamErrorCode || !accumulated.trim() || (!receivedDone && !accumulated.trim())) {
    return {
      ok: false,
      aborted: false,
      fallback: true,
      code: streamErrorCode || 'EMPTY_STREAM',
      error: 'Incomplete stream response.',
    };
  }

  return { ok: true, reply: accumulated, grounded: true };
}
