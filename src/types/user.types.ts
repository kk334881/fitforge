export type FitnessGoal =
  | 'weight_loss'
  | 'muscle_gain'
  | 'endurance'
  | 'flexibility'
  | 'rehabilitation'
  | 'athletic_performance'
  | 'general_health';

export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say';
export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';
export type UnitSystem = 'metric' | 'imperial';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  dateOfBirth?: string;
  gender?: Gender;
  heightCm?: number;
  weightKg?: number;
  experienceLevel?: ExperienceLevel;
  fitnessGoals: FitnessGoal[];
  equipmentIds: string[];
  injuryNotes?: string;
  units: UnitSystem;
  restTimerDefault: number;
  driveEnabled: boolean;
  lastSyncedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationPrefs {
  workoutReminders: boolean;
  reminderTime: string;
  planCheckpoints: boolean;
  prCelebrations: boolean;
}

export interface BodyMeasurements {
  id: string;
  userId: string;
  date: string;
  weightKg?: number;
  chestCm?: number;
  waistCm?: number;
  hipsCm?: number;
  bicepLCm?: number;
  bicepRCm?: number;
  thighLCm?: number;
  thighRCm?: number;
  calfLCm?: number;
  calfRCm?: number;
  neckCm?: number;
  bodyFatPct?: number;
  notes?: string;
}

export interface Equipment {
  id: string;
  name: string;
  category: EquipmentCategory;
  icon?: string;
}

export type EquipmentCategory =
  | 'free_weights'
  | 'machines'
  | 'bodyweight'
  | 'cardio'
  | 'accessories'
  | 'other';
