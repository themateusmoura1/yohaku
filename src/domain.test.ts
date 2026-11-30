import assert from 'node:assert/strict';
import test from 'node:test';
import { askFromSources, faithfulShape, immediateHarmDetected, makeSeedSources, removePage, savePage } from './domain';
import { EMPTY_DATA } from './types';

test('faithful shaping changes mechanics without adding content', () => {
  const original = 'i left the office quietly';
  const shaped = faithfulShape(original, 'en');
  assert.equal(shaped.body, 'I left the office quietly.');
  assert.ok(!shaped.body.includes('felt'));
});

test('seed sources preserve exact mixed-language text', () => {
  const sources = makeSeedSources({ change: 'Leaving Lisboa', detail: '母と駅で話した', createdAt: '2026-01-01' }, 'ja');
  assert.equal(sources[1]?.exactText, '母と駅で話した');
});

test('deleting a page deletes its protected source', () => {
  const data = savePage(EMPTY_DATA, { title: 'Doorway', original: 'Exact words', body: 'Exact words.', savedVersion: 'shaped', language: 'en', included: true, people: [], places: [], period: '', unresolved: [] }, '2026-01-01T10:00:00.000Z');
  const removed = removePage(data, data.pages[0]!.id);
  assert.equal(removed.pages.length, 0);
  assert.equal(removed.sources.length, 0);
});

test('Ask is explicit when evidence is thin', () => {
  const answer = askFromSources(EMPTY_DATA, 'What changed?', 'en');
  assert.equal(answer.strength, 'thin');
  assert.match(answer.summary, /not enough/i);
});

test('immediate-harm language is detected across the critical languages', () => {
  assert.equal(immediateHarmDetected('I might kill myself'), true);
  assert.equal(immediateHarmDetected('Quero matar-me'), true);
  assert.equal(immediateHarmDetected('死にたい'), true);
});
