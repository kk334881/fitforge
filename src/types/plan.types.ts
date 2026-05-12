import { FitnessGoal } from './user.types';

export interface Plan {
  id: string;
  name: string;
  description?: string;
  goals: FitnessGoal[];
  level: 'beginner' | 'intermediate' | 'advanced';
  durationWeeks: number;
  daysPerWeek: number;
  equipmentRequired: string[];
  thumbnailUrl?: string;
  author?: string;
  tags: string[];
  weeks: PlanWeek[];
  type: 'curated' | 'ai_generated' | 'user_built' | 'physiotherapy';
  version: number;
  updatedAt: string;
}

export interface PlanWeek {
  weekNum: number;
  days: PlanDay[];
}

export interface PlanDay {
  id: string;
  dayNum: number;
  name: string;
  isRest: boolean;
  focus?: string;
  exercises: PlanExercise[];
}

export interface PlanExercise {
  id: string;
  exerciseId: string;
  orderNum: number;
  sets?: number;
  reps?: string;
  restSecs?: number;
  tempo?: string;
  notes?: string;
  supersetGroup?: string;
}

export interface EnrolledPlan {
  id: string;
  userId: string;
  planId: string;
  planName: string;
  planType: 'curated' | 'ai_generated' | 'user_built' | 'physiotherapy';
  startedAt: string;
  targetEndAt?: string;
  currentWeek: number;
  currentDay: number;
  status: 'active' | 'paused' | 'completed' | 'abandoned';
  customPlanJson?: string;
  progress: number;
}
