import React, { useState, useRef } from 'react';
import { X, Upload } from 'lucide-react';
import { useStore } from '../store/useStore';
import { saveImage } from '../utils/db';
import './AddExerciseModal.css';

interface AddExerciseModalProps {
  onClose: () => void;
}

export const AddExerciseModal: React.FC<AddExerciseModalProps> = ({ onClose }) => {
  const categories = useStore(state => state.categories);
  const [name, setName] = useState('');
  const [category, setCategory] = useState(categories[0]?.name || 'Chest');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addExercise = useStore(state => state.addExercise);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSaving(true);
    try {
      let imageId;
      if (imageFile) {
        imageId = await saveImage(imageFile);
      }

      addExercise({
        id: `ex_${Date.now()}`,
        name: name.trim(),
        category,
        imageId
      });
      onClose();
    } catch (error) {
      console.error('Failed to save exercise', error);
      setIsSaving(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="bottom-sheet">
        <header className="sheet-header">
          <h2>Create Exercise</h2>
          <button onClick={onClose} className="icon-btn"><X size={24} /></button>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Exercise Name</label>
            <input 
              type="text" 
              className="input-field" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Bench Press"
              required
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <select 
              className="input-field select-field"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map(cat => (
                <option key={cat.id} value={cat.name}>{cat.emoji} {cat.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Reference Image (Optional)</label>
            <div 
              className="image-upload-area" 
              onClick={() => fileInputRef.current?.click()}
            >
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="image-preview" />
              ) : (
                <div className="upload-placeholder">
                  <Upload size={24} />
                  <span>Tap to upload image</span>
                </div>
              )}
            </div>
            <input 
              type="file" 
              accept="image/*" 
              ref={fileInputRef}
              onChange={handleImageChange}
              style={{ display: 'none' }}
            />
          </div>

          <button type="submit" className="btn-primary submit-btn" disabled={isSaving || !name.trim()}>
            {isSaving ? 'Saving...' : 'Save Exercise'}
          </button>
        </form>
      </div>
    </div>
  );
};
