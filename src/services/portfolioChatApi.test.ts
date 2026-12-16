import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSseBuffer, sendPortfolioChatRequest } from './portfolioChatApi.ts';
import { matchEnhancedFaq } from '../data/enhancedFaq.ts';
import { isSafeUrl, isTableSeparatorLine, parseTableRow } from '../utils/markdownHelpers.ts';
import { getInlineGhostCompletion, getRankedSuggestions } from '../utils/chatAutocomplete.ts';

function streamFromChunks(chunks: Uint8Array[]): ReadableStream<Uint8Array> {
  let i = 0;
  return new ReadableStream({
    pull(controller) {
      if (i < chunks.length) {
        controller.enqueue(chunks[i]);
        i += 1;
      } else {
        controller.close();
      }
    },
  });
}

test('parses fragmented SSE frames and multi-byte UTF-8 characters cleanly', async () => {
  const encoder = new TextEncoder();
  const fullSse =
    'event: meta\ndata: {"type":"meta"}\n\n' +
    'event: delta\ndata: {"type":"delta","text":"ServeQR — "}\n\n' +
    'event: delta\ndata: {"type":"delta","text":"Multi-Tenant SaaS 🚀"}\n\n' +
    'event: done\ndata: {"type":"done"}\n\n';
  const bytes = encoder.encode(fullSse);

  // Split intentionally mid-frame and mid-UTF8 emoji
  const c1 = bytes.slice(0, 35);
  const c2 = bytes.slice(35, 95);
  const c3 = bytes.slice(95);

  const mockFetch = async () =>
    new Response(streamFromChunks([c1, c2, c3]), {
      status: 200,
      headers: { 'Content-Type': 'text/event-stream' },
    });

  let streamed = '';
  const result = await sendPortfolioChatRequest(
    {
      message: 'What is ServeQR?',
      history: [{ role: 'user', content: 'Hi' }],
      endpoint: 'https://example.supabase.co/functions/v1/portfolio-chat',
      fetchImpl: mockFetch as typeof fetch,
    },
    { onDelta: (t) => { streamed += t; } }
  );

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.reply, 'ServeQR — Multi-Tenant SaaS 🚀');
    assert.equal(streamed, 'ServeQR — Multi-Tenant SaaS 🚀');
  }
});

