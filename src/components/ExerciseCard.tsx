import React, { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import type { Exercise } from '../types';
import { getImage } from '../utils/db';
import { useStore } from '../store/useStore';

interface ExerciseCardProps {
  exercise: Exercise;
}

export const ExerciseCard: React.FC<ExerciseCardProps> = ({ exercise }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const deleteExercise = useStore(state => state.deleteExercise);

  useEffect(() => {
    if (exercise.imageId) {
      getImage(exercise.imageId).then(url => {
        if (url) setImageUrl(url);
      });
    }
  }, [exercise.imageId]);

  return (
    <>
      <div 
        className="exercise-card card" 
        style={{ padding: imageUrl ? '0' : '16px', overflow: 'hidden', cursor: 'pointer' }}
        onClick={() => setIsModalOpen(true)}
      >
      {imageUrl && (
        <div style={{ height: '120px', width: '100%', backgroundColor: 'var(--bg-elevated)' }}>
          <img src={imageUrl} alt={exercise.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      )}
      <div className="exercise-info" style={{ padding: imageUrl ? '16px' : '0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 style={{ marginBottom: '4px' }}>{exercise.name}</h3>
          <span className="category-tag">{exercise.category}</span>
        </div>
        <button 
          className="icon-btn" 
          style={{ padding: '8px', backgroundColor: 'transparent' }}
          onClick={(e) => {
            e.stopPropagation();
            if (window.confirm(`Are you sure you want to delete ${exercise.name}?`)) {
              deleteExercise(exercise.id);
            }
          }}
          title="Delete Exercise"
        >
          <Trash2 size={20} color="var(--accent-danger)" />
        </button>
      </div>
    </div>

    {isModalOpen && (
      <div className="modal-overlay" style={{ zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }} onClick={() => setIsModalOpen(false)}>
        <div className="card" style={{ width: '100%', maxWidth: '400px', padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }} onClick={e => e.stopPropagation()}>
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', borderBottom: '1px solid var(--border-color)' }}>
            <h2 style={{ margin: 0, fontSize: '20px' }}>{exercise.name}</h2>
            <button onClick={() => setIsModalOpen(false)} className="icon-btn"><X size={24} /></button>
          </header>
          
          {imageUrl ? (
            <div style={{ width: '100%', maxHeight: '60vh', backgroundColor: '#000', display: 'flex', justifyContent: 'center' }}>
              <img src={imageUrl} alt={exercise.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
            </div>
          ) : (
            <div style={{ padding: '48px 16px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No image provided for this exercise.
            </div>
          )}
          
          <div style={{ padding: '16px' }}>
            <span className="category-tag">{exercise.category}</span>
          </div>
        </div>
      </div>
    )}
    </>
  );
};
