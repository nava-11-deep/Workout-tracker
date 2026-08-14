import React, { useState } from 'react';
import { Plus, ChevronDown, ChevronUp, FolderPlus } from 'lucide-react';
import { useStore } from '../store/useStore';
import { AddExerciseModal } from '../components/AddExerciseModal';
import { AddCategoryModal } from '../components/AddCategoryModal';
import { ExerciseCard } from '../components/ExerciseCard';
import './LibraryView.css';

export const LibraryView: React.FC = () => {
  const exercises = useStore(state => state.exercises);
  const categories = useStore(state => state.categories);
  const [isExerciseModalOpen, setIsExerciseModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  const toggleCategory = (category: string) => {
    setExpandedCategories(prev => ({
      ...prev,
      [category]: !prev[category]
    }));
  };

  return (
    <div className="library-view">
      <header className="library-header">
        <h1>Exercise Library</h1>
        <button className="icon-btn" onClick={() => setIsExerciseModalOpen(true)}>
          <Plus size={24} />
        </button>
      </header>

      <div className="categories-list">
        {categories.map(cat => {
          const catExercises = exercises.filter(ex => ex.category === cat.name);
          const isExpanded = expandedCategories[cat.name];
          
          return (
            <div key={cat.name} className="category-section card">
              <button 
                className="category-header" 
                onClick={() => toggleCategory(cat.name)}
              >
                <div className="category-title">
                  <span className="category-emoji">{cat.emoji}</span>
                  <h3>{cat.name}</h3>
                  <span className="category-count">({catExercises.length})</span>
                </div>
                {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
              
              {isExpanded && (
                <div className="category-content">
                  {catExercises.length > 0 ? (
                    <div className="exercise-grid">
                      {catExercises.map(ex => (
                        <ExerciseCard key={ex.id} exercise={ex} />
                      ))}
                    </div>
                  ) : (
                    <p className="empty-category-text">No exercises in this category.</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: '24px', textAlign: 'center' }}>
        <button 
          className="btn-secondary" 
          onClick={() => setIsCategoryModalOpen(true)}
          style={{ width: 'auto', padding: '10px 20px', display: 'inline-flex', gap: '8px', margin: '0 auto' }}
        >
          <FolderPlus size={18} />
          <span>New Category</span>
        </button>
      </div>

      {isExerciseModalOpen && <AddExerciseModal onClose={() => setIsExerciseModalOpen(false)} />}
      {isCategoryModalOpen && <AddCategoryModal onClose={() => setIsCategoryModalOpen(false)} />}
    </div>
  );
};
