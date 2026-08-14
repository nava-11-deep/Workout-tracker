import React, { useState } from 'react';
import { X } from 'lucide-react';
import { format } from 'date-fns';
import { useStore } from '../store/useStore';
import './AdHocLoggerModal.css';

interface AdHocLoggerModalProps {
  date: Date;
  onClose: () => void;
}

export const AdHocLoggerModal: React.FC<AdHocLoggerModalProps> = ({ date, onClose }) => {
  const [activityName, setActivityName] = useState('');
  const [duration, setDuration] = useState('');
  const [notes, setNotes] = useState('');
  
  const logWorkout = useStore(state => state.logWorkout);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityName.trim()) return;

    logWorkout({
      id: `log_${Date.now()}`,
      date: format(date, 'yyyy-MM-dd'),
      type: 'ad-hoc',
      activityName: activityName.trim(),
      duration: duration ? parseInt(duration, 10) : undefined,
      notes: notes.trim()
    });
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="bottom-sheet">
        <header className="sheet-header">
          <h2>Log Alternative Activity</h2>
          <button onClick={onClose} className="icon-btn"><X size={24} /></button>
        </header>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Activity Name</label>
            <input 
              type="text" 
              className="input-field" 
              value={activityName}
              onChange={(e) => setActivityName(e.target.value)}
              placeholder="e.g., Swimming, 5k Run, Basketball"
              required
            />
          </div>

          <div className="form-group">
            <label>Duration (minutes)</label>
            <input 
              type="number" 
              className="input-field" 
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="e.g., 45"
            />
          </div>

          <div className="form-group">
            <label>Notes (Optional)</label>
            <textarea 
              className="input-field" 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="How did it feel?"
              rows={3}
            />
          </div>

          <button type="submit" className="btn-primary submit-btn" disabled={!activityName.trim()}>
            Save Activity
          </button>
        </form>
      </div>
    </div>
  );
};
