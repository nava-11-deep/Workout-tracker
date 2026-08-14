import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../store/useStore';
import './AddExerciseModal.css'; // Reusing the same bottom-sheet styles

interface AddCategoryModalProps {
  onClose: () => void;
}

export const AddCategoryModal: React.FC<AddCategoryModalProps> = ({ onClose }) => {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('📌');
  const addCategory = useStore(state => state.addCategory);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addCategory({
      id: `cat_${Date.now()}`,
      name: name.trim(),
      emoji: emoji.trim() || '📌'
    });
    
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="bottom-sheet">
        <header className="sheet-header">
          <h2>Create Category</h2>
          <button onClick={onClose} className="icon-btn"><X size={24} /></button>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Category Name</label>
            <input 
              type="text" 
              className="input-field" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Yoga"
              required
            />
          </div>

          <div className="form-group">
            <label>Emoji</label>
            <input 
              type="text" 
              className="input-field" 
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              placeholder="e.g., 🧘‍♀️"
              maxLength={4}
              required
            />
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
              Paste a single emoji to represent this category.
            </p>
          </div>

          <button type="submit" className="btn-primary submit-btn" disabled={!name.trim()}>
            Save Category
          </button>
        </form>
      </div>
    </div>
  );
};
