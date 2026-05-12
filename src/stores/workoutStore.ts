import { create } from 'zustand';
import { WorkoutSession, WorkoutSet, Exercise } from '@/types';

interface ActiveExercise {
  exercise: Exercise;
  plannedSets: number;
  completedSets: WorkoutSet[];
}

interface WorkoutState {
  activeSession: WorkoutSession | null;
  activeExercises: ActiveExercise[];
  currentExerciseIndex: number;
  isPaused: boolean;
  sessionStartTime: number;
  elapsedSecs: number;

  startSession: (session: WorkoutSession, exercises: ActiveExercise[]) => void;
  addSet: (exerciseIndex: number, set: WorkoutSet) => void;
  nextExercise: () => void;
  prevExercise: () => void;
  addExercise: (activeExercise: ActiveExercise) => void;
  swapExercise: (exerciseIndex: number, newExercise: Exercise) => void;
  togglePause: () => void;
  updateElapsed: (secs: number) => void;
  finishSession: (summary: Partial<WorkoutSession>) => void;
  abandonSession: () => void;
  reset: () => void;
}

const initialState = {
  activeSession: null,
  activeExercises: [],
  currentExerciseIndex: 0,
  isPaused: false,
  sessionStartTime: 0,
  elapsedSecs: 0,
};

export const useWorkoutStore = create<WorkoutState>((set) => ({
  ...initialState,

  startSession: (session, exercises) =>
    set({
      activeSession: session,
      activeExercises: exercises,
      currentExerciseIndex: 0,
      isPaused: false,
      sessionStartTime: Date.now(),
      elapsedSecs: 0,
    }),

  addSet: (exerciseIndex, workoutSet) =>
    set((state) => {
      const exercises = [...state.activeExercises];
      exercises[exerciseIndex] = {
        ...exercises[exerciseIndex],
        completedSets: [...exercises[exerciseIndex].completedSets, workoutSet],
      };
      return { activeExercises: exercises };
    }),

  nextExercise: () =>
    set((state) => ({
      currentExerciseIndex: Math.min(
        state.currentExerciseIndex + 1,
        state.activeExercises.length - 1
      ),
    })),

  prevExercise: () =>
    set((state) => ({
      currentExerciseIndex: Math.max(state.currentExerciseIndex - 1, 0),
    })),

  addExercise: (activeExercise) =>
    set((state) => ({
      activeExercises: [...state.activeExercises, activeExercise],
    })),

  swapExercise: (exerciseIndex, newExercise) =>
    set((state) => {
      const exercises = [...state.activeExercises];
      exercises[exerciseIndex] = { ...exercises[exerciseIndex], exercise: newExercise };
      return { activeExercises: exercises };
    }),

  togglePause: () => set((state) => ({ isPaused: !state.isPaused })),

  updateElapsed: (secs) => set({ elapsedSecs: secs }),

  finishSession: (summary) =>
    set((state) => ({
      activeSession: state.activeSession
        ? { ...state.activeSession, ...summary, status: 'completed' as const }
        : null,
    })),

  abandonSession: () =>
    set((state) => ({
      activeSession: state.activeSession
        ? { ...state.activeSession, status: 'abandoned' as const }
        : null,
    })),

  reset: () => set(initialState),
}));
