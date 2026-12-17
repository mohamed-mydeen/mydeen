import { createClient } from 'jsr:@supabase/supabase-js@2';
import {
  buildGroundedSystemPrompt,
  buildGroqRequestBody,
  classifyFetchError,
  DEFAULT_GROQ_MODEL,
  DEFAULT_REASONING_EFFORT,
  extractVisibleAssistantContent,
  extractVisibleStreamDelta,
  getGreetingOrIdentityReply,
  INJECTION_REFUSAL,
  isAllowedOrigin,
  isPromptInjectionAttempt,
  OFF_TOPIC_DECLINE,
  PROVISIONAL_SIMILARITY_THRESHOLD,
  rankAndFilterDocs,
  type RetrievedDoc,
  TOP_K_RESULTS,
  trimContextDocs,
  validateChatPayload,
  withStageTimeout,
} from './lib.ts';

const EMBED_SESSION = new Supabase.ai.Session('gte-small');
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const EMBED_TIMEOUT_MS = 5_000;
const DB_TIMEOUT_MS = 5_000;
const GROQ_HEADERS_TIMEOUT_MS = 12_000;
const GROQ_STREAM_TIMEOUT_MS = 15_000;
const RATE_LIMIT_WINDOW_SEC = 60;
const RATE_LIMIT_MAX_REQ = 15;

function buildCorsHeaders(allowedOrigin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    Vary: 'Origin',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, apikey',
  };
  if (allowedOrigin) {
    headers['Access-Control-Allow-Origin'] = allowedOrigin;
  }
  return headers;
}

function jsonError(
  status: number,
  code: string,
  error: string,
  fallback: boolean,
  corsHeaders: Record<string, string>
): Response {
  return new Response(JSON.stringify({ ok: false, fallback, code, error }), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders },
  });
}

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

