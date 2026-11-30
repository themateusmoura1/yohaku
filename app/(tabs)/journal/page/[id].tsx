import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Body, Button, Display, Header, Kicker, Page, Rule } from '@/ui';
import { useAppTheme } from '@/useAppTheme';
import { useStore } from '@/store';
import { strings } from '@/i18n';
import { removePage } from '@/domain';
import { font } from '@/theme';
import { deleteProtectedAudio } from '@/audioVault';

export default function PageDetail() {
  const { id } = useLocalSearchParams<{ id: string }>(); const palette = useAppTheme(); const { data, replace } = useStore(); const t = strings[data.settings.language];
  const page = data.pages.find((item) => item.id === id); const [editing, setEditing] = useState(false); const [title, setTitle] = useState(page?.title ?? ''); const [body, setBody] = useState(page?.body ?? '');
  if (!page) return <Page palette={palette}><Header palette={palette} title={t.journal} /><Body palette={palette} muted>This page is no longer in your Journal.</Body><Button palette={palette} label={t.journal} onPress={() => router.replace('/journal')} /></Page>;
  const source = data.sources.find((item) => page.sourceIds.includes(item.id));
  const saveEdits = () => { replace({ ...data, pages: data.pages.map((item) => item.id === page.id ? { ...item, title: title.trim() || item.title, body: body.trim() || item.body } : item) }); setEditing(false); };
  const toggle = () => replace({ ...data, pages: data.pages.map((item) => item.id === page.id ? { ...item, included: !item.included } : item), sources: data.sources.map((item) => page.sourceIds.includes(item.id) ? { ...item, included: !item.included } : item) });
  const confirmDelete = () => Alert.alert(t.deletePage, data.settings.language === 'ja' ? 'このページ、保護された原文、関連する出典を削除します。元に戻せません。' : data.settings.language === 'pt-PT' ? 'A página, o original protegido e as fontes associadas serão apagados. Não pode ser desfeito.' : 'The page, protected original and related sources will be deleted. This cannot be undone.', [{ text: t.cancel, style: 'cancel' }, { text: t.deletePage, style: 'destructive', onPress: () => { void deleteProtectedAudio(page.audioUri).then(() => { replace(removePage(data, page.id)); router.replace('/journal'); }); } }]);
  return <Page palette={palette} testID="page-detail"><Header palette={palette} title={t.journal} right={<Pressable accessibilityRole="button" accessibilityLabel={t.close} onPress={() => router.back()} style={styles.close}><Ionicons name="close" size={22} color={palette.ink} /></Pressable>} />
    <Kicker palette={palette}>{new Date(page.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}</Kicker>
    {editing ? <><TextInput accessibilityLabel="Page title" value={title} onChangeText={setTitle} style={[styles.titleInput, { color: palette.ink, borderBottomColor: palette.line }]} /><TextInput accessibilityLabel="Page body" value={body} onChangeText={setBody} multiline style={[styles.bodyInput, { color: palette.ink, borderColor: palette.line }]} /><Button palette={palette} label={t.savePage} onPress={saveEdits} /></> : <><Display palette={palette}>{page.title}</Display><Text style={[styles.body, { color: palette.ink }]}>{page.body}</Text><Button palette={palette} variant="quiet" label={data.settings.language === 'ja' ? 'ページを編集' : data.settings.language === 'pt-PT' ? 'Editar página' : 'Edit page'} onPress={() => setEditing(true)} /></>}
    <Rule palette={palette} style={{ marginVertical: 26 }} />
    <View style={styles.originalHeader}><Kicker palette={palette}>🔒 {t.original}</Kicker><Text style={[styles.immutable, { color: palette.inkFaint }]}>{data.settings.language === 'ja' ? '変更不可' : data.settings.language === 'pt-PT' ? 'Não pode ser alterado' : 'Cannot be changed'}</Text></View>
    <Text selectable style={[styles.original, { color: palette.inkMuted }]}>{source?.exactText ?? page.original}</Text>
    <Pressable accessibilityRole="switch" accessibilityState={{ checked: page.included }} onPress={toggle} style={[styles.inclusion, { borderColor: palette.line }]}><View style={{ flex: 1 }}><Text style={[styles.inclusionTitle, { color: palette.ink }]}>{page.included ? t.exclude : t.include}</Text><Text style={[styles.inclusionBody, { color: palette.inkMuted }]}>{page.included ? '✓ Included now' : '— Excluded now'}</Text></View><Ionicons name={page.included ? 'checkmark-circle' : 'remove-circle-outline'} size={28} color={page.included ? palette.green : palette.inkFaint} /></Pressable>
    <Button palette={palette} variant="danger" label={t.deletePage} onPress={confirmDelete} style={{ marginTop: 30 }} />
  </Page>;
}
const styles = StyleSheet.create({ close: { width: 48, height: 48, justifyContent: 'center', alignItems: 'center' }, body: { fontFamily: font.display, fontSize: 19, lineHeight: 31, marginTop: 20 }, titleInput: { fontFamily: font.display, fontSize: 28, lineHeight: 37, borderBottomWidth: 1, paddingVertical: 10 }, bodyInput: { minHeight: 230, fontFamily: font.display, fontSize: 18, lineHeight: 29, borderBottomWidth: 1, paddingVertical: 15, textAlignVertical: 'top', marginBottom: 12 }, originalHeader: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 }, immutable: { fontFamily: font.body, fontSize: 11 }, original: { fontFamily: font.display, fontSize: 17, lineHeight: 28, marginTop: 14 }, inclusion: { minHeight: 82, borderTopWidth: 1, borderBottomWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 28 }, inclusionTitle: { fontFamily: font.body, fontSize: 13, fontWeight: '700' }, inclusionBody: { fontFamily: font.body, fontSize: 11, marginTop: 5 } });
