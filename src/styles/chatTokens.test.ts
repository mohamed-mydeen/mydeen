import test from 'node:test';
import assert from 'node:assert/strict';
import { extractVerifiedPreviewLinks } from './chatTokens.ts';

test('portfolio AI subdomain has its own preview and never the main portfolio preview', () => {
  const previews = extractVerifiedPreviewLinks('Visit https://ai.mohamedmydeen.dev/');
  assert.deepEqual(previews.map(({ domain }) => domain), ['ai.mohamedmydeen.dev']);
  assert.equal(previews[0].label, 'Portfolio AI Assistant');
});

test('separate conversational app and portfolio assistant retain different links', () => {
  const previews = extractVerifiedPreviewLinks('Portfolio: https://ai.mohamedmydeen.dev/. App: https://mydeenai.vercel.app.');
  assert.deepEqual(previews.map(({ domain }) => domain), ['ai.mohamedmydeen.dev', 'mydeenai.vercel.app']);
  assert.equal(previews[1].label, 'Mydeen AI Conversational Platform');
});
