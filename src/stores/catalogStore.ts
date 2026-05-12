import { create } from 'zustand';
import { Exercise } from '@/types';

interface CatalogState {
  exercises: Exercise[];
  favorites: Set<string>;
  searchQuery: string;
  selectedCategory: string | null;
  selectedMuscle: string | null;
  selectedEquipment: string | null;
  setExercises: (exercises: Exercise[]) => void;
  setFavorites: (favorites: Set<string>) => void;
  toggleFavorite: (exerciseId: string) => void;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string | null) => void;
  setSelectedMuscle: (muscle: string | null) => void;
  setSelectedEquipment: (equipment: string | null) => void;
}

export const useCatalogStore = create<CatalogState>((set) => ({
  exercises: [],
  favorites: new Set(),
  searchQuery: '',
  selectedCategory: null,
  selectedMuscle: null,
  selectedEquipment: null,
  setExercises: (exercises) => set({ exercises }),
  setFavorites: (favorites) => set({ favorites }),
  toggleFavorite: (exerciseId) =>
    set((state) => {
      const next = new Set(state.favorites);
      if (next.has(exerciseId)) {
        next.delete(exerciseId);
      } else {
        next.add(exerciseId);
      }
      return { favorites: next };
    }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  setSelectedMuscle: (selectedMuscle) => set({ selectedMuscle }),
  setSelectedEquipment: (selectedEquipment) => set({ selectedEquipment }),
}));
