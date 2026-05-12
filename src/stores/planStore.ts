import { create } from 'zustand';
import { EnrolledPlan, Plan } from '@/types';

interface PlanState {
  enrolledPlans: EnrolledPlan[];
  availablePlans: Plan[];
  setEnrolledPlans: (plans: EnrolledPlan[]) => void;
  setAvailablePlans: (plans: Plan[]) => void;
  enrollPlan: (plan: EnrolledPlan) => void;
  updatePlanProgress: (planId: string, progress: Partial<EnrolledPlan>) => void;
}

export const usePlanStore = create<PlanState>((set) => ({
  enrolledPlans: [],
  availablePlans: [],
  setEnrolledPlans: (plans) => set({ enrolledPlans: plans }),
  setAvailablePlans: (plans) => set({ availablePlans: plans }),
  enrollPlan: (plan) =>
    set((state) => ({ enrolledPlans: [...state.enrolledPlans, plan] })),
  updatePlanProgress: (planId, progress) =>
    set((state) => ({
      enrolledPlans: state.enrolledPlans.map((p) =>
        p.id === planId ? { ...p, ...progress } : p
      ),
    })),
}));
