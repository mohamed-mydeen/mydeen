export const PORTFOLIO_ASSISTANT_URL = 'https://ai.mohamedmydeen.dev/';
export const CONVERSATIONAL_AI_URL = 'https://mydeenai.vercel.app/';

export const PORTFOLIO_ASSISTANT_REPLY = `I'm **Mydeen AI (Portfolio Assistant)**, built to help visitors explore Mohamed Mydeen's projects, skills, internships, and resume, or contact him directly.

- **Technology:** Retrieval-augmented generation (RAG), Supabase Edge Functions, pgvector, embeddings, and Groq.
- **Official website:** [ai.mohamedmydeen.dev](${PORTFOLIO_ASSISTANT_URL})

This is separate from his general conversational AI project.`;

export const CONVERSATIONAL_AI_REPLY = `**Mydeen AI (Conversational Platform)** is Mohamed's separate full-stack AI project, with conversational chat, web search, PDF analysis, and OCR.

- **Tech stack:** React, TypeScript, FastAPI, Supabase, and Groq.
- **Project demo:** [mydeenai.vercel.app](${CONVERSATIONAL_AI_URL})

The portfolio-specific assistant you're using is at [ai.mohamedmydeen.dev](${PORTFOLIO_ASSISTANT_URL}).`;

export const AI_PRODUCTS_REPLY = `Mohamed has built two separate AI applications:

- **Portfolio Assistant (this chatbot):** Answers questions about Mohamed's work, experience, skills, resume and contact options using RAG. [Open Portfolio AI](${PORTFOLIO_ASSISTANT_URL})
- **Mydeen AI Conversational Platform:** A separate general conversational app with chat, web search and document analysis. [Open conversational app](${CONVERSATIONAL_AI_URL})`;

// Resolve identity and link questions without relying on ambiguous project names in RAG.
export function getAiProductReply(message: string): string | null {
  const q = message.toLowerCase().trim().replace(/[^a-z0-9.'\s]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!q) return null;
  const portfolio = /\b(?:portfolio (?:ai|assistant|chatbot|bot)|ai\.mohamedmydeen\.dev|this (?:ai|assistant|chatbot|bot|app)|your (?:website|url|link|identity))\b/.test(q);
  const conversational = /\b(?:mydeenai\.vercel\.app|conversational (?:ai|platform|app|assistant)|general(?: purpose)? (?:ai|chatbot)|mydeen ai (?:project|app))\b/.test(q);
  const named = /\bmydeen\s*ai\b/.test(q);
  const compare = /\b(?:difference|different|compare|versus|vs|same|both|two|distinct)\b/.test(q);
  // Leave unrelated multi-project and contact/resume requests to the regular pipeline.
  if (/\b(?:serveqr|brutalinux|metricbox|safecheck|feast at night)\b/.test(q)) return null;
  if ((portfolio && conversational) || (compare && (portfolio || conversational || named))) return AI_PRODUCTS_REPLY;
  if (/\b(?:who are you|what are you|introduce yourself|what is your name|what can you do|how can you help|where can i access you)\b/.test(q)) return PORTFOLIO_ASSISTANT_REPLY;
  if (portfolio) return PORTFOLIO_ASSISTANT_REPLY;
  if (conversational) return CONVERSATIONAL_AI_REPLY;
  if (named && /\b(?:rag|pgvector|embeddings)\b/.test(q)) return PORTFOLIO_ASSISTANT_REPLY;
  if (named && /\b(?:pdf|ocr|web search|document analysis|chat history|fastapi)\b/.test(q)) return CONVERSATIONAL_AI_REPLY;
  if (named && (/^mydeen\s*ai[. ]*$/.test(q) || /\b(?:what|which|where|how|tell|explain|describe|open|show|visit|access|link|url|website|demo|details)\b/.test(q))) return AI_PRODUCTS_REPLY;
  return null;
}

/** Keep server-generated project links distinct, including replies from older indexed knowledge. */
export function clarifyAiProductLinks(reply: string): string {
  if (!reply.includes('mydeenai.vercel.app') || reply.includes('ai.mohamedmydeen.dev')) return reply;
  return `${reply.trim()}\n\n**Portfolio Assistant:** [ai.mohamedmydeen.dev](${PORTFOLIO_ASSISTANT_URL}) is the separate assistant you're using now. The Vercel link is Mohamed's conversational AI project.`;
}
