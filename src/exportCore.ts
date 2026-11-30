import type { AppData } from './types';

export function journalAsReadableText(data: AppData) {
  const lines = ['# Yohaku Journal', ''];
  for (const page of [...data.pages].reverse()) {
    lines.push(`## ${page.title}`, new Date(page.createdAt).toLocaleString(), '', page.body, '', '### Protected original', page.original, '', page.included ? 'Included in future questions and Ask' : 'Excluded from future questions and Ask', '', '---', '');
  }
  return lines.join('\n');
}
