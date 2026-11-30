import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { Tabs } from 'expo-router';
import { Platform, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '@/useAppTheme';
import { useStore } from '@/store';
import { strings } from '@/i18n';
import { font } from '@/theme';

const icons = { reflect: ['ellipse-outline', 'ellipse'] as const, journal: ['book-outline', 'book'] as const, ask: ['search-outline', 'search'] as const, profile: ['person-outline', 'person'] as const };

export default function TabLayout() {
  const palette = useAppTheme();
  const { data } = useStore();
  const t = strings[data.settings.language];
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const rail = width >= 760;
  const labels = { reflect: t.reflect, journal: t.journal, ask: t.ask, profile: t.profile };
  return <Tabs
    backBehavior="history"
    screenOptions={({ route }) => ({
      headerShown: false,
      sceneStyle: { backgroundColor: palette.canvas },
      tabBarPosition: rail ? 'left' : 'bottom',
      tabBarHideOnKeyboard: true,
      tabBarStyle: rail ? { width: 112, backgroundColor: palette.paper, borderRightColor: palette.line, borderRightWidth: StyleSheet.hairlineWidth } : { height: 62 + insets.bottom, paddingBottom: Math.max(insets.bottom, 6), paddingTop: 5, backgroundColor: palette.paper, borderTopColor: palette.line },
      tabBarActiveTintColor: palette.blueDeep,
      tabBarInactiveTintColor: palette.inkFaint,
      tabBarLabel: ({ focused, color }) => <Text maxFontSizeMultiplier={1.3} style={[styles.label, { color }]}>{focused ? '• ' : ''}{labels[route.name as keyof typeof labels]}</Text>,
      tabBarIcon: ({ focused, color }) => <View style={[styles.iconWrap, focused ? { backgroundColor: palette.blueWash } : null]}><Ionicons name={icons[route.name as keyof typeof icons][focused ? 1 : 0]} size={21} color={color} /></View>,
      tabBarItemStyle: rail ? { minHeight: 72 } : { minHeight: 54 },
    })}>
    <Tabs.Screen name="reflect" options={{ title: t.reflect }} />
    <Tabs.Screen name="journal" options={{ title: t.journal }} />
    <Tabs.Screen name="ask" options={{ title: t.ask }} />
    <Tabs.Screen name="profile" options={{ title: t.profile }} />
  </Tabs>;
}

const styles = StyleSheet.create({ label: { fontFamily: font.body, fontSize: Platform.OS === 'ios' ? 10 : 11, fontWeight: '700' }, iconWrap: { minWidth: 42, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' } });
