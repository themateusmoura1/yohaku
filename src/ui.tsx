import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, type TextStyle, View, type ViewStyle } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { font, space, type Palette } from './theme';

export function Page({ children, palette, scroll = true, bottomInset = true, testID }: { children: React.ReactNode; palette: Palette; scroll?: boolean; bottomInset?: boolean; testID?: string }) {
  const insets = useSafeAreaInsets();
  const content = <View testID={testID} style={[styles.content, { paddingBottom: bottomInset ? Math.max(28, insets.bottom + 20) : 20 }]}>{children}</View>;
  return <SafeAreaView edges={['top', 'left', 'right']} style={[styles.safe, { backgroundColor: palette.canvas }]}>{scroll ? <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>{content}</ScrollView> : content}</SafeAreaView>;
}

export function Kicker({ children, palette, style }: { children: React.ReactNode; palette: Palette; style?: TextStyle }) {
  return <Text maxFontSizeMultiplier={1.8} style={[styles.kicker, { color: palette.inkFaint }, style]}>{children}</Text>;
}

export function Display({ children, palette, size = 'lg', style, accessibilityRole }: { children: React.ReactNode; palette: Palette; size?: 'xl' | 'lg' | 'md'; style?: TextStyle; accessibilityRole?: 'header' }) {
  return <Text accessibilityRole={accessibilityRole} maxFontSizeMultiplier={1.7} style={[styles.display, size === 'xl' ? styles.displayXl : size === 'md' ? styles.displayMd : styles.displayLg, { color: palette.ink }, style]}>{children}</Text>;
}

export function Body({ children, palette, muted = false, style }: { children: React.ReactNode; palette: Palette; muted?: boolean; style?: TextStyle }) {
  return <Text maxFontSizeMultiplier={2} style={[styles.body, { color: muted ? palette.inkMuted : palette.ink }, style]}>{children}</Text>;
}

export function Button({ label, onPress, palette, variant = 'primary', icon, disabled, style, testID, accessibilityHint }: { label: string; onPress: () => void; palette: Palette; variant?: 'primary' | 'secondary' | 'quiet' | 'danger'; icon?: keyof typeof Ionicons.glyphMap; disabled?: boolean; style?: ViewStyle; testID?: string; accessibilityHint?: string }) {
  const primary = variant === 'primary';
  const danger = variant === 'danger';
  return <Pressable testID={testID} accessibilityRole="button" accessibilityState={{ disabled }} accessibilityHint={accessibilityHint} disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.button, primary ? { backgroundColor: palette.blue, borderColor: palette.blue } : danger ? { borderColor: palette.red, backgroundColor: palette.redWash } : variant === 'secondary' ? { borderColor: palette.line, backgroundColor: palette.raised } : { borderColor: 'transparent', backgroundColor: 'transparent' }, disabled ? { opacity: 0.42 } : pressed ? { opacity: 0.66, transform: [{ scale: 0.99 }] } : null, style]}>
    {icon ? <Ionicons name={icon} size={20} color={primary ? palette.onBlue : danger ? palette.red : palette.ink} /> : null}
    <Text maxFontSizeMultiplier={1.8} style={[styles.buttonText, { color: primary ? palette.onBlue : danger ? palette.red : palette.ink }]}>{label}</Text>
  </Pressable>;
}

export function IconButton({ label, icon, onPress, palette }: { label: string; icon: keyof typeof Ionicons.glyphMap; onPress: () => void; palette: Palette }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={4} style={({ pressed }) => [styles.iconButton, { borderColor: palette.line, backgroundColor: palette.paper }, pressed ? { opacity: 0.6 } : null]}><Ionicons name={icon} size={22} color={palette.ink} /></Pressable>;
}

export function Rule({ palette, style }: { palette: Palette; style?: ViewStyle }) { return <View style={[styles.rule, { backgroundColor: palette.line }, style]} />; }

export function Header({ title, palette, right }: { title: string; palette: Palette; right?: React.ReactNode }) {
  return <View style={styles.header}><Text accessibilityRole="header" maxFontSizeMultiplier={1.6} style={[styles.headerTitle, { color: palette.ink }]}>{title}</Text>{right}</View>;
}

export function StatusBlock({ palette, icon, title, body, children, tone = 'neutral' }: { palette: Palette; icon: keyof typeof Ionicons.glyphMap; title: string; body: string; children?: React.ReactNode; tone?: 'neutral' | 'danger' }) {
  const color = tone === 'danger' ? palette.red : palette.blueDeep;
  return <View style={styles.statusWrap}><View style={[styles.statusIcon, { borderColor: color }]}><Ionicons name={icon} size={28} color={color} /></View><Display palette={palette} size="md" style={{ textAlign: 'center' }}>{title}</Display><Body palette={palette} muted style={{ textAlign: 'center' }}>{body}</Body>{children}</View>;
}

export function Loading({ palette, label }: { palette: Palette; label: string }) { return <View style={styles.loading}><ActivityIndicator color={palette.blue} size="small" /><Body palette={palette} muted>{label}</Body></View>; }

const styles = StyleSheet.create({
  safe: { flex: 1 }, content: { flexGrow: 1, width: '100%', maxWidth: 680, alignSelf: 'center', paddingHorizontal: 22, paddingTop: 18 },
  kicker: { fontFamily: font.body, fontWeight: '700', fontSize: 12, lineHeight: 17, letterSpacing: 1.1, textTransform: 'uppercase' },
  display: { fontFamily: font.display, letterSpacing: -0.35 }, displayXl: { fontSize: 37, lineHeight: 46 }, displayLg: { fontSize: 31, lineHeight: 40 }, displayMd: { fontSize: 24, lineHeight: 31 },
  body: { fontFamily: font.body, fontSize: 15, lineHeight: 23 },
  button: { minHeight: 52, borderWidth: 1, borderRadius: 8, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 }, buttonText: { fontFamily: font.body, fontSize: 15, fontWeight: '700', lineHeight: 20 },
  iconButton: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  rule: { height: StyleSheet.hairlineWidth, width: '100%' },
  header: { minHeight: 52, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: space(6) }, headerTitle: { fontFamily: font.body, fontWeight: '700', fontSize: 19 },
  statusWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 28, gap: 14 }, statusIcon: { width: 68, height: 68, borderRadius: 34, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  loading: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 18 },
});
