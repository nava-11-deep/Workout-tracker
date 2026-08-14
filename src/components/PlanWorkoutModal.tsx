import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import { useStore } from '../store/useStore';
import type { Exercise } from '../types';
import './PlanWorkoutModal.css';

interface PlanWorkoutModalProps {
  dateString: string;
  onClose: () => void;
}

export const PlanWorkoutModal: React.FC<PlanWorkoutModalProps> = ({ dateString, onClose }) => {
  const allExercises = useStore(state => state.exercises);
  const saveWorkoutPlan = useStore(state => state.saveWorkoutPlan);
  
  const [planName, setPlanName] = useState('');
  const [repeat, setRepeat] = useState<'none' | 'daily' | 'weekly' | 'monthly'>('weekly');
  const [selectedExercises, setSelectedExercises] = useState<Exercise[]>([]);

  const toggleExercise = (exercise: Exercise) => {
    if (selectedExercises.find(ex => ex.id === exercise.id)) {
      setSelectedExercises(selectedExercises.filter(ex => ex.id !== exercise.id));
    } else {
      setSelectedExercises([...selectedExercises, exercise]);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!planName.trim() || selectedExercises.length === 0) return;
    
    saveWorkoutPlan({
      id: `plan_${Date.now()}`,
      startDate: dateString,
      repeat,
      name: planName.trim(),
      exercises: selectedExercises
    });
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="bottom-sheet plan-workout-sheet">
        <header className="sheet-header">
          <h2>Plan Workout</h2>
          <button onClick={onClose} className="icon-btn"><X size={24} /></button>
        </header>

        <form onSubmit={handleSave} className="plan-workout-form">
          <div className="form-group">
            <label>Workout Name</label>
            <input 
              type="text" 
              className="input-field" 
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              placeholder="e.g., Upper Body Focus"
              required
            />
          </div>

          <div className="form-group">
            <label>Repeat</label>
            <select 
              className="input-field select-field"
              value={repeat}
              onChange={(e) => setRepeat(e.target.value as any)}
            >
              <option value="none">Does not repeat</option>
              <option value="daily">Every day</option>
              <option value="weekly">Every week</option>
              <option value="monthly">Every month</option>
            </select>
          </div>

          <div className="form-group exercise-selection">
            <label>Select Exercises</label>
            {allExercises.length === 0 ? (
              <p className="no-exercises-text">
                You haven't added any exercises to your library yet. Head over to the Library tab to create some!
              </p>
            ) : (
              <div className="exercise-list-selection">
                {allExercises.map(ex => {
                  const isSelected = selectedExercises.some(s => s.id === ex.id);
                  return (
                    <div 
                      key={ex.id} 
                      className={`selectable-exercise ${isSelected ? 'selected' : ''}`}
                      onClick={() => toggleExercise(ex)}
                    >
                      <div className="exercise-info-small">
                        <strong>{ex.name}</strong>
                        <span className="category-tag-small">{ex.category}</span>
                      </div>
                      <div className={`checkbox ${isSelected ? 'checked' : ''}`}>
                        {isSelected && <Check size={16} />}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <button 
            type="submit" 
            className="btn-primary submit-btn" 
            disabled={!planName.trim() || selectedExercises.length === 0}
          >
            Save Plan
          </button>
        </form>
      </div>
    </div>
  );
};
