import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Body, Header, Kicker, Page, Rule } from '@/ui';
import { useAppTheme } from '@/useAppTheme';
import { useStore } from '@/store';
import { strings } from '@/i18n';
import { font } from '@/theme';

export default function QuestionSources() {
  const palette = useAppTheme(); const { data } = useStore(); const t = strings[data.settings.language];
  const sources = data.sources.filter((source) => source.kind === 'seed').slice(0, 2);
  return <Page palette={palette} testID="question-sources">
    <Header palette={palette} title={t.sourcesTitle} right={<Pressable accessibilityRole="button" accessibilityLabel={t.close} onPress={() => router.back()} style={styles.close}><Ionicons name="close" size={23} color={palette.ink} /></Pressable>} />
    <Body palette={palette} muted>{data.settings.language === 'ja' ? 'この問いは、あなたが最初に残した二つの言葉だけを使っています。' : data.settings.language === 'pt-PT' ? 'Esta pergunta usa apenas as duas partes da história que escolheste guardar.' : 'This question uses only the two parts of the story you chose to keep.'}</Body>
    <View style={styles.list}>{sources.map((source, index) => <View key={source.id} style={styles.source}><Kicker palette={palette}>{String(index + 1).padStart(2, '0')} · {t.exactSource}</Kicker><Text selectable style={[styles.quote, { color: palette.ink }]}>“{source.exactText}”</Text><Text style={[styles.date, { color: palette.inkFaint }]}>{new Date(source.createdAt).toLocaleString()}</Text>{index < sources.length - 1 ? <Rule palette={palette} style={{ marginTop: 24 }} /> : null}</View>)}</View>
  </Page>;
}
const styles = StyleSheet.create({ close: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }, list: { marginTop: 32 }, source: { gap: 12, marginBottom: 24 }, quote: { fontFamily: font.display, fontSize: 21, lineHeight: 32 }, date: { fontFamily: font.mono, fontSize: 10 } });
