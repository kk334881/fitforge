import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile } from '@/types';

type AuthStatus = 'checking' | 'unauthenticated' | 'onboarding' | 'authenticated';

interface AuthState {
  user: UserProfile | null;
  status: AuthStatus;
  isLoading: boolean;
  setUser: (user: UserProfile | null) => void;
  setStatus: (status: AuthStatus) => void;
  setLoading: (loading: boolean) => void;
  signOut: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      status: 'checking',
      isLoading: true,
      setUser: (user) => set({ user }),
      setStatus: (status) => set({ status }),
      setLoading: (isLoading) => set({ isLoading }),
      signOut: () => set({ user: null, status: 'unauthenticated' }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ user: state.user, status: state.status }),
    }
  )
);
