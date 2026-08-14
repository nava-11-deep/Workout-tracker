import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { format, startOfToday } from 'date-fns';
import type { Exercise, WorkoutPlan, WorkoutLog, Category } from '../types';
import { deleteImage } from '../utils/db';

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat_chest', name: 'Chest', emoji: '🦍' },
  { id: 'cat_back', name: 'Back', emoji: '🦅' },
  { id: 'cat_legs', name: 'Legs', emoji: '🦵' },
  { id: 'cat_shoulders', name: 'Shoulders', emoji: '🦾' },
  { id: 'cat_arms', name: 'Arms', emoji: '💪' },
  { id: 'cat_core', name: 'Core', emoji: '🍫' },
  { id: 'cat_cardio', name: 'Cardio', emoji: '🏃‍♂️' },
  { id: 'cat_swimming', name: 'Swimming', emoji: '🏊‍♂️' },
];

interface AppState {
  exercises: Exercise[];
  workoutPlans: WorkoutPlan[];
  workoutLogs: WorkoutLog[];
  categories: Category[];
  
  currentTab: 'schedule' | 'library' | 'calendar';
  selectedDateStr: string;
  
  // Actions
  setCurrentTab: (tab: 'schedule' | 'library' | 'calendar') => void;
  setSelectedDateStr: (dateStr: string) => void;
  addCategory: (category: Category) => void;
  addExercise: (exercise: Exercise) => void;
  deleteExercise: (id: string) => Promise<void>;
  
  saveWorkoutPlan: (plan: WorkoutPlan) => void;
  deleteWorkoutPlan: (id: string) => void;
  
  logWorkout: (log: WorkoutLog) => void;
  deleteWorkoutLog: (id: string) => void;
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      exercises: [],
      workoutPlans: [],
      workoutLogs: [],
      categories: DEFAULT_CATEGORIES,
      currentTab: 'schedule',
      selectedDateStr: format(startOfToday(), 'yyyy-MM-dd'),
      
      setCurrentTab: (tab) => set({ currentTab: tab }),
      setSelectedDateStr: (dateStr) => set({ selectedDateStr: dateStr }),
      
      addCategory: (category) => 
        set((state) => ({ categories: [...state.categories, category] })),
        
      addExercise: (exercise) =>  
        set((state) => ({ exercises: [...state.exercises, exercise] })),
        
      deleteExercise: async (id) => {
        const exercise = get().exercises.find(e => e.id === id);
        if (exercise?.imageId) {
          await deleteImage(exercise.imageId);
        }
        set((state) => ({
          exercises: state.exercises.filter((e) => e.id !== id),
        }));
      },
      
      saveWorkoutPlan: (plan) =>
        set((state) => ({
          workoutPlans: [...state.workoutPlans.filter(p => p.id !== plan.id), plan]
        })),

      deleteWorkoutPlan: (id) =>
        set((state) => ({
          workoutPlans: state.workoutPlans.filter((p) => p.id !== id),
        })),
        
      logWorkout: (log) =>
        set((state) => {
          if (log.planId) {
            const normalizedNewDate = log.date.length === 10 ? log.date : format(new Date(log.date), 'yyyy-MM-dd');
            
            const filteredLogs = state.workoutLogs.filter(l => {
              if (l.planId !== log.planId) return true;
              const normalizedExistingDate = l.date.length === 10 ? l.date : format(new Date(l.date), 'yyyy-MM-dd');
              return normalizedExistingDate !== normalizedNewDate;
            });
            
            return { workoutLogs: [...filteredLogs, log] };
          }
          return { workoutLogs: [...state.workoutLogs, log] };
        }),
        
      deleteWorkoutLog: (id) =>
        set((state) => ({
          workoutLogs: state.workoutLogs.filter(log => log.id !== id)
        })),
    }),
    {
      name: 'workout-tracker-storage', // name of the item in the storage (must be unique)
      partialize: (state) => ({
        exercises: state.exercises,
        workoutPlans: state.workoutPlans,
        workoutLogs: state.workoutLogs,
        categories: state.categories,
        // Intentionally omit currentTab and selectedDateStr so they reset on fresh load
      }), // Save all data to local storage
    }
  )
);
