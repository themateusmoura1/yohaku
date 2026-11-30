import { Platform, type ColorSchemeName } from 'react-native';
import type { Appearance } from './types';

export type Palette = {
  mode: 'light' | 'dark';
  canvas: string;
  paper: string;
  raised: string;
  ink: string;
  inkMuted: string;
  inkFaint: string;
  line: string;
  blue: string;
  blueDeep: string;
  blueWash: string;
  onBlue: string;
  red: string;
  redWash: string;
  green: string;
  shadow: string;
};

export const light: Palette = {
  mode: 'light', canvas: '#F7F8FA', paper: '#FCFCFD', raised: '#FFFFFF', ink: '#18263C', inkMuted: '#536176', inkFaint: '#647084', line: '#D9DFE8', blue: '#315E9A', blueDeep: '#214879', blueWash: '#E6EDF7', onBlue: '#FFFFFF', red: '#9A3F42', redWash: '#F9E8E8', green: '#396A58', shadow: '#101A29',
};
export const dark: Palette = {
  mode: 'dark', canvas: '#101722', paper: '#151F2E', raised: '#1B2839', ink: '#F2F5F8', inkMuted: '#B5C0CF', inkFaint: '#91A0B3', line: '#344255', blue: '#87AFE2', blueDeep: '#B6D0F0', blueWash: '#20334E', onBlue: '#101C2D', red: '#F0A1A3', redWash: '#42272D', green: '#92CCB5', shadow: '#000000',
};

export function paletteFor(appearance: Appearance, system: ColorSchemeName) {
  return appearance === 'dark' || (appearance === 'system' && system === 'dark') ? dark : light;
}

export const font = {
  display: Platform.select({ ios: 'Georgia', android: 'serif', web: 'Georgia' }),
  body: Platform.select({ ios: 'System', android: 'sans-serif', web: 'system-ui' }),
  mono: Platform.select({ ios: 'Menlo', android: 'monospace', web: 'ui-monospace' }),
};

export const space = (n: number) => n * 4;
