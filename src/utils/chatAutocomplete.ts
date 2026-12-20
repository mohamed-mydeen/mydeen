export interface AutocompleteSuggestion {
  text: string;
  keywords: string[];
  score: number;
}

export const ROTATING_PLACEHOLDERS = [
  'What is ServeQR?',
  "What are Mohamed's technical skills?",
  'Tell me about his internships.',
  'Explain BRUTALinux.',
  'What is MetricBox?',
  'How can I contact Mohamed?',
];

const SUGGESTION_BANK: Array<{ text: string; keywords: string[] }> = [
  { text: 'What is ServeQR?', keywords: ['serveqr', 'restaurant', 'qr', 'saas', 'kds', 'razorpay'] },
  { text: "What are Mohamed's technical skills?", keywords: ['skills', 'tech', 'stack', 'react', 'java', 'python', 'spring'] },
  { text: 'Tell me about his internships.', keywords: ['internship', 'internships', 'experience', 'skill software', 'asta'] },
  { text: 'Explain BRUTALinux.', keywords: ['brutalinux', 'linux', 'cinnamon', 'gtk', 'open source', 'bash'] },
  { text: 'What is MetricBox?', keywords: ['metricbox', 'metricsbox', 'analytics', 'mydeenlabs', 'saas'] },
  { text: 'How are Portfolio AI and Mydeen AI different?', keywords: ['mydeen ai', 'portfolio ai', 'assistant', 'ai', 'chatbot'] },
  { text: 'Tell me about the Mydeen AI conversational platform.', keywords: ['conversational ai', 'mydeenai.vercel.app', 'fastapi', 'ocr'] },
  { text: 'How does the portfolio assistant work?', keywords: ['portfolio chatbot', 'portfolio assistant', 'rag', 'pgvector', 'groq'] },
  { text: 'What is SafeCheck?', keywords: ['safecheck', 'phishing', 'security', 'url', 'deceptive', 'streamlit'] },
  { text: 'Tell me about Feast At Night.', keywords: ['feast', 'food', 'pwa', 'tidb', 'ordering'] },
  { text: "What is Mohamed's education and CGPA?", keywords: ['education', 'college', 'btech', 'cgpa', 'fxec', 'degree'] },
  { text: 'How can I contact Mohamed?', keywords: ['contact', 'email', 'linkedin', 'github', 'hire', 'reach'] },
  { text: "Where can I download Mohamed's resume?", keywords: ['resume', 'cv', 'pdf', 'download'] },
];

export function getRankedSuggestions(
  rawInput: string,
  recentContext = '',
  maxResults = 3
): AutocompleteSuggestion[] {
  const query = rawInput.trim().toLowerCase();
  if (!query) return [];

  const contextLower = recentContext.toLowerCase();
  const queryWords = query.split(/\s+/).filter(Boolean);

  const ranked: AutocompleteSuggestion[] = [];

  for (const item of SUGGESTION_BANK) {
    const textLower = item.text.toLowerCase();
    if (textLower === query) continue;

    let score = 0;
    if (textLower.startsWith(query)) {
      score += 100;
    } else if (textLower.includes(query)) {
      score += 60;
    }

    for (const word of queryWords) {
      if (word.length < 2) continue;
      if (textLower.includes(word)) score += 20;
      for (const kw of item.keywords) {
        if (kw.startsWith(word)) score += 18;
        else if (kw.includes(word)) score += 10;
      }
    }

    if (score > 0 && contextLower) {
      for (const kw of item.keywords) {
        if (contextLower.includes(kw)) {
          score += 6;
          break;
        }
      }
    }

    if (score > 0) {
      ranked.push({ text: item.text, keywords: item.keywords, score });
    }
  }

  return ranked.sort((a, b) => b.score - a.score).slice(0, maxResults);
}

/**
 * Returns the trailing ghost-text suffix only when the top suggestion
 * is a clean single-line prefix match of the user's current input.
 */
export function getInlineGhostCompletion(
  rawInput: string,
  suggestions: AutocompleteSuggestion[]
): string {
  if (!rawInput || rawInput.includes('\n') || suggestions.length === 0) return '';
  const top = suggestions[0].text;
  if (top.toLowerCase().startsWith(rawInput.toLowerCase()) && top.length > rawInput.length) {
    return top.slice(rawInput.length);
  }
  return '';
}
