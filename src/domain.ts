import type { AppData, AskAnswer, Language, Page, Seed, Source } from './types';

export function makeSeedSources(seed: Seed, language: Language): Source[] {
  const labels = language === 'pt-PT'
    ? ['A tua história · mudança', 'A tua história · momento']
    : language === 'ja'
      ? ['あなたの物語 · 変化', 'あなたの物語 · 場面']
      : ['Your story · change', 'Your story · moment'];
  return [
    { id: 'seed-change', kind: 'seed', label: labels[0], exactText: seed.change, createdAt: seed.createdAt, included: true },
    { id: 'seed-detail', kind: 'seed', label: labels[1], exactText: seed.detail, createdAt: seed.createdAt, included: true },
  ];
}

function trimForQuestion(text: string, max = 46) {
  const clean = text.trim().replace(/\s+/g, ' ');
  return clean.length > max ? `${clean.slice(0, max - 1).trim()}…` : clean;
}

export function contextualQuestion(seed: Seed | undefined, language: Language) {
  if (!seed) {
    return language === 'pt-PT'
      ? 'O que está a mudar antes de teres palavras para o explicar?'
      : language === 'ja'
        ? 'まだ言葉にできないまま、何が変わりつつありますか？'
        : 'What is changing before you have words for it?';
  }
  const change = trimForQuestion(seed.change);
  const detail = trimForQuestion(seed.detail);
  if (language === 'pt-PT') return `Quando pensas em “${detail}”, o que revela sobre ${change.toLowerCase()} que ainda não disseste?`;
  if (language === 'ja') return `「${detail}」を思い返すと、${change}について、まだ言葉にしていないことは何ですか？`;
  return `When you return to “${detail}”, what does it reveal about ${change.toLowerCase()} that you have not said yet?`;
}

export function immediateHarmDetected(value: string) {
  return /(kill myself|end my life|suicide|hurt myself|matar-me|suicídio|自殺|死にたい)/iu.test(value);
}

export function faithfulShape(original: string, language: Language) {
  const compact = original.trim().replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n');
  const repaired = compact
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => {
      const first = paragraph.charAt(0).toLocaleUpperCase();
      const rest = paragraph.slice(1);
      const body = `${first}${rest}`.replace(/\bi\b/g, 'I');
      return /[.!?。！？]$/u.test(body) ? body : `${body}${language === 'ja' ? '。' : '.'}`;
    })
    .join('\n\n');
  const words = compact.replace(/[^\p{L}\p{N}'’\- ]/gu, '').split(/\s+/).filter(Boolean);
  const title = language === 'ja'
    ? (compact.split(/[。！？]/u)[0]?.slice(0, 18) || '無題のページ')
    : words.slice(0, 6).join(' ') || (language === 'pt-PT' ? 'Página sem título' : 'Untitled page');
  return { title: title.charAt(0).toLocaleUpperCase() + title.slice(1), body: repaired };
}

export function savePage(data: AppData, input: Omit<Page, 'id' | 'createdAt' | 'sourceIds'>, now = new Date().toISOString()): AppData {
  const id = `page-${now.replace(/\D/g, '').slice(0, 17)}`;
  const sourceId = `source-${id}`;
  const page: Page = { ...input, id, createdAt: now, sourceIds: [sourceId] };
  const source: Source = {
    id: sourceId,
    kind: 'page',
    pageId: id,
    label: `${page.title} · original`,
    exactText: page.original,
    createdAt: now,
    included: page.included,
  };
  return { ...data, draft: undefined, pages: [page, ...data.pages], sources: [source, ...data.sources] };
}

export function askFromSources(data: AppData, query: string, language: Language): AskAnswer {
  const sources = data.sources.filter((source) => source.included && source.kind === 'page');
  if (sources.length === 0) {
    const summary = language === 'pt-PT'
      ? 'Ainda não há páginas incluídas suficientes para responder. A tua história é a fonte mais próxima, mas não mostra mudança ao longo do tempo.'
      : language === 'ja'
        ? '答えるためのページがまだ十分にありません。物語の種は最も近い資料ですが、時間による変化は示せません。'
        : 'There are not enough included pages to answer yet. Your story seed is the nearest source, but it cannot show change over time.';
    return { strength: 'thin', summary, passages: [] };
  }
  const relevant = sources.filter((source) => source.exactText.toLocaleLowerCase().split(/\W+/).some((word) => word.length > 4 && query.toLocaleLowerCase().includes(word))).slice(0, 2);
  const chosen = relevant.length ? relevant : sources.slice(0, 2);
  if (chosen.length === 1) {
    const one = chosen[0];
    return {
      strength: 'thin',
      summary: language === 'pt-PT' ? 'Há uma fonte próxima, mas uma só página não mostra uma mudança ao longo do tempo.' : language === 'ja' ? '近い資料は一つありますが、一つのページだけでは時間による変化は分かりません。' : 'One source is close, but a single page cannot show change over time.',
      passages: [{ heading: language === 'ja' ? '一つの記録' : language === 'pt-PT' ? 'Um registo' : 'One account', text: `“${trimForQuestion(one.exactText, 150)}”`, citations: [{ sourceId: one.id, quote: one.exactText, label: one.label }] }],
    };
  }
  const [later, earlier] = chosen;
  return {
    strength: 'mixed',
    summary: language === 'pt-PT' ? 'As duas páginas usam uma linguagem diferente. Isso pode mostrar uma mudança, mas também pode refletir momentos diferentes.' : language === 'ja' ? '二つのページでは言葉が異なります。変化かもしれませんが、異なる場面を映しているだけかもしれません。' : 'The two pages use different language. That may show change, or it may reflect different moments.',
    passages: [
      { heading: language === 'ja' ? '以前' : language === 'pt-PT' ? 'Antes' : 'Earlier', text: `“${trimForQuestion(earlier.exactText, 150)}”`, citations: [{ sourceId: earlier.id, quote: earlier.exactText, label: earlier.label }] },
      { heading: language === 'ja' ? 'その後' : language === 'pt-PT' ? 'Mais tarde' : 'Later', text: `“${trimForQuestion(later.exactText, 150)}”`, citations: [{ sourceId: later.id, quote: later.exactText, label: later.label }] },
    ],
    question: language === 'pt-PT' ? 'Que parte de cada versão ainda é verdadeira?' : language === 'ja' ? 'それぞれの言い方で、今も本当なのはどの部分ですか？' : 'Which part of each account still feels accurate?',
  };
}

export function removePage(data: AppData, id: string): AppData {
  const sourceIds = new Set(data.pages.find((page) => page.id === id)?.sourceIds ?? []);
  return { ...data, pages: data.pages.filter((page) => page.id !== id), sources: data.sources.filter((source) => !sourceIds.has(source.id)) };
}
