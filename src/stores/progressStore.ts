import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BodyMeasurements, PersonalRecord } from '@/types';

const HYDRATION_KEY = 'hydration_v2';

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

async function saveHydration(glasses: number): Promise<void> {
  await AsyncStorage.setItem(HYDRATION_KEY, JSON.stringify({ date: todayStr(), glasses }));
}

interface ProgressState {
  measurements: BodyMeasurements[];
  personalRecords: PersonalRecord[];
  hydrationGlasses: number;
  setMeasurements: (measurements: BodyMeasurements[]) => void;
  addMeasurement: (measurement: BodyMeasurements) => void;
  setPersonalRecords: (records: PersonalRecord[]) => void;
  setHydrationGlasses: (count: number) => void;
  incrementHydration: () => void;
  decrementHydration: () => void;
  loadHydration: () => Promise<void>;
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  measurements: [],
  personalRecords: [],
  hydrationGlasses: 0,
  setMeasurements: (measurements) => set({ measurements }),
  addMeasurement: (measurement) =>
    set((state) => ({ measurements: [...state.measurements, measurement] })),
  setPersonalRecords: (personalRecords) => set({ personalRecords }),
  setHydrationGlasses: (hydrationGlasses) => {
    set({ hydrationGlasses });
    saveHydration(hydrationGlasses).catch(() => {});
  },
  incrementHydration: () => {
    const next = Math.min(get().hydrationGlasses + 1, 20);
    set({ hydrationGlasses: next });
    saveHydration(next).catch(() => {});
  },
  decrementHydration: () => {
    const next = Math.max(get().hydrationGlasses - 1, 0);
    set({ hydrationGlasses: next });
    saveHydration(next).catch(() => {});
  },
  loadHydration: async () => {
    try {
      const raw = await AsyncStorage.getItem(HYDRATION_KEY);
      if (!raw) return;
      const { date, glasses } = JSON.parse(raw) as { date: string; glasses: number };
      // Reset to 0 if it's a new day
      set({ hydrationGlasses: date === todayStr() ? glasses : 0 });
    } catch {
      // ignore parse errors
    }
  },
}));