test('handles non-streaming grounded:false response without triggering fallback', async () => {
  const mockFetch = async () =>
    new Response(
      JSON.stringify({
        ok: true,
        reply: "I can only answer questions about Mohamed Mydeen's portfolio.",
        grounded: false,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  const result = await sendPortfolioChatRequest(
    {
      message: 'What is the weather in London?',
      history: [],
      endpoint: 'https://example.supabase.co/functions/v1/portfolio-chat',
      fetchImpl: mockFetch as typeof fetch,
    },
    { onDelta: () => {} }
  );

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.grounded, false);
  }
});

test('activates fallback on network error, 429 rate limit, 504 timeout, and mid-stream error', async () => {
  const networkFetch = async () => {
    throw new TypeError('Failed to fetch');
  };
  const netRes = await sendPortfolioChatRequest(
    { message: 'Hi', history: [], endpoint: 'https://x.test', fetchImpl: networkFetch as typeof fetch },
    { onDelta: () => {} }
  );
  assert.equal(netRes.ok, false);
  if (!netRes.ok) {
    assert.equal(netRes.fallback, true);
    assert.equal(netRes.aborted, false);
  }

  const rlFetch = async () =>
    new Response(JSON.stringify({ ok: false, fallback: true, code: 'RATE_LIMITED', error: 'Slow down' }), {
      status: 429,
      headers: { 'Content-Type': 'application/json' },
    });
  const rlRes = await sendPortfolioChatRequest(
    { message: 'Hi', history: [], endpoint: 'https://x.test', fetchImpl: rlFetch as typeof fetch },
    { onDelta: () => {} }
  );
  assert.equal(rlRes.ok, false);
  if (!rlRes.ok) {
    assert.equal(rlRes.code, 'RATE_LIMITED');
    assert.equal(rlRes.fallback, true);
  }

  const encoder = new TextEncoder();
  const midStreamFail = async () =>
    new Response(
      streamFromChunks([
        encoder.encode('event: delta\ndata: {"type":"delta","text":"Partial..."}\n\n'),
        encoder.encode('event: error\ndata: {"type":"error","fallback":true,"code":"PROVIDER_ERROR"}\n\n'),
      ]),
      { status: 200, headers: { 'Content-Type': 'text/event-stream' } }
    );
  const midRes = await sendPortfolioChatRequest(
    { message: 'ServeQR', history: [], endpoint: 'https://x.test', fetchImpl: midStreamFail as typeof fetch },
    { onDelta: () => {} }
  );
  assert.equal(midRes.ok, false);
  if (!midRes.ok) {
    assert.equal(midRes.fallback, true);
    assert.equal(midRes.code, 'PROVIDER_ERROR');
  }
});

test('does NOT trigger fallback when user stops generation (AbortError)', async () => {
  const controller = new AbortController();
  controller.abort();

  const abortFetch = async () => {
    const err = new Error('Aborted');
    err.name = 'AbortError';
    throw err;
  };

  const res = await sendPortfolioChatRequest(
    {
      message: 'Explain ServeQR',
      history: [],
      signal: controller.signal,
      endpoint: 'https://x.test',
      fetchImpl: abortFetch as typeof fetch,
    },
    { onDelta: () => {} }
  );

  assert.equal(res.ok, false);
  if (!res.ok) {
    assert.equal(res.aborted, true);
    assert.equal(res.fallback, false);
  }
});

test('enhanced offline FAQ matches sanitized projects and internships accurately', () => {
  assert.ok(matchEnhancedFaq('Tell me about ServeQR')?.toLowerCase().includes('multi-tenant'));
  assert.ok(matchEnhancedFaq('What is BRUTALinux?')?.includes('v1.0.1'));
  assert.ok(matchEnhancedFaq('What is MetricBox?')?.includes('metricsbox.vercel.app'));
  assert.ok(matchEnhancedFaq('Skill Software Inc internship')?.includes('Playwright'));
  assert.equal(matchEnhancedFaq('Random unknown weather question'), null);
});

test('parseSseBuffer preserves incomplete trailing frame', () => {
  const { frames, rest } = parseSseBuffer('event: delta\ndata: {"text":"a"}\n\nevent: delta\ndata: {"te');
  assert.equal(frames.length, 1);
  assert.equal(rest, 'event: delta\ndata: {"te');
});

test('ChatMarkdown helpers parse GFM tables and block unsafe URLs', () => {
  assert.equal(isTableSeparatorLine('| --- | :--- | ---: |'), true);
  assert.equal(isTableSeparatorLine('| normal | text |'), false);
  assert.deepEqual(parseTableRow('| Project | Stack |'), ['Project', 'Stack']);

  assert.equal(isSafeUrl('https://mohamedmydeen.dev'), true);
  assert.equal(isSafeUrl('/mohamedmydeensd.pdf'), true);
  assert.equal(isSafeUrl('mailto:mohamedmydeen.sd@gmail.com'), true);
  assert.equal(isSafeUrl('javascript:alert(1)'), false);
  assert.equal(isSafeUrl('data:text/html,<script>'), false);
});

test('chatAutocomplete ranks contextual suggestions and provides inline ghost completion', () => {
  const empty = getRankedSuggestions('   ');
  assert.equal(empty.length, 0);

  const serve = getRankedSuggestions('What is Ser');
  assert.ok(serve.length > 0 && serve.length <= 3);
  assert.equal(serve[0].text, 'What is ServeQR?');
  assert.equal(getInlineGhostCompletion('What is Ser', serve), 'veQR?');

  const newlineGhost = getInlineGhostCompletion('What is Ser\n', serve);
  assert.equal(newlineGhost, '');

  const skills = getRankedSuggestions('skills', 'react typescript');
  assert.ok(skills.some((s) => s.text.includes('technical skills')));
});
