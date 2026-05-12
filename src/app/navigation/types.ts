import { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Welcome: undefined;
  Onboarding: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Workout: undefined;
  Plans: undefined;
  Progress: undefined;
  Journal: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
  ActiveWorkout: { sessionId?: string; planDayId?: string };
  WorkoutSummary: { sessionId: string };
  ExerciseDetail: { exerciseId: string };
  PlanDetail: { planId: string };
  Profile: undefined;
  Settings: undefined;
  Equipment: undefined;
  Measurements: undefined;
  JournalEntry: { entryId?: string; sessionId?: string };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
