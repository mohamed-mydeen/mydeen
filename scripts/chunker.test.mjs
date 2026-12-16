import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chunkMarkdown, computeContentHash, estimateTokens } from './chunker.mjs';
import { getEmbedding } from './ingest-knowledge.mjs';

function cosineSimilarity(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

test('chunks sanitized knowledge files with preserved section context and bounded tokens', async () => {
  const about = await readFile(resolve(process.cwd(), 'knowledge/sanitized/about-me.md'), 'utf8');
  const projects = await readFile(resolve(process.cwd(), 'knowledge/sanitized/projects.md'), 'utf8');

  const chunks = [
    ...chunkMarkdown(about, 'knowledge/sanitized/about-me.md'),
    ...chunkMarkdown(projects, 'knowledge/sanitized/projects.md'),
  ];

  assert.ok(chunks.length >= 15, `Expected >= 15 chunks from detailed sanitized files, got ${chunks.length}`);
  for (const chunk of chunks) {
    assert.ok(chunk.section.length > 0, 'Section context must be preserved');
    assert.ok(chunk.content_hash.length === 64, 'SHA-256 content_hash must be 64 hex chars');
    assert.ok(estimateTokens(chunk.content) <= 350, `Chunk exceeded 350 tokens: ${chunk.section}`);
    assert.ok(chunk.content.length <= 2000, `Chunk exceeded gte-small 2000 char limit: ${chunk.section}`);
    const bodyOnly = chunk.content
      .split(/\r?\n/)
      .filter((l) => !/^\s*#{1,6}\s+/.test(l) && !/^\s*---\s*$/.test(l))
      .join('')
      .trim();
    assert.ok(bodyOnly.length > 0, `Heading-only chunk must not be emitted: ${chunk.section}`);
  }
  const internshipChunks = chunks.filter((c) => c.section.includes('Internships'));
  assert.equal(internshipChunks.length, 2, 'Expected both internship records to preserve parent Internships context');
});

test('sanitized files exclude internal QA/audit/branch findings', async () => {
  const about = await readFile(resolve(process.cwd(), 'knowledge/sanitized/about-me.md'), 'utf8');
  const projects = await readFile(resolve(process.cwd(), 'knowledge/sanitized/projects.md'), 'utf8');
  const combined = `${about}\n${projects}`;

  for (const forbidden of ['fix/qa-run1', 'in-memory token revocation', '54 in one place', 'Muballigh']) {
    assert.ok(!combined.includes(forbidden), `Sanitized files must not contain: ${forbidden}`);
  }
});

test('prevents duplicate chunks via deterministic content_hash', () => {
  const h1 = computeContentHash('knowledge/sanitized/projects.md', 'BRUTALinux', 'Neo-Brutalist Linux');
  const h2 = computeContentHash('knowledge/sanitized/projects.md', 'BRUTALinux', 'Neo-Brutalist Linux');
  const h3 = computeContentHash('knowledge/sanitized/projects.md', 'BRUTALinux', 'Updated description');

  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
});

test('getEmbedding rejects oversized input before calling endpoint', async () => {
  const oversized = 'a'.repeat(2001);
  await assert.rejects(
    () => getEmbedding(oversized, 'https://example.supabase.co/functions/v1/embed-knowledge', 'secret'),
    /exceeds gte-small input limit/
  );
});

test('cosine similarity ranks matching 384-dim vectors highest', () => {
  const query = Array.from({ length: 384 }, (_, i) => (i === 0 ? 1 : 0));
  const relevant = Array.from({ length: 384 }, (_, i) => (i === 0 ? 0.9 : 0.01));
  const unrelated = Array.from({ length: 384 }, (_, i) => (i === 100 ? 1 : 0));

  assert.ok(cosineSimilarity(query, relevant) > cosineSimilarity(query, unrelated));
});
