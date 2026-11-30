export type Language = 'en' | 'pt-PT' | 'ja';
export type Appearance = 'system' | 'light' | 'dark';

export type Seed = {
  change: string;
  detail: string;
  createdAt: string;
};

export type Source = {
  id: string;
  kind: 'seed' | 'page';
  pageId?: string;
  label: string;
  exactText: string;
  createdAt: string;
  included: boolean;
};

export type Page = {
  id: string;
  title: string;
  original: string;
  body: string;
  savedVersion: 'shaped' | 'original';
  createdAt: string;
  language: Language;
  included: boolean;
  sourceIds: string[];
  audioUri?: string;
  people: string[];
  places: string[];
  period: string;
  unresolved: string[];
};

export type Draft = {
  mode: 'write' | 'voice';
  text: string;
  question: string;
  updatedAt: string;
  pendingAudioUri?: string;
  durationMillis?: number;
  processingFailed?: boolean;
};

export type AskCitation = { sourceId: string; quote: string; label: string };
export type AskAnswer = {
  strength: 'thin' | 'mixed' | 'strong';
  summary: string;
  passages: { heading: string; text: string; citations: AskCitation[] }[];
  question?: string;
};

export type Settings = {
  language: Language;
  appearance: Appearance;
  cloudConsent: boolean;
  deviceLock: boolean;
};

export type AppData = {
  schema: 1;
  onboarded: boolean;
  seed?: Seed;
  pages: Page[];
  sources: Source[];
  draft?: Draft;
  settings: Settings;
};

export const EMPTY_DATA: AppData = {
  schema: 1,
  onboarded: false,
  pages: [],
  sources: [],
  settings: { language: 'en', appearance: 'system', cloudConsent: false, deviceLock: false },
};
