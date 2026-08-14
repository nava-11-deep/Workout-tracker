import React, { useState } from 'react';
import { format, addDays, subDays, startOfToday, parseISO, getDay, getDate } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus, CalendarPlus, Trash2, Flame } from 'lucide-react';
import { useStore } from '../store/useStore';
import { AdHocLoggerModal } from '../components/AdHocLoggerModal';
import { PlanWorkoutModal } from '../components/PlanWorkoutModal';
import './ScheduleView.css';

export const ScheduleView: React.FC = () => {
  const selectedDateStr = useStore(state => state.selectedDateStr);
  const setSelectedDateStr = useStore(state => state.setSelectedDateStr);
  const selectedDate = parseISO(selectedDateStr); // parses midnight local time for calculations
  
  const [isAdHocModalOpen, setIsAdHocModalOpen] = useState(false);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const dateString = selectedDateStr;
  const workoutPlans = useStore(state => state.workoutPlans);
  const deleteWorkoutPlan = useStore(state => state.deleteWorkoutPlan);
  const workoutLogs = useStore(state => state.workoutLogs);
  const logWorkout = useStore(state => state.logWorkout);
  const deleteWorkoutLog = useStore(state => state.deleteWorkoutLog);
  
  const plansForDay = workoutPlans.filter(plan => {
    // If selected date is strictly before the start date, it doesn't apply yet
    if (dateString < plan.startDate) return false;
    
    if (plan.repeat === 'none') {
      return dateString === plan.startDate;
    }
    if (plan.repeat === 'daily') {
      return true;
    }
    
    const planDate = parseISO(plan.startDate);
    if (plan.repeat === 'weekly') {
      return getDay(selectedDate) === getDay(planDate);
    }
    if (plan.repeat === 'monthly') {
      return getDate(selectedDate) === getDate(planDate);
    }
    return false;
  });
  
  const logsForDay = workoutLogs.filter(log => {
    const logDateStr = log.date.length === 10 ? log.date : format(new Date(log.date), 'yyyy-MM-dd');
    return logDateStr === dateString;
  });
  
  const calculateStreak = () => {
    let streak = 0;
    const todayStr = format(startOfToday(), 'yyyy-MM-dd');
    let currentDate = startOfToday();
    
    const hasActivityOnDate = (dateStr: string) => {
      return workoutLogs.some(log => {
        const logDateStr = log.date.length === 10 ? log.date : format(new Date(log.date), 'yyyy-MM-dd');
        return logDateStr === dateStr && log.type !== 'skipped';
      });
    };
    
    const todayHasActivity = hasActivityOnDate(todayStr);
    
    if (!todayHasActivity) {
      const yesterdayStr = format(subDays(currentDate, 1), 'yyyy-MM-dd');
      const yesterdayHasActivity = hasActivityOnDate(yesterdayStr);
      if (!yesterdayHasActivity) {
        return 0;
      }
      currentDate = subDays(currentDate, 1);
    }

    while (true) {
      const dateStr = format(currentDate, 'yyyy-MM-dd');
      if (hasActivityOnDate(dateStr)) {
        streak++;
        currentDate = subDays(currentDate, 1);
      } else {
        break;
      }
    }
    return streak;
  };
  
  const currentStreak = calculateStreak();

  const handlePrevDay = () => setSelectedDateStr(format(subDays(selectedDate, 1), 'yyyy-MM-dd'));
  const handleNextDay = () => setSelectedDateStr(format(addDays(selectedDate, 1), 'yyyy-MM-dd'));

  return (
    <div className="schedule-view">
      <header className="calendar-header">
        <button onClick={handlePrevDay} className="icon-btn"><ChevronLeft size={24} /></button>
        <div className="date-display">
          <h2>{format(selectedDate, 'EEEE')}</h2>
          <p>{format(selectedDate, 'MMM d, yyyy')}</p>
        </div>
        <button onClick={handleNextDay} className="icon-btn"><ChevronRight size={24} /></button>
      </header>

      {plansForDay.length > 0 ? (
        plansForDay.map(plan => {
          // Find the most recent log for this plan on this date
          const completionLog = [...logsForDay].reverse().find(log => log.planId === plan.id);
          const isCompleted = completionLog?.type === 'planned';
          const isSkipped = completionLog?.type === 'skipped';
          
          return (
            <div key={plan.id} className="daily-plan card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>{plan.name}</h3>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {plan.repeat !== 'none' ? `Repeats ${plan.repeat}` : 'One-time'}
                </span>
              </div>
              
              {plan.exercises.length > 0 && (
                <ul className="exercise-list">
                  {plan.exercises.map(ex => (
                    <li key={ex.id} className="exercise-item">
                      <span className="dot" style={{ backgroundColor: isCompleted ? 'var(--text-secondary)' : 'var(--accent-primary)' }}></span>
                      <span style={{ textDecoration: isCompleted ? 'line-through' : 'none', color: isCompleted ? 'var(--text-secondary)' : 'var(--text-primary)' }}>
                        {ex.name} ({ex.category})
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="action-buttons">
                {plan.exercises.length > 0 && (
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                    <button 
                      className={`btn-action ${isCompleted ? 'completed' : 'grey'}`}
                      style={{ flex: 1, opacity: isSkipped ? 0.5 : 1, cursor: isCompleted ? 'default' : 'pointer' }}
                      onClick={() => {
                        if (!isCompleted) {
                          logWorkout({
                            id: completionLog?.id || `log_${Date.now()}`,
                            date: dateString,
                            type: 'planned',
                            activityName: plan.name,
                            planId: plan.id,
                          });
                        }
                      }}
                    >
                      Completed
                    </button>
                    <button 
                      className={`btn-action ${isSkipped ? 'skipped' : 'grey'}`}
                      style={{ flex: 1, opacity: isCompleted ? 0.5 : 1, cursor: isSkipped ? 'default' : 'pointer' }}
                      onClick={() => {
                        if (!isSkipped) {
                          logWorkout({
                            id: completionLog?.id || `log_${Date.now()}`,
                            date: dateString,
                            type: 'skipped',
                            activityName: plan.name,
                            planId: plan.id,
                          });
                        }
                      }}
                    >
                      Skipped
                    </button>
                    <button 
                      className="btn-secondary" 
                      style={{ flex: 0, padding: '14px', width: 'auto' }} 
                      onClick={() => {
                        if (window.confirm('Delete this plan completely?')) {
                          deleteWorkoutPlan(plan.id);
                        }
                      }}
                      title="Delete Plan"
                    >
                      <Trash2 size={18} color="var(--accent-danger)" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })
      ) : (
        <div style={{ textAlign: 'center', padding: '24px 0' }}>
          <p style={{ marginBottom: '16px' }}>No planned exercises for this day.</p>
          <button className="btn-primary" onClick={() => setIsPlanModalOpen(true)}>
            <CalendarPlus size={18} />
            Plan Workout
          </button>
        </div>
      )}

      {logsForDay.filter(log => log.type === 'ad-hoc').length > 0 && (
        <div className="daily-plan card" style={{ marginTop: '16px' }}>
          <h3>Alternative Activities</h3>
          <ul className="exercise-list">
            {logsForDay.filter(log => log.type === 'ad-hoc').map(log => (
              <li key={log.id} className="exercise-item" style={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '4px', width: '100%', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span className="dot" style={{ backgroundColor: 'var(--accent-primary)' }}></span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{log.activityName}</span>
                  </div>
                  <button 
                    className="icon-btn" 
                    style={{ backgroundColor: 'transparent', padding: '4px' }}
                    onClick={() => {
                      if (window.confirm('Delete this alternative activity?')) {
                        deleteWorkoutLog(log.id);
                      }
                    }}
                    title="Delete Activity"
                  >
                    <Trash2 size={16} color="var(--accent-danger)" />
                  </button>
                </div>
                {log.duration && <span style={{ fontSize: '14px', color: 'var(--text-secondary)', marginLeft: '20px' }}>Duration: {log.duration} mins</span>}
                {log.notes && <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginLeft: '20px', marginTop: '4px' }}>{log.notes}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div style={{ marginTop: '16px' }}>
        <button className="btn-secondary" onClick={() => setIsAdHocModalOpen(true)}>
          <Plus size={18} />
          Log Alternative Activity
        </button>
      </div>

      <div className="streak-tab card" style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '12px', justifyContent: 'center' }}>
        <Flame size={24} color={currentStreak > 0 ? '#FFA000' : 'var(--text-secondary)'} />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontWeight: 600, fontSize: '16px' }}>{currentStreak} Day Streak</span>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            {currentStreak > 0 ? "You're on fire! Keep it up." : "Work out today to start a streak!"}
          </span>
        </div>
      </div>

      {isAdHocModalOpen && (
        <AdHocLoggerModal 
          date={selectedDate} 
          onClose={() => setIsAdHocModalOpen(false)} 
        />
      )}

      {isPlanModalOpen && (
        <PlanWorkoutModal 
          dateString={dateString} 
          onClose={() => setIsPlanModalOpen(false)} 
        />
      )}
    </div>
  );
};
