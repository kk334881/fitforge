import { EquipmentCategory, FitnessGoal } from '@/types';

export const FITNESS_GOALS: { value: FitnessGoal; label: string }[] = [
  { value: 'weight_loss', label: 'Weight Loss' },
  { value: 'muscle_gain', label: 'Muscle Gain' },
  { value: 'endurance', label: 'Endurance' },
  { value: 'flexibility', label: 'Flexibility' },
  { value: 'rehabilitation', label: 'Rehabilitation' },
  { value: 'athletic_performance', label: 'Athletic Performance' },
  { value: 'general_health', label: 'General Health' },
];

export const EXPERIENCE_LEVELS: { value: 'beginner' | 'intermediate' | 'advanced'; label: string }[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

export const GENDERS: { value: 'male' | 'female' | 'other' | 'prefer_not_to_say'; label: string }[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
  { value: 'prefer_not_to_say', label: 'Prefer not to say' },
];

export const UNIT_SYSTEMS: { value: 'metric' | 'imperial'; label: string }[] = [
  { value: 'metric', label: 'Metric (kg, cm)' },
  { value: 'imperial', label: 'Imperial (lbs, ft/in)' },
];

export const EQUIPMENT_CATEGORIES: { category: EquipmentCategory; label: string; items: string[] }[] = [
  {
    category: 'free_weights',
    label: 'Free Weights',
    items: ['Dumbbells', 'Barbells', 'Kettlebells', 'Weight Plates', 'EZ Curl Bar'],
  },
  {
    category: 'machines',
    label: 'Machines',
    items: ['Cable Machine', 'Smith Machine', 'Leg Press', 'Chest Press', 'Lat Pulldown'],
  },
  {
    category: 'bodyweight',
    label: 'Bodyweight',
    items: ['Pull-up Bar', 'Dip Bars', 'Parallettes'],
  },
  {
    category: 'cardio',
    label: 'Cardio',
    items: ['Treadmill', 'Stationary Bike', 'Rowing Machine', 'Jump Rope', 'Elliptical'],
  },
  {
    category: 'accessories',
    label: 'Accessories',
    items: ['Resistance Bands', 'TRX/Suspension Trainer', 'Ab Wheel', 'Foam Roller', 'Yoga Mat'],
  },
  {
    category: 'other',
    label: 'Other',
    items: ['Bench', 'Incline Bench', 'Power Rack', 'Plyo Box'],
  },
];

export const EXERCISE_CATEGORIES = [
  { value: 'strength', label: 'Strength' },
  { value: 'cardio', label: 'Cardio' },
  { value: 'flexibility', label: 'Flexibility' },
  { value: 'balance', label: 'Balance' },
  { value: 'plyometric', label: 'Plyometric' },
];

export const MOVEMENT_PATTERNS = [
  { value: 'push', label: 'Push' },
  { value: 'pull', label: 'Pull' },
  { value: 'hinge', label: 'Hinge' },
  { value: 'squat', label: 'Squat' },
  { value: 'carry', label: 'Carry' },
  { value: 'rotation', label: 'Rotation' },
  { value: 'gait', label: 'Gait' },
];

export const MUSCLE_GROUPS = [
  { id: 'chest', name: 'Chest', group: 'chest' },
  { id: 'upper_back', name: 'Upper Back', group: 'back' },
  { id: 'lower_back', name: 'Lower Back', group: 'back' },
  { id: 'lats', name: 'Lats', group: 'back' },
  { id: 'traps', name: 'Traps', group: 'back' },
  { id: 'shoulders', name: 'Shoulders', group: 'shoulders' },
  { id: 'front_deltoids', name: 'Front Deltoids', group: 'shoulders' },
  { id: 'side_deltoids', name: 'Side Deltoids', group: 'shoulders' },
  { id: 'rear_deltoids', name: 'Rear Deltoids', group: 'shoulders' },
  { id: 'biceps', name: 'Biceps', group: 'arms' },
  { id: 'triceps', name: 'Triceps', group: 'arms' },
  { id: 'forearms', name: 'Forearms', group: 'arms' },
  { id: 'abs', name: 'Abs', group: 'core' },
  { id: 'obliques', name: 'Obliques', group: 'core' },
  { id: 'lower_abs', name: 'Lower Abs', group: 'core' },
  { id: 'quadriceps', name: 'Quadriceps', group: 'legs' },
  { id: 'hamstrings', name: 'Hamstrings', group: 'legs' },
  { id: 'calves', name: 'Calves', group: 'legs' },
  { id: 'glutes', name: 'Glutes', group: 'glutes' },
  { id: 'hip_flexors', name: 'Hip Flexors', group: 'legs' },
  { id: 'adductors', name: 'Adductors', group: 'legs' },
  { id: 'abductors', name: 'Abductors', group: 'legs' },
  { id: 'neck', name: 'Neck', group: 'other' },
];

export const FEELING_RATINGS = [
  { value: 'easy', label: 'Easy', color: '#10B981' },
  { value: 'on_target', label: 'On Target', color: '#2563EB' },
  { value: 'hard', label: 'Hard', color: '#F59E0B' },
  { value: 'failed', label: 'Failed', color: '#EF4444' },
];

export const SET_TYPES = [
  { value: 'working', label: 'Working' },
  { value: 'warmup', label: 'Warmup' },
  { value: 'dropset', label: 'Dropset' },
  { value: 'failure', label: 'Failure' },
];
