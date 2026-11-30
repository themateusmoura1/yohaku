import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Body, Header, Kicker, Page } from '@/ui';
import { useAppTheme } from '@/useAppTheme';
import { useStore } from '@/store';
import { strings } from '@/i18n';
import { font } from '@/theme';

export default function AskSource() {
  const { id } = useLocalSearchParams<{ id: string }>(); const palette = useAppTheme(); const { data } = useStore(); const t = strings[data.settings.language]; const source = data.sources.find((item) => item.id === id);
  return <Page palette={palette} testID="ask-source"><Header palette={palette} title={source?.label ?? t.source} right={<Pressable accessibilityRole="button" accessibilityLabel={t.close} onPress={() => router.back()} style={styles.close}><Ionicons name="close" size={22} color={palette.ink} /></Pressable>} />{source ? <View style={styles.source}><Kicker palette={palette}>🔒 {t.original}</Kicker><Text selectable style={[styles.quote, { color: palette.ink }]}>{source.exactText}</Text><Text style={[styles.date, { color: palette.inkFaint }]}>{new Date(source.createdAt).toLocaleString()}</Text><Body palette={palette} muted>{source.included ? '✓ Included in this answer' : '— This source is now excluded'}</Body></View> : <Body palette={palette} muted>This source is no longer available.</Body>}</Page>;
}
const styles = StyleSheet.create({ close: { width: 48, height: 48, justifyContent: 'center', alignItems: 'center' }, source: { marginTop: 10, gap: 16 }, quote: { fontFamily: font.display, fontSize: 21, lineHeight: 33 }, date: { fontFamily: font.mono, fontSize: 10 } });