Deno.serve(async (req: Request) => {
  const allowedOrigin = isAllowedOrigin(
    req.headers.get('origin'),
    Deno.env.get('ALLOWED_ORIGIN') || ''
  );
  const corsHeaders = buildCorsHeaders(allowedOrigin);

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: allowedOrigin ? 204 : 403, headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return jsonError(405, 'METHOD_NOT_ALLOWED', 'Method not allowed.', false, corsHeaders);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const groqKey = Deno.env.get('GROQ_API_KEY');
  const groqModel = Deno.env.get('GROQ_MODEL') || DEFAULT_GROQ_MODEL;
  const reasoningEffort = Deno.env.get('GROQ_REASONING_EFFORT') || DEFAULT_REASONING_EFFORT;

  if (!supabaseUrl || !serviceKey || !groqKey) {
    return jsonError(
      503,
      'SERVICE_UNAVAILABLE',
      'Assistant service is temporarily unavailable.',
      true,
      corsHeaders
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return jsonError(400, 'INVALID_JSON', 'Invalid JSON request body.', false, corsHeaders);
  }

  const validated = validateChatPayload(rawBody);
  if (!validated.ok) {
    return jsonError(400, 'INVALID_REQUEST', validated.error, false, corsHeaders);
  }

  const { message, history, stream } = validated.data;

  // Prompt injection / secret extraction guard (returns 200 polite refusal, not FAQ fallback)
  if (isPromptInjectionAttempt(message)) {
    return new Response(
      JSON.stringify({
        ok: true,
        reply: INJECTION_REFUSAL,
        grounded: false,
        sources: [],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });

  // Atomic database-backed rate limiting (by hashed client IP)
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('cf-connecting-ip') ||
    'unknown';
  const ipHash = await sha256Hex(`${clientIp}:${Deno.env.get('RATE_LIMIT_SALT') || 'portfolio-rag'}`);

  const { data: rlData, error: rlError } = await supabaseAdmin.rpc(
    'check_and_increment_rate_limit',
    {
      p_ip_hash: ipHash,
      p_window_seconds: RATE_LIMIT_WINDOW_SEC,
      p_max_requests: RATE_LIMIT_MAX_REQ,
    }
  );

  if (rlError) {
    console.error('Rate limit RPC error:', rlError.message);
    return jsonError(503, 'DB_ERROR', 'Unable to verify rate limit.', true, corsHeaders);
  }

  const rlRow = Array.isArray(rlData) ? rlData[0] : rlData;
  if (rlRow && rlRow.allowed === false) {
    return jsonError(
      429,
      'RATE_LIMITED',
      'Too many requests. Please wait a moment and try again.',
      true,
      corsHeaders
    );
  }

  const greetingReply = getGreetingOrIdentityReply(message);
  if (greetingReply) {
    return new Response(
      JSON.stringify({
        ok: true,
        reply: greetingReply,
        grounded: true,
        sources: [],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  }

  // 1. Generate 384-dim query embedding using gte-small (5s stage timeout)
  const t0 = performance.now();
  let queryEmbedding: number[];
  try {
    queryEmbedding = (await withStageTimeout(
      EMBED_SESSION.run(message, {
        mean_pool: true,
        normalize: true,
      }) as Promise<number[]>,
      EMBED_TIMEOUT_MS,
      'embedding'
    )) as number[];
    if (!Array.isArray(queryEmbedding) || queryEmbedding.length !== 384) {
      throw new Error('Invalid embedding dimensions');
    }
  } catch (err) {
    const classified = classifyFetchError(err);
    console.error('Stage[embedding] failed:', classified.code);
    return jsonError(
      classified.isTimeout ? 504 : 503,
      classified.isTimeout ? 'TIMEOUT' : 'EMBEDDING_ERROR',
      classified.isTimeout ? 'Query embedding timed out.' : 'Unable to process query.',
      true,
      corsHeaders
    );
  }
  const t1 = performance.now();

  // 2. Vector similarity search via match_portfolio_docs + hybrid ranking (5s stage timeout)
  let rawMatches: RetrievedDoc[] | null = null;
  let matchError: { message: string } | null = null;
  try {
    const rpcResult = await withStageTimeout(
      supabaseAdmin.rpc('match_portfolio_docs', {
        query_embedding: queryEmbedding,
        match_threshold: 0.55,
        match_count: 10,
      }),
      DB_TIMEOUT_MS,
      'retrieval'
    );
    rawMatches = (rpcResult.data ?? null) as RetrievedDoc[] | null;
    matchError = rpcResult.error;
  } catch (err) {
    const classified = classifyFetchError(err);
    console.error('Stage[retrieval] failed:', classified.code);
    return jsonError(
      classified.isTimeout ? 504 : 503,
      classified.isTimeout ? 'TIMEOUT' : 'DB_ERROR',
      classified.isTimeout ? 'Knowledge retrieval timed out.' : 'Unable to retrieve knowledge.',
      true,
      corsHeaders
    );
  }
  const t2 = performance.now();

  if (matchError) {
    console.error('Stage[retrieval] RPC error');
    return jsonError(503, 'DB_ERROR', 'Unable to retrieve knowledge.', true, corsHeaders);
  }

  const topDocs = rankAndFilterDocs(
    message,
    rawMatches ?? [],
    PROVISIONAL_SIMILARITY_THRESHOLD,
    TOP_K_RESULTS
  );

  // Unrelated / unsupported question: polite decline (NOT an infrastructure failure)
  if (topDocs.length === 0) {
    return new Response(
      JSON.stringify({
        ok: true,
        reply: OFF_TOPIC_DECLINE,
        grounded: false,
        sources: [],
        latencyMs: {
          embed: Math.round(t1 - t0),
          retrieval: Math.round(t2 - t1),
          llm: 0,
          total: Math.round(t2 - t0),
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  }

  // 3. Call Groq LLM API with trimmed context + separate headers/stream timeouts
  const trimmedDocs = trimContextDocs(topDocs, 1100);
  const systemPrompt = buildGroundedSystemPrompt(trimmedDocs);
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.map((h) => ({ role: h.role, content: h.content })),
    { role: 'user', content: message },
  ];

  const controller = new AbortController();
  const headersTimeoutId = setTimeout(() => controller.abort(), GROQ_HEADERS_TIMEOUT_MS);

  let groqRes: Response;
  try {
    groqRes = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${groqKey}`,
      },
      body: JSON.stringify(buildGroqRequestBody(groqModel, messages, stream, reasoningEffort)),
      signal: controller.signal,
    });
    clearTimeout(headersTimeoutId);
  } catch (err) {
    clearTimeout(headersTimeoutId);
    const classified = classifyFetchError(err);
    console.error('Stage[groq_fetch] failed:', classified.code, 'name:', err instanceof Error ? err.name : 'unknown');
    return jsonError(classified.status, classified.code, classified.error, true, corsHeaders);
  }

  if (!groqRes.ok) {
    console.error('Stage[groq_http] status:', groqRes.status);
    return jsonError(
      groqRes.status === 429 ? 429 : 502,
      groqRes.status === 429 ? 'RATE_LIMITED' : 'PROVIDER_ERROR',
      groqRes.status === 429
        ? 'Too many requests. Please wait a moment and try again.'
        : 'Assistant provider is temporarily unavailable.',
      true,
      corsHeaders
    );
  }

  const sourcesMeta = topDocs.map((d) => ({
    source: d.source,
    section: d.section,
    similarity: Number(d.similarity.toFixed(4)),
  }));

  if (!stream) {
    const json = await withStageTimeout(groqRes.json(), GROQ_STREAM_TIMEOUT_MS, 'groq_json');
    const t3 = performance.now();
    const { content: reply, truncated } = extractVisibleAssistantContent(json);

    if (!reply) {
      console.error('Stage[groq_empty]', { truncated });
      return jsonError(
        502,
        'PROVIDER_ERROR',
        'Assistant provider returned an empty response.',
        true,
        corsHeaders
      );
    }

    console.info('Stage[latency_ms]', {
      embed: Math.round(t1 - t0),
      retrieval: Math.round(t2 - t1),
      llm: Math.round(t3 - t2),
      total: Math.round(t3 - t0),
      truncated,
    });
    return new Response(
      JSON.stringify({
        ok: true,
        reply,
        grounded: true,
        truncated,
        sources: sourcesMeta,
        latencyMs: {
          embed: Math.round(t1 - t0),
          retrieval: Math.round(t2 - t1),
          llm: Math.round(t3 - t2),
          total: Math.round(t3 - t0),
        },
      }),
      { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
    );
  }

  // Streaming SSE transformation with dedicated stream timeout
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = groqRes.body?.getReader();

  const sseStream = new ReadableStream({
    async start(streamController) {
      const streamTimeoutId = setTimeout(() => {
        controller.abort();
      }, GROQ_STREAM_TIMEOUT_MS);

      const sendEvent = (event: string, payload: unknown) => {
        streamController.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`)
        );
      };

      sendEvent('meta', {
        type: 'meta',
        sources: sourcesMeta,
        latencyMs: {
          embed: Math.round(t1 - t0),
          retrieval: Math.round(t2 - t1),
        },
      });

      if (!reader) {
        clearTimeout(streamTimeoutId);
        sendEvent('error', { type: 'error', fallback: true, code: 'PROVIDER_ERROR' });
        streamController.close();
        return;
      }

      let buffer = '';
      let visibleChars = 0;
      let inThinkBlock = false;
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed.startsWith('data:')) continue;
            const dataStr = trimmed.slice(5).trim();
            if (dataStr === '[DONE]') continue;
            try {
              const parsed = JSON.parse(dataStr);
              let delta = extractVisibleStreamDelta(parsed);
              if (!delta) continue;
              // Guard against <think>...</think> blocks in streamed content
              if (delta.includes('<think>')) inThinkBlock = true;
              if (inThinkBlock) {
                if (delta.includes('</think>')) {
                  delta = delta.split('</think>').pop() ?? '';
                  inThinkBlock = false;
                } else {
                  continue;
                }
              }
              if (delta.length > 0) {
                visibleChars += delta.length;
                sendEvent('delta', { type: 'delta', text: delta });
              }
            } catch {
              // Ignore partial SSE JSON frames
            }
          }
        }
        if (visibleChars === 0) {
          console.error('Stage[groq_stream_empty]');
          sendEvent('error', { type: 'error', fallback: true, code: 'PROVIDER_ERROR' });
          return;
        }
        const t3 = performance.now();
        console.info('Stage[latency_ms]', {
          embed: Math.round(t1 - t0),
          retrieval: Math.round(t2 - t1),
          llm: Math.round(t3 - t2),
          total: Math.round(t3 - t0),
        });
        sendEvent('done', {
          type: 'done',
          latencyMs: {
            embed: Math.round(t1 - t0),
            retrieval: Math.round(t2 - t1),
            llm: Math.round(t3 - t2),
            total: Math.round(t3 - t0),
          },
        });
      } catch (err) {
        const classified = classifyFetchError(err);
        sendEvent('error', { type: 'error', fallback: true, code: classified.code });
      } finally {
        clearTimeout(streamTimeoutId);
        streamController.close();
      }
    },
    cancel() {
      controller.abort();
      reader?.cancel();
    },
  });

  return new Response(sseStream, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      ...corsHeaders,
    },
  });
});
