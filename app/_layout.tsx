import React, { useEffect } from 'react';
import { Stack, router, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from '@/store';
import { useAppTheme } from '@/useAppTheme';
import { AppLock } from '@/security';

function Routes() {
  const { data, hydrated } = useStore();
  const palette = useAppTheme();
  const segments = useSegments();
  useEffect(() => {
    if (!hydrated) return;
    const onboarding = segments[0] === 'onboarding';
    if (!data.onboarded && !onboarding) router.replace('/onboarding');
    if (data.onboarded && onboarding) router.replace('/reflect');
  }, [data.onboarded, hydrated, segments]);
  if (!hydrated) return null;
  return <AppLock>
    <StatusBar style={palette.mode === 'dark' ? 'light' : 'dark'} />
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: palette.canvas } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
      <Stack.Screen name="capture" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
      <Stack.Screen name="review" options={{ presentation: 'fullScreenModal', animation: 'slide_from_right' }} />
    </Stack>
  </AppLock>;
}

export default function RootLayout() {
  return <SafeAreaProvider><StoreProvider><Routes /></StoreProvider></SafeAreaProvider>;
}
