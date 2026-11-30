import { useColorScheme } from 'react-native';
import { useStore } from './store';
import { paletteFor } from './theme';

export function useAppTheme() {
  const { data } = useStore();
  return paletteFor(data.settings.appearance, useColorScheme());
}
