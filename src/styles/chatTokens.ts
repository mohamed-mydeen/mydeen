export const CHAT_TOKENS = {
  background: '#191919',
  assistantSurface: '#252525',
  userSurface: '#E9D18B',
  userText: '#191919',
  primaryText: '#F5F5F5',
  secondaryText: '#A1A1A1',
  composerSurface: '#262626',
  controlSurface: '#252525',
} as const;

export interface VerifiedLinkPreview {
  url: string;
  label: string;
  domain: string;
}

const KNOWN_LINK_PREVIEWS: Array<{ match: string; label: string; domain: string }> = [
  { match: 'github.com/mohamed-mydeen/BrutalLinux', label: 'BRUTALinux • GitHub', domain: 'github.com' },
  { match: 'metricsbox.vercel.app', label: 'MetricBox SaaS', domain: 'metricsbox.vercel.app' },
  { match: 'mydeenai.vercel.app', label: 'Mydeen AI Live Demo', domain: 'mydeenai.vercel.app' },
  { match: 'github.com/mohamed-mydeen/QR--Based-Order', label: 'ServeQR • GitHub', domain: 'github.com' },
  { match: 'blog.mohamedmydeen.dev', label: 'Mydeen Dev Blog', domain: 'blog.mohamedmydeen.dev' },
  { match: 'mohamedmydeen.dev', label: 'Mohamed Mydeen Portfolio', domain: 'mohamedmydeen.dev' },
];

export function extractVerifiedPreviewLinks(text: string): VerifiedLinkPreview[] {
  const seen = new Set<string>();
  const previews: VerifiedLinkPreview[] = [];

  for (const item of KNOWN_LINK_PREVIEWS) {
    if (text.includes(item.match) && !seen.has(item.match)) {
      seen.add(item.match);
      previews.push({
        url: `https://${item.match}`,
        label: item.label,
        domain: item.domain,
      });
    }
    if (previews.length >= 2) break;
  }

  return previews;
}
