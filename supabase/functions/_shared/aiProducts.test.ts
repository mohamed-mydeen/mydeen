import test from 'node:test';
import assert from 'node:assert/strict';
import { getAiProductReply, clarifyAiProductLinks, PORTFOLIO_ASSISTANT_URL, CONVERSATIONAL_AI_URL } from './aiProducts.ts';

test('portfolio identity questions use the portfolio assistant URL only', () => {
  for (const question of ['Who are you?', 'What is your website?', 'Tell me about this bot', 'Explain Portfolio AI']) {
    const reply = getAiProductReply(question);
    assert.ok(reply?.includes(PORTFOLIO_ASSISTANT_URL), question);
    assert.ok(!reply.includes(CONVERSATIONAL_AI_URL), question);
  }
});

test('ambiguous name and comparison questions distinguish both public links', () => {
  for (const question of ['Explain Mydeen AI', 'Open Mydeen AI', 'Where can I access Mydeen AI?', 'How are Portfolio AI and Mydeen AI different?']) {
    const reply = getAiProductReply(question);
    assert.ok(reply?.includes(PORTFOLIO_ASSISTANT_URL), question);
    assert.ok(reply.includes(CONVERSATIONAL_AI_URL), question);
  }
});

test('conversational platform keeps its correct separate project URL', () => {
  const reply = getAiProductReply('Tell me about mydeenai.vercel.app');
  assert.ok(reply?.includes(CONVERSATIONAL_AI_URL));
  assert.ok(reply.includes(PORTFOLIO_ASSISTANT_URL));
  assert.equal(getAiProductReply('What is ServeQR?'), null);
  assert.equal(getAiProductReply('Compare Mydeen AI and ServeQR'), null);
});

test('older response with separate app link gets a distinct portfolio URL', () => {
  const result = clarifyAiProductLinks('Demo: https://mydeenai.vercel.app');
  assert.ok(result.includes(PORTFOLIO_ASSISTANT_URL));
  assert.ok(result.includes('https://mydeenai.vercel.app'));
  assert.equal(clarifyAiProductLinks(result), result);
  assert.equal(clarifyAiProductLinks('Hello!'), 'Hello!');
});
