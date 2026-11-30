import Ionicons from '@expo/vector-icons/Ionicons';
import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import * as FileSystem from 'expo-file-system/legacy';
import React, { useEffect, useRef, useState } from 'react';
import { AppState, KeyboardAvoidingView, Linking, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Body, Button, Display, Header, Kicker, Page, StatusBlock } from '@/ui';
import { useStore } from '@/store';
import { useAppTheme } from '@/useAppTheme';
import { strings } from '@/i18n';
import { contextualQuestion, faithfulShape, immediateHarmDetected } from '@/domain';
import { REVIEW_FIXTURES } from '@/reviewBoundary';
import { transcribe } from '@/processing';
import { font } from '@/theme';
import { deleteProtectedAudio, materializeAudio, protectAudio } from '@/audioVault';

type VoicePhase = 'ready' | 'permission' | 'denied' | 'listening' | 'processing' | 'failure';
const fixtureTranscript = 'I stayed by the window after everyone left. The blue mug was still on my desk. I wanted the freedom I had asked for, but I also wanted someone to understand what leaving cost me.';
function duration(ms: number) { const seconds = Math.floor(ms / 1000); return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`; }

export default function CaptureScreen() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const mode = params.mode === 'voice' ? 'voice' : 'write';
  const palette = useAppTheme(); const { data, update } = useStore(); const t = strings[data.settings.language];
  const question = contextualQuestion(data.seed, data.settings.language);
  const [text, setText] = useState(data.draft?.mode === 'write' ? data.draft.text : '');
  const [voicePhase, setVoicePhase] = useState<VoicePhase>(data.draft?.pendingAudioUri ? 'failure' : 'ready');
  const [safety, setSafety] = useState(false);
  const stopping = useRef(false);
  const previousDraft = useRef(data.draft?.mode === 'write' ? data.draft : undefined);
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder, 200);
  const persistDraft = (next: string) => { setText(next); update((current) => ({ ...current, draft: { mode: 'write', text: next, question, updatedAt: new Date().toISOString() } })); };
  const openReview = (original: string) => {
    if (immediateHarmDetected(original)) { setSafety(true); update((current) => ({ ...current, draft: { mode: 'write', text: original, question, updatedAt: new Date().toISOString() } })); return; }
    const shaped = faithfulShape(original, data.settings.language);
    router.replace({ pathname: '/review', params: { original, shaped: shaped.body, title: shaped.title, mode } });
  };
  const beginPermission = () => setVoicePhase('permission');
  const start = async () => {
    const permission = await requestRecordingPermissionsAsync();
    if (!permission.granted) { setVoicePhase('denied'); return; }
    try { await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true }); await recorder.prepareToRecordAsync(); recorder.record(); setVoicePhase('listening'); }
    catch { setVoicePhase('denied'); }
  };
  const stopAndProcess = async (interrupted = false) => {
    if (stopping.current) return; stopping.current = true;
    try {
      await recorder.stop(); await setAudioModeAsync({ allowsRecording: false });
      const uri = recorder.uri; if (!uri) throw new Error('missing_audio');
      const safeUri = await protectAudio(uri);
      update((current) => ({ ...current, draft: { mode: 'voice', text: '', question, updatedAt: new Date().toISOString(), pendingAudioUri: safeUri, durationMillis: recorderState.durationMillis, processingFailed: interrupted } }));
      if (interrupted) { setVoicePhase('failure'); return; }
      setVoicePhase('processing');
      const temporaryUri = await materializeAudio(safeUri);
      let transcript: string;
      try { transcript = await transcribe(temporaryUri, data.settings.language, recorderState.durationMillis); }
      finally { if (temporaryUri !== safeUri) await FileSystem.deleteAsync(temporaryUri, { idempotent: true }).catch(() => {}); }
      openReview(transcript);
    } catch { setVoicePhase('failure'); }
    finally { stopping.current = false; }
  };
  const cancelRecording = async () => { try { if (recorderState.isRecording) await recorder.stop(); if (recorder.uri && Platform.OS !== 'web') await FileSystem.deleteAsync(recorder.uri, { idempotent: true }); } finally { await setAudioModeAsync({ allowsRecording: false }).catch(() => {}); update((current) => ({ ...current, draft: previousDraft.current })); router.back(); } };
  const deletePending = async () => { const uri = data.draft?.pendingAudioUri; await deleteProtectedAudio(uri); update((current) => ({ ...current, draft: previousDraft.current })); router.back(); };
  const retry = async () => { const pending = data.draft; if (!pending?.pendingAudioUri) return; setVoicePhase('processing'); let temporaryUri = pending.pendingAudioUri; try { temporaryUri = await materializeAudio(pending.pendingAudioUri); const transcript = await transcribe(temporaryUri, data.settings.language, pending.durationMillis ?? 0); openReview(transcript); } catch { setVoicePhase('failure'); } finally { if (temporaryUri !== pending.pendingAudioUri) await FileSystem.deleteAsync(temporaryUri, { idempotent: true }).catch(() => {}); } };
  useEffect(() => { const sub = AppState.addEventListener('change', (next) => { if (next !== 'active' && voicePhase === 'listening' && recorderState.isRecording) void stopAndProcess(true); }); return () => sub.remove(); });

  if (safety) return <Page palette={palette} scroll={false}><StatusBlock palette={palette} tone="danger" icon="call-outline" title={t.safetyTitle} body={t.safetyBody}><Button palette={palette} variant="secondary" label={t.close} onPress={() => setSafety(false)} /></StatusBlock></Page>;
  if (mode === 'voice') return <Page palette={palette} scroll={false} testID={`voice-${voicePhase}`}><Header palette={palette} title={t.reflect} right={<Button palette={palette} variant="quiet" label={t.cancel} onPress={() => voicePhase === 'listening' ? void cancelRecording() : router.back()} />} />
    <View style={styles.voiceQuestion}><Text style={[styles.smallQuestion, { color: palette.inkMuted }]}>{question}</Text></View>
    {voicePhase === 'ready' ? <StatusBlock palette={palette} icon="mic-outline" title={t.ready} body={t.readyBody}><View style={styles.full}><Button testID="voice-ready" palette={palette} label={t.startRecording} onPress={beginPermission} icon="mic-outline" /><Button palette={palette} variant="quiet" label={t.write} onPress={() => router.replace({ pathname: '/capture', params: { mode: 'write' } })} /></View></StatusBlock> : null}
    {voicePhase === 'permission' ? <StatusBlock palette={palette} icon="mic-circle-outline" title={t.micPermissionTitle} body={t.micPermissionBody}><View style={styles.full}><Button testID="permission-continue" palette={palette} label={t.continueToMic} onPress={() => void start()} /><Button palette={palette} variant="quiet" label={t.write} onPress={() => router.replace({ pathname: '/capture', params: { mode: 'write' } })} /></View></StatusBlock> : null}
    {voicePhase === 'denied' ? <StatusBlock palette={palette} icon="mic-off-outline" title={t.micPermissionTitle} body={t.micPermissionBody}><View style={styles.full}><Button palette={palette} variant="secondary" label={t.openSettings} onPress={() => void Linking.openSettings()} /><Button palette={palette} variant="quiet" label={t.write} onPress={() => router.replace({ pathname: '/capture', params: { mode: 'write' } })} /></View></StatusBlock> : null}
    {voicePhase === 'listening' ? <View style={styles.listening}><Kicker palette={palette}>{t.listening}</Kicker><Text accessibilityLiveRegion="polite" style={[styles.timer, { color: palette.ink }]}>{duration(recorderState.durationMillis)}</Text><View style={[styles.pulse, { backgroundColor: palette.blueWash }]}><View style={[styles.pulseCore, { backgroundColor: palette.blue }]}><Ionicons name="mic" size={32} color={palette.onBlue} /></View></View><Body palette={palette} muted style={{ textAlign: 'center' }}>{t.recordingLocal}</Body><View style={styles.full}><Button testID="voice-stop" palette={palette} label={t.stop} icon="stop" onPress={() => void stopAndProcess()} /><Button palette={palette} variant="danger" label={t.cancel} onPress={() => void cancelRecording()} /></View></View> : null}
    {voicePhase === 'processing' ? <StatusBlock palette={palette} icon="ellipsis-horizontal" title={t.processing} body={t.processingBody} /> : null}
    {voicePhase === 'failure' ? <StatusBlock palette={palette} tone="danger" icon="cloud-offline-outline" title={t.failedTitle} body={t.failedBody}><View style={styles.full}><Button palette={palette} label={t.retry} onPress={() => void retry()} icon="refresh" />{REVIEW_FIXTURES ? <Button testID="fixture-transcript" palette={palette} variant="secondary" label="Development fixture · use sample transcript" onPress={() => openReview(fixtureTranscript)} /> : null}<Button palette={palette} variant="quiet" label={t.keepForLater} onPress={() => router.back()} /><Button palette={palette} variant="danger" label={t.deleteRecording} onPress={() => void deletePending()} /></View></StatusBlock> : null}
  </Page>;

  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><Page palette={palette} scroll={false} testID="write-screen"><Header palette={palette} title={t.write} right={<Button palette={palette} variant="quiet" label={t.cancel} onPress={() => router.back()} />} /><Text style={[styles.smallQuestion, { color: palette.inkMuted }]}>{question}</Text><TextInput testID="answer-input" accessibilityLabel={t.answerPlaceholder} value={text} onChangeText={persistDraft} placeholder={t.answerPlaceholder} placeholderTextColor={palette.inkFaint} autoFocus multiline style={[styles.answer, { color: palette.ink, borderColor: palette.line, backgroundColor: palette.paper }]} /><View style={styles.writeActions}><Button testID="shape-page" palette={palette} label={t.shapePage} disabled={!text.trim()} onPress={() => openReview(text.trim())} /><Button palette={palette} variant="quiet" label={t.saveDraft} onPress={() => router.back()} /></View></Page></KeyboardAvoidingView>;
}

const styles = StyleSheet.create({ voiceQuestion: { paddingHorizontal: 4 }, smallQuestion: { fontFamily: font.display, fontSize: 18, lineHeight: 27 }, full: { width: '100%', gap: 6, marginTop: 18 }, listening: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 15 }, timer: { fontFamily: font.mono, fontSize: 42, letterSpacing: 1 }, pulse: { width: 152, height: 152, borderRadius: 76, alignItems: 'center', justifyContent: 'center', marginVertical: 12 }, pulseCore: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' }, answer: { flex: 1, minHeight: 260, maxHeight: 520, borderWidth: 1, borderRadius: 8, marginTop: 18, padding: 18, fontFamily: font.display, fontSize: 19, lineHeight: 30, textAlignVertical: 'top' }, writeActions: { gap: 5, paddingTop: 12 } });
