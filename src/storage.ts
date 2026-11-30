import AsyncStorage from '@react-native-async-storage/async-storage';
import { gcm } from '@noble/ciphers/aes.js';
import { bytesToHex, bytesToUtf8, hexToBytes, utf8ToBytes } from '@noble/ciphers/utils.js';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { AppData } from './types';

const DATA_KEY = 'yohaku-next-data-v1';
const KEY_NAME = 'yohaku-next-device-key-v1';
let memoryKey: Uint8Array | null = null;

async function readKeyText() {
  if (Platform.OS === 'web' && typeof localStorage !== 'undefined') return localStorage.getItem(KEY_NAME);
  return SecureStore.getItemAsync(KEY_NAME);
}

async function writeKeyText(value: string) {
  if (Platform.OS === 'web' && typeof localStorage !== 'undefined') { localStorage.setItem(KEY_NAME, value); return; }
  await SecureStore.setItemAsync(KEY_NAME, value, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
}

async function deleteKey() {
  if (Platform.OS === 'web' && typeof localStorage !== 'undefined') { localStorage.removeItem(KEY_NAME); return; }
  await SecureStore.deleteItemAsync(KEY_NAME);
}

async function deviceKey() {
  if (memoryKey) return memoryKey;
  let value = await readKeyText();
  if (!value) { value = bytesToHex(Crypto.getRandomBytes(32)); await writeKeyText(value); }
  memoryKey = hexToBytes(value);
  return memoryKey;
}

export async function saveEncrypted(data: AppData) {
  const nonce = Crypto.getRandomBytes(12);
  const ciphertext = gcm(await deviceKey(), nonce).encrypt(utf8ToBytes(JSON.stringify(data)));
  await AsyncStorage.setItem(DATA_KEY, JSON.stringify({ v: 1, nonce: bytesToHex(nonce), ciphertext: bytesToHex(ciphertext) }));
}

export async function loadEncrypted(): Promise<AppData | null> {
  const stored = await AsyncStorage.getItem(DATA_KEY);
  if (!stored) return null;
  try {
    const envelope = JSON.parse(stored) as { v?: number; nonce?: string; ciphertext?: string };
    if (envelope.v !== 1 || !envelope.nonce || !envelope.ciphertext) return null;
    const plain = bytesToUtf8(gcm(await deviceKey(), hexToBytes(envelope.nonce)).decrypt(hexToBytes(envelope.ciphertext)));
    const data = JSON.parse(plain) as AppData;
    return data.schema === 1 ? data : null;
  } catch { return null; }
}

export async function deleteEncrypted() {
  await AsyncStorage.removeItem(DATA_KEY);
  await deleteKey();
  memoryKey = null;
}
