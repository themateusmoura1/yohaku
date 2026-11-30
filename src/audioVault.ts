import { gcm } from '@noble/ciphers/aes.js';
import { bytesToHex, hexToBytes } from '@noble/ciphers/utils.js';
import { fromByteArray, toByteArray } from 'base64-js';
import * as Crypto from 'expo-crypto';
import * as FileSystem from 'expo-file-system/legacy';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const AUDIO_KEY_NAME = 'yohaku-next-audio-key-v1';
let cachedAudioKey: Uint8Array | null = null;
type Envelope = { v: 1; nonce: string; ciphertext: string };

async function audioKey() {
  if (cachedAudioKey) return cachedAudioKey;
  let text = await SecureStore.getItemAsync(AUDIO_KEY_NAME);
  if (!text) {
    text = bytesToHex(Crypto.getRandomBytes(32));
    await SecureStore.setItemAsync(AUDIO_KEY_NAME, text, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
  }
  cachedAudioKey = hexToBytes(text);
  return cachedAudioKey;
}

export async function protectAudio(rawUri: string) {
  if (Platform.OS === 'web') return rawUri;
  const bytes = toByteArray(await FileSystem.readAsStringAsync(rawUri, { encoding: FileSystem.EncodingType.Base64 }));
  const nonce = Crypto.getRandomBytes(12);
  const ciphertext = gcm(await audioKey(), nonce).encrypt(bytes);
  const envelope: Envelope = { v: 1, nonce: bytesToHex(nonce), ciphertext: bytesToHex(ciphertext) };
  const protectedUri = `${FileSystem.documentDirectory}yohaku-audio-${Date.now()}.yha`;
  await FileSystem.writeAsStringAsync(protectedUri, JSON.stringify(envelope), { encoding: FileSystem.EncodingType.UTF8 });
  await FileSystem.deleteAsync(rawUri, { idempotent: true });
  return protectedUri;
}

export async function materializeAudio(protectedUri: string) {
  if (Platform.OS === 'web') return protectedUri;
  const envelope = JSON.parse(await FileSystem.readAsStringAsync(protectedUri)) as Envelope;
  if (envelope.v !== 1) throw new Error('invalid_audio_envelope');
  const bytes = gcm(await audioKey(), hexToBytes(envelope.nonce)).decrypt(hexToBytes(envelope.ciphertext));
  const temporaryUri = `${FileSystem.cacheDirectory}yohaku-retry-${Date.now()}.m4a`;
  await FileSystem.writeAsStringAsync(temporaryUri, fromByteArray(bytes), { encoding: FileSystem.EncodingType.Base64 });
  return temporaryUri;
}

export async function deleteProtectedAudio(uri: string | undefined) {
  if (!uri) return;
  if (Platform.OS === 'web') { if (uri.startsWith('blob:')) URL.revokeObjectURL(uri); return; }
  await FileSystem.deleteAsync(uri, { idempotent: true }).catch(() => {});
}

export async function deleteAudioKey() {
  if (Platform.OS !== 'web') await SecureStore.deleteItemAsync(AUDIO_KEY_NAME).catch(() => {});
  cachedAudioKey = null;
}
