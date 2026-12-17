import test from 'node:test';
import assert from 'node:assert/strict';
import { isStandaloneAiHost } from './appMode.ts';

test('isStandaloneAiHost detects ai.mohamedmydeen.dev and local preview query', () => {
  assert.equal(isStandaloneAiHost('ai.mohamedmydeen.dev'), true);
  assert.equal(isStandaloneAiHost('AI.MOHAMEDMYDEEN.DEV'), true);
  assert.equal(isStandaloneAiHost('ai.localhost'), true);
  assert.equal(isStandaloneAiHost('localhost', '?mode=ai'), true);
  assert.equal(isStandaloneAiHost('127.0.0.1', '?mode=ai'), true);

  assert.equal(isStandaloneAiHost('mohamedmydeen.dev'), false);
  assert.equal(isStandaloneAiHost('www.mohamedmydeen.dev'), false);
  assert.equal(isStandaloneAiHost('localhost', ''), false);
  assert.equal(isStandaloneAiHost('mohamedmydeen.dev', '?mode=ai'), false);
});
