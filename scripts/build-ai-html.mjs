import { readFile, writeFile, rename } from 'node:fs/promises';

const source = await readFile('dist/index.html', 'utf8');
const title = 'Mydeen AI | Mohamed Mydeen’s Portfolio Assistant';
const description = "Chat with Mydeen AI to explore Mohamed Mydeen's projects, skills, internships, resume and contact information.";
let html = source.replace(/<script>\s*\(function \(\) \{[\s\S]*?<\/script>/, '');
html = html.replace(/<title>[^<]*<\/title>/, `<title>${title}</title>`);
const meta = (name, value) => {
  const pattern = new RegExp(`(<meta (?:name|property)="${name}" content=")[^"]*("\\s*\\/?>)`);
  if (!pattern.test(html)) throw new Error(`Missing metadata: ${name}`);
  html = html.replace(pattern, `$1${value}$2`);
};
meta('description', description);
meta('keywords', 'Mydeen AI, Mohamed Mydeen AI, Mohamed Mydeen portfolio assistant, Mohamed Mydeen projects, Mohamed Mydeen skills, developer portfolio chatbot');
meta('theme-color', '#191919');
meta('og:site_name', 'Mydeen AI');
meta('og:title', title);
meta('og:description', description);
meta('og:url', 'https://ai.mohamedmydeen.dev/');
meta('twitter:title', title);
meta('twitter:description', description);
html = html.replace('<link rel="canonical" href="https://mohamedmydeen.dev/" />', '<link rel="canonical" href="https://ai.mohamedmydeen.dev/" />');
html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'Mydeen AI', url: 'https://ai.mohamedmydeen.dev/', description })}</script>`);
html = html.replace(/<noscript>[\s\S]*?<\/noscript>/, '<noscript><main><h1>Mydeen AI</h1><p>Explore Mohamed Mydeen’s projects, skills and experience with his portfolio assistant.</p><p><a href="https://mohamedmydeen.dev/">Visit Mohamed Mydeen’s portfolio</a></p></main></noscript>');
html = html.replace('</head>', '<link rel="manifest" href="/manifest-ai.webmanifest" /></head>');
// Preserve the existing AI favicon asset.
html = html.replace(/<link rel="(?:icon|shortcut icon|apple-touch-icon)"[^>]*>/g, '').replace('</head>', '<link rel="icon" type="image/png" href="/mydeenai-icon.png" /><link rel="apple-touch-icon" href="/mydeenai-icon.png" /></head>');
await writeFile('dist/ai.html', html);

// Vercel gives static files precedence over rewrites. Preserve the main
// portfolio files under internal names so the public URLs can be host-aware.
await rename('dist/robots.txt', 'dist/portfolio-robots.txt');
await rename('dist/sitemap.xml', 'dist/portfolio-sitemap.xml');
