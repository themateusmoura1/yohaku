import assert from 'node:assert/strict';
import test from 'node:test';
import { journalAsReadableText } from './exportCore';
import { savePage } from './domain';
import { EMPTY_DATA } from './types';

test('readable export includes both chosen page and protected original', () => {
  const data = savePage(EMPTY_DATA, { title: 'A title', original: 'raw exact words', body: 'A shaped page.', savedVersion: 'shaped', language: 'en', included: true, people: [], places: [], period: '', unresolved: [] }, '2026-01-01T00:00:00Z');
  const output = journalAsReadableText(data);
  assert.match(output, /A shaped page/);
  assert.match(output, /raw exact words/);
  assert.match(output, /Protected original/);
});
