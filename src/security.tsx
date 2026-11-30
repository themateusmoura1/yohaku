import React, { useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { Body, Button, Display } from './ui';
import { useStore } from './store';
import { useAppTheme } from './useAppTheme';

export function AppLock({ children }: { children: React.ReactNode }) {
  const { data } = useStore(); const palette = useAppTheme(); const [locked, setLocked] = useState(false);
  const unlock = async () => { const result = await LocalAuthentication.authenticateAsync({ promptMessage: 'Open Yohaku', cancelLabel: 'Keep locked', disableDeviceFallback: false }); if (result.success) setLocked(false); };
  useEffect(() => { const sub = AppState.addEventListener('change', (state) => { if (data.settings.deviceLock && state !== 'active') setLocked(true); }); return () => sub.remove(); }, [data.settings.deviceLock]);
  if (!data.settings.deviceLock || !locked) return <>{children}</>;
  return <View accessibilityViewIsModal style={[styles.lock, { backgroundColor: palette.canvas }]}><Display palette={palette} size="md">Yohaku is locked</Display><Body palette={palette} muted>Your Journal remains encrypted on this device.</Body><Button palette={palette} label="Unlock" onPress={() => void unlock()} /></View>;
}
const styles = StyleSheet.create({ lock: { flex: 1, justifyContent: 'center', padding: 28, gap: 16 } });
