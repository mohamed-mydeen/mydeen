import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chunkMarkdown } from './chunker.mjs';

const SANITIZED_KNOWLEDGE_FILES = [
  'knowledge/sanitized/about-me.md',
  'knowledge/sanitized/projects.md',
];

const MAX_EMBED_CHARS = 2000;

export async function getEmbedding(text, embedUrl, authToken) {
  if (text.length > MAX_EMBED_CHARS) {
    throw new Error(`Chunk exceeds gte-small input limit (${text.length} > ${MAX_EMBED_CHARS} chars)`);
  }

  const res = await fetch(embedUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${authToken}`,
    },
    body: JSON.stringify({ input: text }),
  });

  if (!res.ok) {
    throw new Error(`Embedding request failed (${res.status}): ${await res.text()}`);
  }

  const data = await res.json();
  if (!Array.isArray(data.embedding) || data.embedding.length !== 384) {
    throw new Error(`Expected 384-dim gte-small embedding, got ${data.embedding?.length}`);
  }
  return data.embedding;
}

async function main() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const ingestionSecret = process.env.INGESTION_SECRET || serviceKey;
  const embedUrl =
    process.env.SUPABASE_EMBED_FUNCTION_URL ||
    (supabaseUrl ? `${supabaseUrl}/functions/v1/embed-knowledge` : '');

  if (!supabaseUrl || !serviceKey || !embedUrl || !ingestionSecret) {
    console.error('Missing SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, or embed-knowledge configuration.');
    process.exit(1);
  }

  const allChunks = [];
  for (const relPath of SANITIZED_KNOWLEDGE_FILES) {
    const raw = await readFile(resolve(process.cwd(), relPath), 'utf8');
    allChunks.push(...chunkMarkdown(raw, relPath));
  }

  const existingRes = await fetch(
    `${supabaseUrl}/rest/v1/portfolio_documents?select=id,content_hash`,
    {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
    }
  );
  if (!existingRes.ok) {
    throw new Error(`Failed to fetch existing documents: ${await existingRes.text()}`);
  }
  const existingRows = await existingRes.json();
  const existingHashes = new Set(existingRows.map((r) => r.content_hash));
  const currentHashes = new Set(allChunks.map((c) => c.content_hash));

  const newChunks = allChunks.filter((c) => !existingHashes.has(c.content_hash));

  // 1. Generate and validate ALL embeddings BEFORE mutating or deleting anything in the DB.
  //    If any embedding fails, existing valid knowledge remains completely untouched.
  const preparedRecords = [];
  for (const chunk of newChunks) {
    const embedding = await getEmbedding(chunk.content, embedUrl, ingestionSecret);
    preparedRecords.push({ ...chunk, embedding });
  }

  // 2. Insert new/updated chunks first
  for (const record of preparedRecords) {
    const insRes = await fetch(`${supabaseUrl}/rest/v1/portfolio_documents`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
        Prefer: 'resolution=merge-duplicates',
      },
      body: JSON.stringify(record),
    });
    if (!insRes.ok) {
      throw new Error(`Failed to insert chunk (${record.section}): ${await insRes.text()}`);
    }
  }

  // 3. Only after all new chunks succeed, remove stale chunks
  const staleIds = existingRows
    .filter((r) => !currentHashes.has(r.content_hash))
    .map((r) => r.id);

  if (staleIds.length > 0) {
    const delRes = await fetch(
      `${supabaseUrl}/rest/v1/portfolio_documents?id=in.(${staleIds.join(',')})`,
      {
        method: 'DELETE',
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
      }
    );
    if (!delRes.ok) {
      throw new Error(`Failed to delete stale chunks: ${await delRes.text()}`);
    }
    console.log(`Removed ${staleIds.length} stale chunk(s).`);
  }

  console.log(
    `Ingestion complete: ${allChunks.length} total chunks, ${preparedRecords.length} inserted, ${existingHashes.size} already up-to-date.`
  );
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('ingest-knowledge.mjs')) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
