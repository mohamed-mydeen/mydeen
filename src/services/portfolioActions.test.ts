import test from 'node:test';
import assert from 'node:assert/strict';
import { detectPortfolioAction, RESUME_URL } from './portfolioActions.ts';

test('detects resume download and view actions requiring explicit user click', () => {
  for (const prompt of [
    'Download resume',
    'resume',
    'resume?',
    '  CV  ',
    'send resume',
    'Share his CV please!',
    'Can I get his resume?',
  ]) {
    const dl = detectPortfolioAction(prompt);
    assert.equal(dl?.card.type, 'DOWNLOAD_RESUME', `Expected DOWNLOAD_RESUME for "${prompt}"`);
    assert.equal(dl?.card.url, RESUME_URL);
    assert.equal(dl?.executeImmediately, false);
  }

  const view = detectPortfolioAction('View his CV');
  assert.equal(view?.card.type, 'VIEW_RESUME');
  assert.equal(view?.executeImmediately, false);
});

test('distinguishes resume content or attachment questions from download actions', () => {
  assert.equal(detectPortfolioAction("What is on Mohamed's resume?"), null);
  assert.equal(detectPortfolioAction('What projects are listed in his CV?'), null);
  assert.equal(detectPortfolioAction('How can I attach my resume?'), null);
  assert.equal(detectPortfolioAction('Can I upload my CV here?'), null);
});

test('detects explicit internal section navigation and theme commands', () => {
  assert.equal(detectPortfolioAction('Go to projects')?.card.sectionId, 'work');
  assert.equal(detectPortfolioAction('Scroll to about')?.card.sectionId, 'about');
  assert.equal(detectPortfolioAction('Show skills')?.card.sectionId, 'skills');
  assert.equal(detectPortfolioAction('Jump to experience')?.card.sectionId, 'experience');
  assert.equal(detectPortfolioAction('Go to contact')?.card.sectionId, 'contact');
  assert.equal(detectPortfolioAction('Go to home')?.card.type, 'NAVIGATE_HOME');
  assert.equal(detectPortfolioAction('Scroll to top')?.card.type, 'SCROLL_TO_TOP');

  const theme = detectPortfolioAction('Switch to dark mode');
  assert.equal(theme?.card.type, 'CHANGE_THEME');
  assert.equal(theme?.executeImmediately, true);
});

test('detects verified external profiles and project open commands', () => {
  const gh = detectPortfolioAction('Open GitHub');
  assert.equal(gh?.card.type, 'OPEN_GITHUB');
  assert.equal(gh?.executeImmediately, false);

  const li = detectPortfolioAction('Open LinkedIn');
  assert.equal(li?.card.type, 'OPEN_LINKEDIN');
  assert.equal(li?.executeImmediately, false);

  const proj = detectPortfolioAction('Open BRUTALinux');
  assert.equal(proj?.card.type, 'OPEN_PROJECT');
  assert.ok(proj?.card.url?.includes('BrutalLinux'));
  assert.equal(proj?.executeImmediately, false);
});

test('distinguishes informational RAG questions from action commands', () => {
  assert.equal(detectPortfolioAction('What is ServeQR?'), null);
  assert.equal(detectPortfolioAction('Where did Mohamed complete his internships?'), null);
  assert.equal(detectPortfolioAction('What technologies does Mohamed know?'), null);
  assert.equal(detectPortfolioAction('Explain BRUTALinux.'), null);
});
