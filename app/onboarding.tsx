import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Body, Display, Kicker, Page, Rule } from '@/ui';
import { useStore } from '@/store';
import { useAppTheme } from '@/useAppTheme';
import { strings } from '@/i18n';
import { makeSeedSources } from '@/domain';
import { font } from '@/theme';
import type { Language } from '@/types';

const languages: { value: Language; label: string }[] = [{ value: 'en', label: 'English' }, { value: 'pt-PT', label: 'Português' }, { value: 'ja', label: '日本語' }];

export default function Onboarding() {
  const { data, replace } = useStore();
  const [step, setStep] = useState(0);
  const [change, setChange] = useState('');
  const [detail, setDetail] = useState('');
  const [cloud, setCloud] = useState(false);
  const palette = useAppTheme();
  const t = strings[data.settings.language];
  const setLanguage = (language: Language) => replace({ ...data, settings: { ...data.settings, language } });
  const finish = () => {
    const seed = { change: change.trim(), detail: detail.trim(), createdAt: new Date().toISOString() };
    replace({ ...data, onboarded: true, seed, sources: makeSeedSources(seed, data.settings.language), settings: { ...data.settings, cloudConsent: cloud } });
    router.replace('/reflect');
  };

  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <Page palette={palette} testID={`onboarding-step-${step}`}>
      <View style={styles.top}><Text style={[styles.wordmark, { color: palette.blueDeep }]}>Yohaku</Text><Text style={[styles.step, { color: palette.inkFaint }]}>{step + 1} / 4</Text></View>
      {step === 0 ? <View style={styles.hero}>
        <Kicker palette={palette}>余白 · YOHaku</Kicker>
        <Display palette={palette} size="xl" accessibilityRole="header">{t.promiseTitle}</Display>
        <Body palette={palette} muted>{t.promiseBody}</Body>
        <View accessibilityRole="radiogroup" style={styles.languages}>{languages.map((item) => {
          const selected = data.settings.language === item.value;
          return <Pressable key={item.value} accessibilityRole="radio" accessibilityState={{ checked: selected }} onPress={() => setLanguage(item.value)} style={[styles.language, { borderColor: selected ? palette.blue : palette.line, backgroundColor: selected ? palette.blueWash : palette.paper }]}><Text style={[styles.languageText, { color: palette.ink }]}>{selected ? '✓ ' : ''}{item.label}</Text></Pressable>;
        })}</View>
      </View> : null}
      {step === 1 ? <View style={styles.prompt}>
        <Kicker palette={palette}>01 · STORY</Kicker><Display palette={palette} accessibilityRole="header">{t.changePrompt}</Display>
        <TextInput testID="seed-change" accessibilityLabel={t.changePrompt} value={change} onChangeText={setChange} autoFocus multiline placeholder={t.changeHint} placeholderTextColor={palette.inkFaint} style={[styles.input, { color: palette.ink, borderBottomColor: palette.line }]} />
      </View> : null}
      {step === 2 ? <View style={styles.prompt}>
        <Kicker palette={palette}>02 · MOMENT</Kicker><Display palette={palette} accessibilityRole="header">{t.detailPrompt}</Display>
        <TextInput testID="seed-detail" accessibilityLabel={t.detailPrompt} value={detail} onChangeText={setDetail} autoFocus multiline placeholder={t.detailHint} placeholderTextColor={palette.inkFaint} style={[styles.input, { color: palette.ink, borderBottomColor: palette.line }]} />
      </View> : null}
      {step === 3 ? <View style={styles.prompt}>
        <View style={[styles.lock, { backgroundColor: palette.blueWash }]}><Ionicons name="lock-closed-outline" size={24} color={palette.blueDeep} /></View>
        <Display palette={palette} accessibilityRole="header">{t.privacyTitle}</Display><Body palette={palette} muted>{t.privacyBody}</Body>
        <Rule palette={palette} style={{ marginTop: 18 }} />
        <Pressable accessibilityRole="switch" accessibilityState={{ checked: cloud }} onPress={() => setCloud(!cloud)} style={styles.consent}><View style={{ flex: 1, gap: 4 }}><Text style={[styles.consentTitle, { color: palette.ink }]}>{t.allowCloud}</Text><Text style={[styles.consentBody, { color: palette.inkMuted }]}>{t.allowCloudDetail}</Text></View><Switch value={cloud} onValueChange={setCloud} trackColor={{ false: palette.line, true: palette.blue }} /></Pressable>
      </View> : null}
      <View style={styles.footer}>{step > 0 ? <Button palette={palette} variant="quiet" label={t.cancel} onPress={() => setStep(step - 1)} /> : null}<Button testID="onboarding-next" palette={palette} label={step === 0 ? t.begin : step === 3 ? t.askQuestion : t.begin} disabled={(step === 1 && change.trim().length < 6) || (step === 2 && detail.trim().length < 4)} onPress={() => step === 3 ? finish() : setStep(step + 1)} icon={step === 3 ? 'arrow-forward' : undefined} /></View>
    </Page>
  </KeyboardAvoidingView>;
}

const styles = StyleSheet.create({
  top: { minHeight: 48, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, wordmark: { fontFamily: font.display, fontSize: 20, fontWeight: '600' }, step: { fontFamily: font.mono, fontSize: 11 }, hero: { flex: 1, justifyContent: 'center', gap: 20, paddingBottom: 20 }, prompt: { flex: 1, justifyContent: 'center', gap: 20, paddingBottom: 40 }, languages: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }, language: { minHeight: 48, borderWidth: 1, borderRadius: 8, justifyContent: 'center', paddingHorizontal: 14 }, languageText: { fontFamily: font.body, fontSize: 14, fontWeight: '600' }, input: { minHeight: 150, borderBottomWidth: 1, paddingVertical: 12, fontFamily: font.display, fontSize: 20, lineHeight: 31, textAlignVertical: 'top' }, lock: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' }, consent: { minHeight: 96, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 }, consentTitle: { fontFamily: font.body, fontSize: 15, fontWeight: '700' }, consentBody: { fontFamily: font.body, fontSize: 12, lineHeight: 18 }, footer: { gap: 5, paddingTop: 14 },
});
