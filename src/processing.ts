import type { Language } from './types';

const API_URL = (process.env.EXPO_PUBLIC_YOHAKU_API_URL || '').replace(/\/$/, '');
export const processingConfigured = Boolean(API_URL);

export async function transcribe(uri: string, language: Language, durationMillis: number) {
  if (!API_URL) throw new Error('processing_unavailable');
  const form = new FormData();
  form.append('language', language);
  form.append('durationMillis', String(durationMillis));
  form.append('audio', { uri, type: 'audio/m4a', name: 'reflection.m4a' } as unknown as Blob);
  const response = await fetch(`${API_URL}/v1/transcribe`, { method: 'POST', body: form });
  const result = await response.json().catch(() => ({}));
  if (!response.ok || typeof result.transcript !== 'string') throw new Error('processing_failed');
  return result.transcript.trim();
}

// The client sends no credential or prompt. Production authorization belongs to
// per-install attestation or another server-managed mechanism.
