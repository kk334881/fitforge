import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { MainTabParamList } from './types';
import { useTheme } from '@/constants/theme';
import HomeScreen from '@/screens/home/HomeScreen';
import WorkoutDashboardScreen from '@/screens/workout/WorkoutDashboardScreen';
import PlansScreen from '@/screens/plans/PlansScreen';
import ProgressScreen from '@/screens/progress/ProgressScreen';
import JournalScreen from '@/screens/journal/JournalScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator() {
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopColor: theme.border,
          paddingBottom: 8,
          paddingTop: 4,
          height: 64,
        },
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';
          switch (route.name) {
            case 'Home': iconName = 'home'; break;
            case 'Workout': iconName = 'barbell'; break;
            case 'Plans': iconName = 'clipboard'; break;
            case 'Progress': iconName = 'trending-up'; break;
            case 'Journal': iconName = 'book'; break;
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: 'Home' }} />
      <Tab.Screen name="Workout" component={WorkoutDashboardScreen} options={{ tabBarLabel: 'Workout' }} />
      <Tab.Screen name="Plans" component={PlansScreen} options={{ tabBarLabel: 'Plans' }} />
      <Tab.Screen name="Progress" component={ProgressScreen} options={{ tabBarLabel: 'Progress' }} />
      <Tab.Screen name="Journal" component={JournalScreen} options={{ tabBarLabel: 'Journal' }} />
    </Tab.Navigator>
  );
}
