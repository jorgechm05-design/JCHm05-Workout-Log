import { useState } from 'react';
import './App.css';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { TodayTab } from './components/TodayTab';
import { PlanTab } from './components/PlanTab';
import { ProgressTab } from './components/ProgressTab';
import { useWorkoutLog } from './hooks/useWorkoutLog';

function App() {
  const log = useWorkoutLog();
  const [activeTab, setActiveTab] = useState('today');

  return (
    <div className="app-shell">
      <Header header7={log.header7} />
      <main className="app-body">
        {activeTab === 'today' && <TodayTab log={log} />}
        {activeTab === 'plan' && <PlanTab log={log} />}
        {activeTab === 'progress' && <ProgressTab log={log} />}
      </main>
      <BottomNav activeTab={activeTab} onChange={setActiveTab} />
    </div>
  );
}

export default App;
