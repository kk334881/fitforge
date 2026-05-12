import { create } from 'zustand';
import { BodyMeasurements, PersonalRecord } from '@/types';

interface ProgressState {
  measurements: BodyMeasurements[];
  personalRecords: PersonalRecord[];
  hydrationGlasses: number;
  setMeasurements: (measurements: BodyMeasurements[]) => void;
  addMeasurement: (measurement: BodyMeasurements) => void;
  setPersonalRecords: (records: PersonalRecord[]) => void;
  setHydrationGlasses: (count: number) => void;
  incrementHydration: () => void;
}

export const useProgressStore = create<ProgressState>((set) => ({
  measurements: [],
  personalRecords: [],
  hydrationGlasses: 0,
  setMeasurements: (measurements) => set({ measurements }),
  addMeasurement: (measurement) =>
    set((state) => ({ measurements: [...state.measurements, measurement] })),
  setPersonalRecords: (personalRecords) => set({ personalRecords }),
  setHydrationGlasses: (hydrationGlasses) => set({ hydrationGlasses }),
  incrementHydration: () =>
    set((state) => ({ hydrationGlasses: Math.min(state.hydrationGlasses + 1, 20) })),
}));
