import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Body, Display, Header, Kicker, Page, Rule } from '@/ui';
import { useAppTheme } from '@/useAppTheme';
import { useStore } from '@/store';
import { strings } from '@/i18n';
import { font } from '@/theme';

export default function OrganiseScreen() {
  const { view = 'weekly' } = useLocalSearchParams<{ view?: string }>(); const palette = useAppTheme(); const { data } = useStore(); const t = strings[data.settings.language];
  const labels: Record<string, string> = { people: t.people, places: t.places, periods: t.periods, unresolved: t.unresolved, changes: t.earlierLater, weekly: t.weekly, monthly: t.monthly };
  const items = view === 'people' ? [...new Set(data.pages.flatMap((page) => page.people))] : view === 'places' ? [...new Set(data.pages.flatMap((page) => page.places))] : view === 'periods' ? [...new Set(data.pages.map((page) => page.period).filter(Boolean))] : view === 'unresolved' ? data.pages.flatMap((page) => page.unresolved.map((text) => `${text} · ${page.title}`)) : data.pages.map((page) => page.title);
  return <Page palette={palette} testID={`journal-${view}`}><Header palette={palette} title={t.journal} right={<Pressable accessibilityRole="button" accessibilityLabel={t.close} onPress={() => router.back()} style={styles.close}><Ionicons name="close" size={22} color={palette.ink} /></Pressable>} /><Kicker palette={palette}>{data.pages.length} {data.pages.length === 1 ? 'SOURCE PAGE' : 'SOURCE PAGES'}</Kicker><Display palette={palette}>{labels[view] ?? t.journal}</Display><Body palette={palette} muted>{view === 'changes' ? (data.pages.length < 2 ? t.noPagesForReview : 'Earlier and later pages are kept beside each other. Differences remain tentative.') : view === 'weekly' || view === 'monthly' ? 'A quiet index of the pages in this period. Yohaku does not score or summarise your life.' : 'These labels are tentative and remain connected to pages you can open.'}</Body>
    <View style={styles.list}>{items.length ? items.map((item, index) => <View key={`${item}-${index}`}><Pressable accessibilityRole="button" onPress={() => { const page = data.pages[index % Math.max(data.pages.length, 1)]; if (page) router.push({ pathname: '/journal/page/[id]', params: { id: page.id } }); }} style={styles.row}><Text style={[styles.number, { color: palette.blueDeep }]}>{String(index + 1).padStart(2, '0')}</Text><Text style={[styles.item, { color: palette.ink }]}>{item}</Text><Ionicons name="arrow-forward" size={16} color={palette.inkFaint} /></Pressable>{index < items.length - 1 ? <Rule palette={palette} /> : null}</View>) : <Body palette={palette} muted>{t.noPagesForReview}</Body>}</View>
  </Page>;
}
const styles = StyleSheet.create({ close: { width: 48, height: 48, justifyContent: 'center', alignItems: 'center' }, list: { marginTop: 28 }, row: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 12 }, number: { fontFamily: font.mono, fontSize: 10 }, item: { flex: 1, fontFamily: font.display, fontSize: 17, lineHeight: 24 } });
