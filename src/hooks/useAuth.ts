import { useCallback } from 'react';
import { useAuthStore } from '@/stores';
import { UserProfile } from '@/types';
import { userRepo } from '@/services/db';

export function useAuth() {
  const { user, status, setUser, setStatus, signOut } = useAuthStore();

  const signIn = useCallback(async (profile: UserProfile) => {
    try {
      const existing = await userRepo.getUser(profile.id);
      if (!existing) {
        await userRepo.createUser(profile);
        setUser(profile);
        setStatus('onboarding');
      } else {
        setUser(existing);
        setStatus('authenticated');
      }
    } catch (e) {
      console.error('Sign in error:', e);
      throw e;
    }
  }, [setUser, setStatus]);

  const completeOnboarding = useCallback(async (profile: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...profile, updatedAt: new Date().toISOString() };
    await userRepo.updateUser(user.id, updated);
    setUser(updated);
    setStatus('authenticated');
  }, [user, setUser, setStatus]);

  const handleSignOut = useCallback(async () => {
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
