import {
  GoogleSignin,
  isSuccessResponse,
  isNoSavedCredentialFoundResponse,
  type User,
} from '@react-native-google-signin/google-signin';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

const TOKENS_KEY = 'fitforge_google_tokens';

interface StoredTokens {
  idToken: string;
  accessToken: string;
}

export function configureGoogleSignIn(): void {
  GoogleSignin.configure({
    webClientId: Constants.expoConfig?.extra?.GOOGLE_WEB_CLIENT_ID as string | undefined,
    iosClientId: Constants.expoConfig?.extra?.GOOGLE_IOS_CLIENT_ID as string | undefined,
    offlineAccess: true,
  });
}

export async function signInWithGoogle(): Promise<User['user'] | null> {
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const response = await GoogleSignin.signIn();
  if (!isSuccessResponse(response)) {
    return null; // user cancelled
  }
  const tokens = await GoogleSignin.getTokens();
  const stored: StoredTokens = {
    idToken: response.data.idToken ?? '',
    accessToken: tokens.accessToken,
  };
  await SecureStore.setItemAsync(TOKENS_KEY, JSON.stringify(stored));
  return response.data.user;
}

export async function silentSignIn(): Promise<User['user'] | null> {
  try {
    const response = await GoogleSignin.signInSilently();
    if (isNoSavedCredentialFoundResponse(response)) {
      return null;
    }
    if (isSuccessResponse(response)) {
      return response.data.user;
    }
    return null;
  } catch {
    return null;
  }
}

export async function signOutGoogle(): Promise<void> {
  try {
    await GoogleSignin.signOut();
  } catch {
    // ignore errors during sign out
  }
  await SecureStore.deleteItemAsync(TOKENS_KEY);
}

export async function getStoredTokens(): Promise<StoredTokens | null> {
  try {
    const raw = await SecureStore.getItemAsync(TOKENS_KEY);
    return raw ? (JSON.parse(raw) as StoredTokens) : null;
  } catch {
    return null;
  }
}
