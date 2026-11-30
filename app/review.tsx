import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Body, Button, Display, Header, Kicker, Page, Rule } from '@/ui';
import { useAppTheme } from '@/useAppTheme';
import { useStore } from '@/store';
import { strings } from '@/i18n';
import { faithfulShape, savePage } from '@/domain';
import { font } from '@/theme';
import { deleteProtectedAudio } from '@/audioVault';

type ReviewView = 'shaped' | 'original' | 'compare';
export default function ReviewScreen() {
  const params = useLocalSearchParams<{ original?: string; shaped?: string; title?: string; mode?: string }>();
  const original = params.original ?? '';
  const palette = useAppTheme(); const { data, replace } = useStore(); const t = strings[data.settings.language];
  const [view, setView] = useState<ReviewView>('shaped'); const [title, setTitle] = useState(params.title ?? ''); const [body, setBody] = useState(params.shaped ?? original);
  const save = (version: 'shaped' | 'original') => {
    replace(savePage(data, { title: title.trim() || faithfulShape(original, data.settings.language).title, original, body: version === 'original' ? original : body, savedVersion: version, language: data.settings.language, included: true, audioUri: data.draft?.pendingAudioUri, people: [], places: [], period: '', unresolved: [] }));
    router.replace('/journal');
  };
  const discard = () => Alert.alert(t.discard, data.settings.language === 'ja' ? '保護前の下書きを削除します。元に戻せません。' : data.settings.language === 'pt-PT' ? 'Este rascunho será apagado e não pode ser recuperado.' : 'This unsaved draft will be deleted and cannot be recovered.', [{ text: t.cancel, style: 'cancel' }, { text: t.discard, style: 'destructive', onPress: () => { void deleteProtectedAudio(data.draft?.pendingAudioUri).then(() => { replace({ ...data, draft: undefined }); router.replace('/reflect'); }); } }]);
  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}><Page palette={palette} testID="review-screen"><Header palette={palette} title={t.review} right={<Button palette={palette} variant="quiet" label={t.cancel} onPress={() => router.back()} />} /><Kicker palette={palette}>{params.mode === 'voice' ? t.speak : t.write} · {t.original}</Kicker><TextInput accessibilityLabel="Page title" value={title} onChangeText={setTitle} style={[styles.title, { color: palette.ink, borderBottomColor: palette.line }]} />
    <View accessibilityRole="tablist" style={[styles.tabs, { borderBottomColor: palette.line }]}>{(['shaped', 'original', 'compare'] as const).map((item) => { const active = item === view; return <Pressable key={item} accessibilityRole="tab" accessibilityState={{ selected: active }} onPress={() => setView(item)} style={[styles.tab, active ? { borderBottomColor: palette.blue, borderBottomWidth: 3 } : null]}><Text style={[styles.tabText, { color: active ? palette.blueDeep : palette.inkMuted }]}>{item === 'shaped' ? t.shaped : item === 'original' ? t.original : t.compare}</Text></Pressable>; })}</View>
    {view === 'shaped' ? <View style={styles.section}><Body palette={palette} muted>{t.editNote}</Body><TextInput testID="shaped-input" accessibilityLabel={t.shaped} value={body} onChangeText={setBody} multiline style={[styles.bodyInput, { color: palette.ink, borderColor: palette.line }]} /></View> : null}
    {view === 'original' ? <View style={[styles.original, { backgroundColor: palette.paper, borderColor: palette.line }]}><Kicker palette={palette}>🔒 {t.original}</Kicker><Text selectable style={[styles.originalText, { color: palette.ink }]}>{original}</Text></View> : null}
    {view === 'compare' ? <View style={styles.compare}><Kicker palette={palette}>{t.original}</Kicker><Text selectable style={[styles.compareOriginal, { color: palette.inkMuted }]}>{original}</Text><Rule palette={palette} /><Kicker palette={palette}>{t.shaped}</Kicker><Text selectable style={[styles.compareShaped, { color: palette.ink }]}>{body}</Text></View> : null}
    <View style={styles.actions}><Button testID="save-page" palette={palette} label={t.savePage} onPress={() => save('shaped')} icon="checkmark" /><Button palette={palette} variant="secondary" label={t.keepOriginal} onPress={() => save('original')} /><Button palette={palette} variant="quiet" label={t.retryShape} onPress={() => { const result = faithfulShape(original, data.settings.language); setTitle(result.title); setBody(result.body); }} /><Button palette={palette} variant="danger" label={t.discard} onPress={discard} /></View>
  </Page></KeyboardAvoidingView>;
}
const styles = StyleSheet.create({ title: { fontFamily: font.display, fontSize: 29, lineHeight: 38, borderBottomWidth: 1, paddingVertical: 13 }, tabs: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth, marginTop: 18 }, tab: { minHeight: 48, flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 4 }, tabText: { fontFamily: font.body, fontSize: 12, fontWeight: '700', textAlign: 'center' }, section: { marginTop: 20, gap: 12 }, bodyInput: { minHeight: 250, borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 18, fontFamily: font.display, fontSize: 18, lineHeight: 29, textAlignVertical: 'top' }, original: { marginTop: 22, borderWidth: 1, borderRadius: 8, padding: 18, gap: 14 }, originalText: { fontFamily: font.display, fontSize: 18, lineHeight: 29 }, compare: { marginTop: 24, gap: 16 }, compareOriginal: { fontFamily: font.display, fontSize: 16, lineHeight: 26 }, compareShaped: { fontFamily: font.display, fontSize: 19, lineHeight: 30 }, actions: { gap: 5, marginTop: 26 } });
