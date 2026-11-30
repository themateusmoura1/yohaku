import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Body, Button, Display, Kicker, Page } from '@/ui';
import { useAppTheme } from '@/useAppTheme';
import { useStore } from '@/store';
import { strings } from '@/i18n';
import { contextualQuestion } from '@/domain';
import { font } from '@/theme';

export default function ReflectScreen() {
  const palette = useAppTheme();
  const { data } = useStore();
  const t = strings[data.settings.language];
  const question = contextualQuestion(data.seed, data.settings.language);
  const draft = data.draft;
  return <Page palette={palette} testID="reflect-screen">
    <View style={styles.top}><Text style={[styles.wordmark, { color: palette.blueDeep }]}>Yohaku</Text><Kicker palette={palette}>{t.today}</Kicker></View>
    {draft ? <Pressable testID="resume-draft" accessibilityRole="button" onPress={() => router.push({ pathname: '/capture', params: { mode: draft.mode } })} style={[styles.resume, { borderColor: palette.line, backgroundColor: palette.paper }]}><View style={[styles.resumeDot, { backgroundColor: palette.blue }]} /><View style={{ flex: 1 }}><Text style={[styles.resumeTitle, { color: palette.ink }]}>{draft.pendingAudioUri ? t.keepForLater : t.saveDraft}</Text><Text numberOfLines={1} style={[styles.resumeText, { color: palette.inkMuted }]}>{draft.text || question}</Text></View><Ionicons name="arrow-forward" size={17} color={palette.blueDeep} /></Pressable> : null}
    <View style={styles.questionBlock}>
      <Display palette={palette} size="xl" accessibilityRole="header">{question}</Display>
      <Pressable testID="asked-from" accessibilityRole="button" accessibilityLabel={t.askedFrom} onPress={() => router.push('/reflect/sources')} style={({ pressed }) => [styles.sourceLink, pressed ? { opacity: 0.55 } : null]}><Ionicons name="link-outline" size={17} color={palette.blueDeep} /><Text style={[styles.sourceText, { color: palette.blueDeep }]}>{t.askedFrom}</Text><Ionicons name="chevron-forward" size={15} color={palette.blueDeep} /></Pressable>
    </View>
    <View style={styles.actions}>
      <Button testID="speak" palette={palette} label={t.speak} icon="mic-outline" onPress={() => router.push({ pathname: '/capture', params: { mode: 'voice' } })} />
      <Button testID="write" palette={palette} label={t.write} variant="secondary" icon="create-outline" onPress={() => router.push({ pathname: '/capture', params: { mode: 'write' } })} />
    </View>
  </Page>;
}

const styles = StyleSheet.create({ top: { minHeight: 50, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 }, wordmark: { fontFamily: font.display, fontWeight: '600', fontSize: 21 }, resume: { minHeight: 66, borderWidth: 1, borderRadius: 8, marginTop: 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 11 }, resumeDot: { width: 8, height: 8, borderRadius: 4 }, resumeTitle: { fontFamily: font.body, fontSize: 12, fontWeight: '700' }, resumeText: { fontFamily: font.body, fontSize: 12, marginTop: 3 }, questionBlock: { flex: 1, justifyContent: 'center', paddingVertical: 34 }, sourceLink: { minHeight: 48, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 14 }, sourceText: { fontFamily: font.body, fontSize: 13, fontWeight: '700' }, actions: { gap: 9, paddingTop: 10 } });
