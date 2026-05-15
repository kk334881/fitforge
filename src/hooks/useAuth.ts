import { useCallback } from 'react';
import { useAuthStore } from '@/stores';
import { userRepo } from '@/services/db';
import { signInWithGoogle, signOutGoogle } from '@/services/auth/googleAuth';
import { UserProfile } from '@/types';
import type { User } from '@react-native-google-signin/google-signin';

function buildProfileFromGoogle(googleUser: User['user']): UserProfile {
  return {
    id: googleUser.id,
    email: googleUser.email,
    name: googleUser.name ?? googleUser.email.split('@')[0],
    avatarUrl: googleUser.photo ?? undefined,
    fitnessGoals: [],
    equipmentIds: [],
    units: 'metric',
    restTimerDefault: 90,
    driveEnabled: false,
    lastSyncedAt: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function useAuth() {
  const { user, status, setUser, setStatus, signOut } = useAuthStore();

  const signIn = useCallback(async () => {
    const googleUser = await signInWithGoogle();
    if (!googleUser) return; // user cancelled

    const existing = await userRepo.getUser(googleUser.id);
    if (!existing) {
      const profile = buildProfileFromGoogle(googleUser);
      await userRepo.createUser(profile);
      setUser(profile);
      setStatus('onboarding');
    } else {
      setUser(existing);
      setStatus('authenticated');
    }
  }, [setUser, setStatus]);

  const completeOnboarding = useCallback(
    async (profile: Partial<UserProfile>) => {
      if (!user) return;
      const updated = { ...user, ...profile, updatedAt: new Date().toISOString() };
      await userRepo.updateUser(user.id, updated);
      setUser(updated);
      setStatus('authenticated');
    },
    [user, setUser, setStatus],
  );

  const handleSignOut = useCallback(async () => {
    await signOutGoogle();
    signOut();
  }, [signOut]);

  return {
    user,
    status,
    isAuthenticated: status === 'authenticated',
    isOnboarding: status === 'onboarding',
    signIn,
    completeOnboarding,
    signOut: handleSignOut,
  };
}

export { buildProfileFromGoogle };
