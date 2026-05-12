import { getRandomBytes } from 'expo-crypto';

export function generateId(): string {
  const bytes = getRandomBytes(16);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
