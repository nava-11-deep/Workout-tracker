import { BottomNav } from './components/BottomNav';
import { ScheduleView } from './views/ScheduleView';
import { LibraryView } from './views/LibraryView';
import { CalendarView } from './views/CalendarView';
import { useStore } from './store/useStore';

function App() {
  const currentTab = useStore(state => state.currentTab);

  return (
    <div className="app-container">
      <main className="main-content">
        {currentTab === 'schedule' && <ScheduleView />}
        {currentTab === 'library' && <LibraryView />}
        {currentTab === 'calendar' && <CalendarView />}
      </main>
      <BottomNav />
    </div>
  );
}

export default App;
