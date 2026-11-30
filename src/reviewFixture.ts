import type { AppData } from './types';
import { makeSeedSources, savePage } from './domain';

export function reviewFixtureData(base: AppData): AppData {
  const seed = { change: 'Leaving the studio after twelve years', detail: 'the blue mug still on my desk after everyone left', createdAt: '2026-06-02T18:00:00.000Z' };
  let data: AppData = { ...base, onboarded: true, seed, sources: makeSeedSources(seed, 'en'), settings: { ...base.settings, language: 'en', cloudConsent: true } };
  data = savePage(data, { title: 'The room after everyone left', original: 'I stood by the window after everyone left and kept looking at the blue mug on my desk. I wanted the freedom I had asked for, but I also wanted someone to say they understood what the place had cost me.', body: 'I stood by the window after everyone left and kept looking at the blue mug on my desk.\n\nI wanted the freedom I had asked for, but I also wanted someone to say they understood what the place had cost me.', savedVersion: 'shaped', language: 'en', included: true, people: ['Mara'], places: ['The studio'], period: 'Leaving the studio', unresolved: ['What do I want to carry into the next role?'] }, '2026-06-12T20:15:00.000Z');
  data = savePage(data, { title: 'The first quiet Monday', original: 'The first Monday without the studio was quiet. I did not miss the meetings. I missed being known without having to explain the whole history.', body: 'The first Monday without the studio was quiet. I did not miss the meetings.\n\nI missed being known without having to explain the whole history.', savedVersion: 'shaped', language: 'en', included: true, people: [], places: ['Home'], period: 'After the studio', unresolved: ['Can familiarity exist without the old role?'] }, '2026-06-23T09:30:00.000Z');
  return data;
}
