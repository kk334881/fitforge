import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';
import { useAuthStore } from '@/stores';
import { getUserDb, userRepo } from '@/services/db';
import { seedCatalogIfNeeded } from '@/services/catalog/exerciseCatalog';
import { configureGoogleSignIn, silentSignIn } from '@/services/auth/googleAuth';
import { buildProfileFromGoogle } from '@/hooks/useAuth';
import AuthNavigator from './AuthNavigator';
import MainTabNavigator from './MainTabNavigator';
import ExerciseDetailScreen from '@/screens/workout/ExerciseDetailScreen';
import ActiveWorkoutScreen from '@/screens/workout/ActiveWorkoutScreen';
import WorkoutSummaryScreen from '@/screens/workout/WorkoutSummaryScreen';
import PlanDetailScreen from '@/screens/plans/PlanDetailScreen';
import ProfileScreen from '@/screens/profile/ProfileScreen';
import SettingsScreen from '@/screens/profile/SettingsScreen';
import EquipmentScreen from '@/screens/profile/EquipmentScreen';
import MeasurementsScreen from '@/screens/progress/MeasurementsScreen';
import JournalEntryScreen from '@/screens/journal/JournalEntryScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { status, setStatus, setLoading, setUser } = useAuthStore();
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        configureGoogleSignIn();
        await getUserDb();
        await seedCatalogIfNeeded();

        const googleUser = await silentSignIn();
        if (googleUser) {
          const existing = await userRepo.getUser(googleUser.id);
          if (existing) {
            setUser(existing);
            setStatus('authenticated');
          } else {
            const profile = buildProfileFromGoogle(googleUser);
            await userRepo.createUser(profile);
            setUser(profile);
            setStatus('onboarding');
          }
        } else {
          setStatus('unauthenticated');
        }
      } catch (e) {
        console.error('App init error:', e);
        setStatus('unauthenticated');
      } finally {
        setLoading(false);
        setInitialized(true);
      }
    }
    init();
  }, [setStatus, setLoading, setUser]);

  if (!initialized) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {status === 'authenticated' ? (
          <>
            <Stack.Screen name="Main" component={MainTabNavigator} />
            <Stack.Screen
              name="ExerciseDetail"
              component={ExerciseDetailScreen}
              options={{ presentation: 'modal', headerShown: true, headerTitle: 'Exercise' }}
            />
            <Stack.Screen
              name="ActiveWorkout"
              component={ActiveWorkoutScreen}
              options={{ presentation: 'fullScreenModal', headerShown: false }}
            />
            <Stack.Screen
              name="WorkoutSummary"
              component={WorkoutSummaryScreen}
              options={{ presentation: 'modal', headerShown: false }}
            />
            <Stack.Screen
              name="PlanDetail"
              component={PlanDetailScreen}
              options={{ headerShown: true, headerTitle: 'Plan Details' }}
            />
            <Stack.Screen
              name="Profile"
              component={ProfileScreen}
              options={{ headerShown: true, headerTitle: 'Profile' }}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{ headerShown: true, headerTitle: 'Settings' }}
            />
            <Stack.Screen
              name="Equipment"
              component={EquipmentScreen}
              options={{ headerShown: true, headerTitle: 'Equipment' }}
            />
            <Stack.Screen
              name="Measurements"
              component={MeasurementsScreen}
              options={{ headerShown: true, headerTitle: 'Measurements' }}
            />
            <Stack.Screen
              name="JournalEntry"
              component={JournalEntryScreen}
              options={{ presentation: 'modal', headerShown: true, headerTitle: 'Journal Entry' }}
            />
          </>
        ) : (
          <Stack.Screen name="Auth" component={AuthNavigator} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
