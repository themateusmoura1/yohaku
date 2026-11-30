import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Body, Header, Page, Rule } from '@/ui';
import { useAppTheme } from '@/useAppTheme';
import { useStore } from '@/store';
import { strings } from '@/i18n';
import { font } from '@/theme';

export default function SourcesControl() {
  const palette = useAppTheme(); const { data, replace } = useStore(); const t = strings[data.settings.language];
  const toggle = (id: string) => { const source = data.sources.find((item) => item.id === id); if (!source) return; replace({ ...data, sources: data.sources.map((item) => item.id === id ? { ...item, included: !item.included } : item), pages: data.pages.map((page) => page.sourceIds.includes(id) ? { ...page, included: !source.included } : page) }); };
  return <Page palette={palette} testID="source-controls"><Header palette={palette} title={data.settings.language === 'ja' ? '出典の使用範囲' : data.settings.language === 'pt-PT' ? 'Inclusão de fontes' : 'Source inclusion'} right={<Pressable accessibilityRole="button" accessibilityLabel={t.close} onPress={() => router.back()} style={styles.close}><Ionicons name="close" size={22} color={palette.ink} /></Pressable>} /><Body palette={palette} muted>{data.settings.language === 'ja' ? '除外した出典は、今後の問いと「尋ねる」に送られません。原文はジャーナルに残ります。' : data.settings.language === 'pt-PT' ? 'As fontes excluídas não são enviadas para futuras perguntas nem para Perguntar. O original fica no Diário.' : 'Excluded sources are not sent for future questions or Ask. The original remains in your Journal.'}</Body><View style={styles.list}>{data.sources.map((source, index) => <View key={source.id}><View style={styles.row}><View style={{ flex: 1, gap: 5 }}><Text style={[styles.title, { color: palette.ink }]}>{source.label}</Text><Text numberOfLines={2} style={[styles.excerpt, { color: palette.inkMuted }]}>{source.exactText}</Text><Text style={[styles.state, { color: palette.inkFaint }]}>{source.included ? `✓ ${t.include}` : `— ${t.exclude}`}</Text></View><Switch accessibilityLabel={source.label} value={source.included} onValueChange={() => toggle(source.id)} trackColor={{ false: palette.line, true: palette.blue }} /></View>{index < data.sources.length - 1 ? <Rule palette={palette} /> : null}</View>)}</View></Page>;
}
const styles = StyleSheet.create({ close: { width: 48, height: 48, justifyContent: 'center', alignItems: 'center' }, list: { marginTop: 22 }, row: { minHeight: 104, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }, title: { fontFamily: font.display, fontSize: 16 }, excerpt: { fontFamily: font.body, fontSize: 12, lineHeight: 17 }, state: { fontFamily: font.body, fontSize: 10, fontWeight: '700' } });
