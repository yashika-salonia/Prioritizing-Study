import { useEffect, useMemo, useState } from 'react';
import {
  groupEntriesByTopic,
  rankTopicsByAverageMarks,
  solveKnapsackStudyPlan,
  type TopicEntry,
} from './dsa';
import {
  SAMPLE_ENTRIES,
  SAMPLE_HOURS_LEFT,
  SAMPLE_TOPIC_HOURS,
} from './data/sampleData';
import {
  clearPlannerState,
  DEFAULT_PLANNER_STATE,
  loadPlannerState,
  savePlannerState,
  type StoredPlannerState,
} from './utils/storage';
import { toggleCompletedTopic } from './utils/progress';
import { Navbar, type PageId } from './components/Navbar';
import { ResetModal } from './components/ResetModal';
import { HomePage } from './pages/HomePage';
import { AddTopicsPage } from './pages/AddTopicsPage';
import { ReviewPage } from './pages/ReviewPage';
import { PlanPage } from './pages/PlanPage';
import { HowItWorksPage } from './pages/HowItWorksPage';

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [state, setState] = useState<StoredPlannerState>(() => loadPlannerState());
  const [resetModalOpen, setResetModalOpen] = useState(false);

  // Persist entries, topic hours, and hours left in localStorage whenever state changes.
  useEffect(() => {
    savePlannerState(state);
  }, [state]);

  // DSA Step 1 & 2: Hash Map grouping + Merge Sort ranking by average marks per paper.
  const rankedTopics = useMemo(() => {
    const grouped = groupEntriesByTopic(state.entries);
    return rankTopicsByAverageMarks(grouped);
  }, [state.entries]);

  // DSA Step 3: 0/1 Knapsack DP for the current ranked topics and remaining hours.
  const knapsackResult = useMemo(() => {
    const inputs = rankedTopics.map((t) => ({
      topic: t.topic,
      hours: state.topicHours[t.topic.toLowerCase()] ?? 2,
      averageMarks: t.averageMarksPerPaper,
    }));
    return solveKnapsackStudyPlan(inputs, state.hoursLeft);
  }, [rankedTopics, state.topicHours, state.hoursLeft]);

  const handleLoadSampleData = () => {
    setState({
      entries: SAMPLE_ENTRIES.map((e) => ({ ...e })),
      topicHours: { ...SAMPLE_TOPIC_HOURS },
      hoursLeft: SAMPLE_HOURS_LEFT,
      completedTopics: [],
    });
    setActivePage('plan');
  };

  const handleAddEntry = (entry: TopicEntry) => {
    setState((prev) => ({
      ...prev,
      entries: [...prev.entries, entry],
    }));
  };

  const handleUpdateEntry = (id: string, patch: Partial<TopicEntry>) => {
    setState((prev) => ({
      ...prev,
      entries: prev.entries.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    }));
  };

  const handleAddEmptyRow = () => {
    const emptyRow: TopicEntry = {
      id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      topic: null,
      marks: null,
      year: null,
    };
    setState((prev) => ({
      ...prev,
      entries: [...prev.entries, emptyRow],
    }));
  };

  const handleDeleteEntry = (id: string) => {
    setState((prev) => ({
      ...prev,
      entries: prev.entries.filter((item) => item.id !== id),
    }));
  };

  const handleUpdateTopicHours = (normalizedTopic: string, hours: number) => {
    setState((prev) => ({
      ...prev,
      topicHours: {
        ...prev.topicHours,
        [normalizedTopic]: Math.max(1, Math.floor(hours)),
      },
    }));
  };

  const handleUpdateHoursLeft = (hours: number) => {
    setState((prev) => ({
      ...prev,
      hoursLeft: Math.max(0, Math.floor(hours)),
    }));
  };

  const handleToggleCompletedTopic = (topicName: string) => {
    setState((prev) => ({
      ...prev,
      completedTopics: toggleCompletedTopic(prev.completedTopics, topicName),
    }));
  };

  const handleConfirmReset = () => {
    clearPlannerState();
    setState(DEFAULT_PLANNER_STATE);
    setResetModalOpen(false);
    setActivePage('home');
  };

  const hasData = state.entries.length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar
        activePage={activePage}
        onNavigate={setActivePage}
        onRequestReset={() => setResetModalOpen(true)}
        hasData={hasData}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {activePage === 'home' && (
          <HomePage
            topicCount={rankedTopics.length}
            onLoadSampleData={handleLoadSampleData}
            onNavigate={setActivePage}
          />
        )}

        {activePage === 'add-topics' && (
          <AddTopicsPage
            rankedTopics={rankedTopics}
            totalEntries={state.entries.length}
            onAddEntry={handleAddEntry}
            onLoadSampleData={handleLoadSampleData}
            onNavigate={setActivePage}
          />
        )}

        {activePage === 'review' && (
          <ReviewPage
            entries={state.entries}
            rankedTopics={rankedTopics}
            onUpdateEntry={handleUpdateEntry}
            onAddEmptyRow={handleAddEmptyRow}
            onDeleteEntry={handleDeleteEntry}
            onLoadSampleData={handleLoadSampleData}
            onNavigate={setActivePage}
          />
        )}

        {activePage === 'plan' && (
          <PlanPage
            rankedTopics={rankedTopics}
            topicHours={state.topicHours}
            hoursLeft={state.hoursLeft}
            knapsackResult={knapsackResult}
            completedTopics={state.completedTopics}
            onToggleCompletedTopic={handleToggleCompletedTopic}
            onUpdateTopicHours={handleUpdateTopicHours}
            onUpdateHoursLeft={handleUpdateHoursLeft}
            onLoadSampleData={handleLoadSampleData}
            onNavigate={setActivePage}
          />
        )}

        {activePage === 'how-it-works' && (
          <HowItWorksPage
            entryCount={state.entries.length}
            rankedTopics={rankedTopics}
            knapsackResult={knapsackResult}
            onLoadSampleData={handleLoadSampleData}
            onNavigate={setActivePage}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-slate-500">
          <span>
            Prioritizing Study · Past papers do not guarantee future questions.
          </span>
          <span>
            Runs locally in your browser · Data saved in localStorage
          </span>
        </div>
      </footer>

      <ResetModal
        isOpen={resetModalOpen}
        onCancel={() => setResetModalOpen(false)}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}
