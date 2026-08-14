export type ExerciseCategory = string;

export interface Category {
  id: string;
  name: string;
  emoji: string;
}

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  imageId?: string; // ID of the blob stored in IndexedDB
}

export interface SetLog {
  reps?: number;
  weight?: number;
}

export interface WorkoutLog {
  id: string;
  date: string; // ISO string format
  type: 'planned' | 'ad-hoc' | 'skipped';
  activityName: string;
  planId?: string; // Links back to the WorkoutPlan
  duration?: number; // in minutes
  sets?: SetLog[];
  notes?: string;
}

export interface WorkoutPlan {
  id: string;
  startDate: string; // YYYY-MM-DD
  repeat: 'none' | 'daily' | 'weekly' | 'monthly';
  name: string;
  exercises: Exercise[];
}
