const MODEL_NAME = 'gte-small';
const EXPECTED_DIMENSIONS = 384;
const MAX_INPUT_CHARS = 2000; // Safe bound for gte-small 512-token limit

const session = new Supabase.ai.Session(MODEL_NAME);

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Restrict access strictly to authorized server-side ingestion callers
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  const ingestionSecret = Deno.env.get('INGESTION_SECRET') || serviceKey;
  const authHeader = req.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!ingestionSecret || !token || token !== ingestionSecret) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  let body: { input?: unknown };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON payload' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (typeof body.input !== 'string' || !body.input.trim()) {
    return new Response(JSON.stringify({ error: 'Input must be a non-empty string' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const normalizedInput = body.input.trim();
  if (normalizedInput.length > MAX_INPUT_CHARS) {
    return new Response(
      JSON.stringify({ error: `Input exceeds maximum length of ${MAX_INPUT_CHARS} characters` }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const embedding = await session.run(normalizedInput, {
      mean_pool: true,
      normalize: true,
    });

    if (!Array.isArray(embedding) || embedding.length !== EXPECTED_DIMENSIONS) {
      return new Response(
        JSON.stringify({ error: 'Unexpected embedding dimensions from gte-small' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        model: MODEL_NAME,
        dimensions: EXPECTED_DIMENSIONS,
        embedding,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('Embedding generation error:', err);
    return new Response(JSON.stringify({ error: 'Failed to generate embedding' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
