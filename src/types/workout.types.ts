export interface WorkoutSession {
  id: string;
  userId: string;
  planId?: string;
  planDayId?: string;
  name: string;
  status: 'in_progress' | 'completed' | 'abandoned';
  startedAt: string;
  endedAt?: string;
  durationSecs?: number;
  totalVolumeKg?: number;
  estimatedCals?: number;
  energyRating?: 1 | 2 | 3 | 4 | 5;
  difficultyRating?: 1 | 2 | 3 | 4 | 5;
  notes?: string;
  equipmentUsed: string[];
  source: 'manual' | 'apple_health' | 'google_fit' | 'fitbit';
}

export interface WorkoutSet {
  id: string;
  sessionId: string;
  exerciseId: string;
  exerciseName: string;
  setNumber: number;
  setType: 'working' | 'warmup' | 'dropset' | 'failure';
  reps?: number;
  weightKg?: number;
  durationSecs?: number;
  distanceM?: number;
  feeling?: 'easy' | 'on_target' | 'hard' | 'failed';
  notes?: string;
  restAfterSecs?: number;
  completedAt: string;
}

export interface Exercise {
  id: string;
  name: string;
  aliases: string[];
  category: ExerciseCategory;
  movementPattern?: MovementPattern;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  equipmentRequired: string[];
  difficulty: 1 | 2 | 3 | 4 | 5;
  forceType?: 'push' | 'pull' | 'static' | 'compound';
  mechanic?: 'compound' | 'isolation';
  loggingType: 'reps_weight' | 'reps_only' | 'duration' | 'distance_pace';
  instructions: string[];
  commonMistakes: string[];
  tips: string[];
  videoUrl?: string;
  thumbnailUrl?: string;
  calBurnFormula?: string;
  metsValue?: number;
  saferVariantId?: string;
  harderVariantId?: string;
  isCustom: boolean;
  version: number;
  updatedAt: string;
}

export type ExerciseCategory = 'strength' | 'cardio' | 'flexibility' | 'balance' | 'plyometric';
export type MovementPattern = 'push' | 'pull' | 'hinge' | 'squat' | 'carry' | 'rotation' | 'gait';

export interface PersonalRecord {
  id: string;
  userId: string;
  exerciseId: string;
  exerciseName: string;
  metric: 'max_weight_kg' | 'max_reps' | 'max_volume' | 'best_pace' | 'max_distance';
  value: number;
  achievedAt: string;
  sessionId?: string;
}
