export const PORTFOLIO_URL = 'https://mohamedmydeen.dev';
export const STANDALONE_AI_URL = 'https://ai.mohamedmydeen.dev';

/**
 * Determines whether the app is running on the standalone Mydeen AI subdomain
 * (`ai.mohamedmydeen.dev`) or local dev preview (`?mode=ai` / `ai.localhost`).
 */
export function isStandaloneAiHost(hostname?: string, search?: string): boolean {
  const host = (
    hostname ?? (typeof window !== 'undefined' ? window.location.hostname : '')
  ).toLowerCase();

  if (host === 'ai.mohamedmydeen.dev' || host === 'ai.localhost') {
    return true;
  }

  if (host === 'localhost' || host === '127.0.0.1') {
    const qs = search ?? (typeof window !== 'undefined' ? window.location.search : '');
    if (new URLSearchParams(qs).get('mode') === 'ai') {
      return true;
    }
  }

  return false;
}
