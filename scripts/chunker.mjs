import { createHash } from 'node:crypto';

/**
 * Rough token estimator (~4 chars per token for English/Markdown).
 */
export function estimateTokens(text) {
  return Math.ceil(text.trim().length / 4);
}

/**
 * Deterministic SHA-256 hash for idempotent deduplication.
 */
export function computeContentHash(source, section, content) {
  return createHash('sha256')
    .update(`${source}::${section}::${content.trim()}`)
    .digest('hex');
}

function hasBodyContent(text) {
  const withoutHeadings = text
    .split(/\r?\n/)
    .filter((line) => !/^\s*#{1,6}\s+/.test(line) && !/^\s*---\s*$/.test(line))
    .join('')
    .trim();
  return withoutHeadings.length > 0;
}

/**
 * Heading-aware Markdown chunker targeting 200-350 tokens per chunk
 * with limited overlap, preserved parent-section context, and zero heading-only chunks.
 */
export function chunkMarkdown(markdown, source, options = {}) {
  const maxTokens = options.maxTokens ?? 320;
  const overlapSentences = options.overlapSentences ?? 1;

  const lines = markdown.split(/\r?\n/);
  const sections = [];
  let docTitle = '';
  let currentH2 = '';
  let currentSection = 'Overview';
  let buffer = [];

  const flushSection = () => {
    const text = buffer.join('\n').trim();
    if (text && hasBodyContent(text)) {
      sections.push({ section: currentSection, text });
    }
    buffer = [];
  };

  for (const line of lines) {
    if (line.startsWith('# ')) {
      flushSection();
      docTitle = line.slice(2).trim();
      currentH2 = '';
    } else if (line.startsWith('## ')) {
      flushSection();
      currentH2 = line.slice(3).trim();
      currentSection = docTitle ? `${docTitle} > ${currentH2}` : currentH2;
      buffer.push(line);
    } else if (line.startsWith('### ')) {
      flushSection();
      const h3 = line.slice(4).trim();
      const parts = [docTitle, currentH2, h3].filter(Boolean);
      currentSection = parts.join(' > ');
      if (currentH2) {
        buffer.push(`## ${currentH2}`);
      }
      buffer.push(line);
    } else {
      buffer.push(line);
    }
  }
  flushSection();

  const chunks = [];
  for (const { section, text } of sections) {
    if (estimateTokens(text) <= maxTokens) {
      chunks.push({
        source,
        section,
        content: text,
        content_hash: computeContentHash(source, section, text),
      });
      continue;
    }

    const paragraphs = text.split(/\n{2,}/);
    let current = [];
    let prevTail = '';

    for (const para of paragraphs) {
      const candidate = [...current, para].join('\n\n');
      if (current.length > 0 && estimateTokens(candidate) > maxTokens) {
        const chunkText = current.join('\n\n').trim();
        chunks.push({
          source,
          section,
          content: chunkText,
          content_hash: computeContentHash(source, section, chunkText),
        });
        const sentences = chunkText.split(/(?<=[.!?])\s+/);
        prevTail = sentences.slice(-overlapSentences).join(' ');
        current = prevTail ? [`[${section}]\n${prevTail}`, para] : [`[${section}]`, para];
      } else {
        current.push(para);
      }
    }

    if (current.length > 0) {
      const chunkText = current.join('\n\n').trim();
      chunks.push({
        source,
        section,
        content: chunkText,
        content_hash: computeContentHash(source, section, chunkText),
      });
    }
  }

  return chunks;
}
