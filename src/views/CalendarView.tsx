import React, { useState } from 'react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isToday, parseISO, getDay, getDate, startOfToday } from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '../store/useStore';
import './CalendarView.css';

export const CalendarView: React.FC = () => {
  const [currentMonth, setCurrentMonth] = useState(startOfMonth(new Date()));
  const workoutLogs = useStore(state => state.workoutLogs);
  const setSelectedDateStr = useStore(state => state.setSelectedDateStr);
  const setCurrentTab = useStore(state => state.setCurrentTab);

  const handlePrevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const handleNextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  // Determine the start and end of the grid (always start on Sunday, end on Saturday)
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate
  });

  const getDayStatus = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    
    // Find all logs for this specific date string
    const logsForDay = workoutLogs.filter(log => {
      const logDateStr = log.date.length === 10 ? log.date : format(new Date(log.date), 'yyyy-MM-dd');
      return logDateStr === dateStr;
    });

    // We only care about the latest log for each plan, as older duplicates (from legacy date formats) might exist
    const latestLogsMap = new Map();
    logsForDay.forEach(log => {
      if (log.planId) {
        latestLogsMap.set(log.planId, log); // Overwrites earlier logs with the same planId
      } else {
        latestLogsMap.set(log.id, log); // Ad-hoc logs use their own ID
      }
    });
    const latestLogs = Array.from(latestLogsMap.values());

    // If there is ANY completed or ad-hoc activity in the latest logs, it's green.
    const hasCompleted = latestLogs.some(log => log.type !== 'skipped');
    if (hasCompleted) return 'completed';
    
    // If they explicitly logged a skip
    const hasExplicitSkip = latestLogs.some(log => log.type === 'skipped');
    if (hasExplicitSkip) return 'skipped';
    
    // Implicit skip check: If date is in the past, and had planned workouts, but no logs
    const today = startOfToday();
    if (date < today) {
      const workoutPlans = useStore.getState().workoutPlans;
      const hadPlans = workoutPlans.some(plan => {
        if (dateStr < plan.startDate) return false;
        if (plan.repeat === 'none') return dateStr === plan.startDate;
        if (plan.repeat === 'daily') return true;
        
        const planDate = parseISO(plan.startDate);
        if (plan.repeat === 'weekly') return getDay(date) === getDay(planDate);
        if (plan.repeat === 'monthly') return getDate(date) === getDate(planDate);
        return false;
      });
      
      if (hadPlans) return 'skipped';
    }

    return 'none';
  };

  const onDateClick = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    setSelectedDateStr(dateStr);
    setCurrentTab('schedule');
  };

  return (
    <div className="calendar-view">
      <header className="calendar-header">
        <button onClick={handlePrevMonth} className="icon-btn"><ChevronLeft size={24} /></button>
        <div className="date-display">
          <h2>{format(currentMonth, 'MMMM')}</h2>
          <p>{format(currentMonth, 'yyyy')}</p>
        </div>
        <button onClick={handleNextMonth} className="icon-btn"><ChevronRight size={24} /></button>
      </header>

      <div className="calendar-grid-container card">
        <div className="calendar-grid">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="calendar-weekday">
              {day}
            </div>
          ))}
          
          {calendarDays.map(day => {
            const status = getDayStatus(day);
            const isCurrentMonth = isSameMonth(day, monthStart);
            const today = isToday(day);
            
            return (
              <div 
                key={day.toISOString()} 
                className={`calendar-cell ${!isCurrentMonth ? 'other-month' : ''} ${today ? 'today' : ''} ${status}`}
                onClick={() => onDateClick(day)}
              >
                <span className="day-number">{format(day, 'd')}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
