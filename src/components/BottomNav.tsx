import React from 'react';
import { CalendarDays, Dumbbell, Calendar } from 'lucide-react';
import { useStore } from '../store/useStore';
import './BottomNav.css';

export const BottomNav: React.FC = () => {
  const currentTab = useStore(state => state.currentTab);
  const setCurrentTab = useStore(state => state.setCurrentTab);

  return (
    <nav className="bottom-nav">
      <button 
        className={`nav-item ${currentTab === 'schedule' ? 'active' : ''}`}
        onClick={() => setCurrentTab('schedule')}
      >
        <CalendarDays size={24} />
        <span>Schedule</span>
      </button>
      <button 
        className={`nav-item ${currentTab === 'calendar' ? 'active' : ''}`}
        onClick={() => setCurrentTab('calendar')}
      >
        <Calendar size={24} />
        <span>Calendar</span>
      </button>
      <button 
        className={`nav-item ${currentTab === 'library' ? 'active' : ''}`}
        onClick={() => setCurrentTab('library')}
      >
        <Dumbbell size={24} />
        <span>Library</span>
      </button>
    </nav>
  );
};
