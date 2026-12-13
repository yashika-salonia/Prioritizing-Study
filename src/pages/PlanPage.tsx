import { Check, Minus, Plus } from 'lucide-react';
import type { KnapsackResult, TopicStats } from '../dsa';
import type { PageId } from '../components/Navbar';
import { computeStudyProgress } from '../utils/progress';

interface PlanPageProps {
  rankedTopics: TopicStats[];
  topicHours: Record<string, number>;
  hoursLeft: number;
  knapsackResult: KnapsackResult;
  completedTopics: string[];
  onToggleCompletedTopic: (topicName: string) => void;
  onUpdateTopicHours: (normalizedTopic: string, hours: number) => void;
  onUpdateHoursLeft: (hours: number) => void;
  onLoadSampleData: () => void;
  onNavigate: (page: PageId) => void;
}

export function PlanPage({
  rankedTopics,
  topicHours,
  hoursLeft,
  knapsackResult,
  completedTopics,
  onToggleCompletedTopic,
  onUpdateTopicHours,
  onUpdateHoursLeft,
  onLoadSampleData,
  onNavigate,
}: PlanPageProps) {
  if (rankedTopics.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Study plan
        </h1>
        <section className="rounded-xl bg-white border border-slate-200 p-8 sm:p-12 text-center">
          <h2 className="text-lg font-semibold text-slate-900">
            Add syllabus topics to generate a plan
          </h2>
          <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
            Add your syllabus topics and marks, or load sample data, then set study hours per topic and let 0/1 Knapsack pick the best combination for your hours left.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('add-topics')}
              className="px-4 py-2 text-sm font-semibold rounded-lg bg-blue-700 text-white hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              Add topics &amp; marks
            </button>
            <button
              type="button"
              onClick={onLoadSampleData}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
            >
              Try sample data
            </button>
          </div>
        </section>
      </div>
    );
  }

  const selectedSet = new Set(
    knapsackResult.selectedTopics.map((t) => t.topic.toLowerCase())
  );

  const completedSet = new Set(completedTopics);
  const progress = computeStudyProgress(
    knapsackResult.selectedTopics,
    completedTopics
  );

  const totalPossibleAverageMarks =
    Math.round(
      rankedTopics.reduce((acc, t) => acc + t.averageMarksPerPaper, 0) * 100
    ) / 100;

  const maxAverageMarks = Math.max(
    ...rankedTopics.map((t) => t.averageMarksPerPaper),
    1
  );

  return (
    <div className="space-y-8">
      {/* Header & Hours Left Control */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Study plan
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Enter whole-number study hours for each topic and your total hours left.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl bg-white border border-slate-200 px-4 py-3 shrink-0">
          <label
            htmlFor="hours-left-input"
            className="text-sm font-medium text-slate-700 whitespace-nowrap"
          >
            Hours left
          </label>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Decrease hours left"
              onClick={() => onUpdateHoursLeft(Math.max(0, hoursLeft - 1))}
              className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <input
              id="hours-left-input"
              type="number"
              min={0}
              max={100}
              step={1}
              value={hoursLeft}
              onChange={(e) => {
                const raw = Math.floor(Number(e.target.value));
                onUpdateHoursLeft(
                  Number.isFinite(raw) ? Math.max(0, Math.min(100, raw)) : 0
                );
              }}
              className="w-16 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-center text-sm font-mono font-semibold tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            <button
              type="button"
              aria-label="Increase hours left"
              onClick={() => onUpdateHoursLeft(Math.min(100, hoursLeft + 1))}
              className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Key Metrics Strip */}
      <section
        aria-label="Plan summary"
        className="grid grid-cols-1 sm:grid-cols-3 rounded-xl bg-white border border-slate-200 divide-y sm:divide-y-0 sm:divide-x divide-slate-200"
      >
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Expected marks covered</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {knapsackResult.totalExpectedMarks.toFixed(1)}{' '}
            <span className="text-sm font-normal text-slate-500">
              / {totalPossibleAverageMarks.toFixed(1)} avg marks
            </span>
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Study time scheduled</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {knapsackResult.totalHoursUsed}{' '}
            <span className="text-sm font-normal text-slate-500">
              / {knapsackResult.hoursAvailable} hrs
            </span>
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500">Topics completed</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {progress.completedCount}{' '}
            <span className="text-sm font-normal text-slate-500">
              / {progress.totalCount} to study
            </span>
          </p>
          {progress.totalCount > 0 && (
            <p className="mt-1 text-xs font-mono tabular-nums text-slate-500">
              {progress.completedMarks.toFixed(1)} of {progress.totalMarks.toFixed(1)} marks studied
            </p>
          )}
        </div>
      </section>

      {/* Study vs Skip for Now Lists */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl bg-white border border-slate-200 p-6">
          <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-emerald-800">Study</h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {progress.completedCount}/{knapsackResult.selectedTopics.length} done · {knapsackResult.totalHoursUsed}h
            </span>
          </div>

          {knapsackResult.selectedTopics.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No topics fit within {hoursLeft} hours. Increase hours left or lower topic hours below.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-slate-100">
              {knapsackResult.selectedTopics.map((item) => {
                const isDone = completedSet.has(item.topic.toLowerCase());
                return (
                  <li key={item.topic}>
                    <label className="py-3 flex items-center justify-between gap-4 text-sm cursor-pointer hover:bg-slate-50/70 -mx-2 px-2 rounded-md transition-colors">
                      <span className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={isDone}
                          onChange={() => onToggleCompletedTopic(item.topic)}
                          className="w-4 h-4 rounded border-slate-300 text-emerald-700 accent-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 cursor-pointer shrink-0"
                        />
                        <span
                          className={`font-medium truncate transition-colors ${
                            isDone
                              ? 'line-through text-slate-400'
                              : 'text-slate-900'
                          }`}
                        >
                          {item.topic}
                        </span>
                      </span>
                      <span className="font-mono text-xs tabular-nums whitespace-nowrap shrink-0 flex items-center gap-2">
                        {isDone && (
                          <span className="font-sans font-medium text-emerald-700">
                            Done
                          </span>
                        )}
                        <span className={isDone ? 'text-slate-400' : 'text-slate-600'}>
                          {item.hours}h · {item.averageMarks.toFixed(1)} marks
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="rounded-xl bg-white border border-slate-200 p-6">
          <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-700">Skip for now</h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {knapsackResult.skippedTopics.length} topic{knapsackResult.skippedTopics.length === 1 ? '' : 's'}
            </span>
          </div>

          {knapsackResult.skippedTopics.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              All topics fit inside your available study hours.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-slate-100">
              {knapsackResult.skippedTopics.map((item) => (
                <li
                  key={item.topic}
                  className="py-3 flex items-center justify-between gap-4 text-sm"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Minus className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                    <span className="text-slate-700 truncate">{item.topic}</span>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-slate-500 whitespace-nowrap shrink-0">
                    {item.hours}h · {item.averageMarks.toFixed(1)} marks
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Simple Bar Chart: Ranked Topics by Average Marks / Paper */}
      <section
        aria-labelledby="chart-heading"
        className="rounded-xl bg-white border border-slate-200 p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 id="chart-heading" className="text-base font-semibold text-slate-900">
              Average marks per paper by topic
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Ranked using custom Merge Sort across {rankedTopics[0].totalPapers} paper{rankedTopics[0].totalPapers === 1 ? '' : 's'}
            </p>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-blue-700 inline-block" aria-hidden="true" />
              Study
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-slate-300 inline-block" aria-hidden="true" />
              Skip for now
            </span>
          </div>
        </div>

        <div className="mt-6 space-y-3.5" role="img" aria-label="Bar chart of average marks per paper by topic">
          {rankedTopics.map((topic) => {
            const isSelected = selectedSet.has(topic.topic.toLowerCase());
            const widthPercent = Math.max(
              2,
              Math.round((topic.averageMarksPerPaper / maxAverageMarks) * 100)
            );

            return (
              <div key={topic.topic} className="grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-4 items-center">
                <div className="sm:col-span-4 flex items-center justify-between sm:justify-start gap-2 min-w-0">
                  <span className="text-sm font-medium text-slate-800 truncate">
                    {topic.topic}
                  </span>
                  <span className="sm:hidden text-xs font-mono tabular-nums text-slate-600">
                    {topic.averageMarksPerPaper.toFixed(1)} marks
                  </span>
                </div>
                <div className="sm:col-span-6 h-5 bg-slate-100 rounded-sm overflow-hidden">
                  <div
                    className={`h-full rounded-sm transition-all duration-200 ${
                      isSelected ? 'bg-blue-700' : 'bg-slate-300'
                    }`}
                    style={{ width: `${widthPercent}%` }}
                  />
                </div>
                <div className="hidden sm:block sm:col-span-2 text-right text-xs font-mono tabular-nums text-slate-700">
                  {topic.averageMarksPerPaper.toFixed(1)} marks
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Editable Topic Hours Table */}
      <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Topic weights &amp; study hours
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Adjust whole-number hours needed for each topic; the plan updates immediately.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('how-it-works')}
            className="text-xs font-medium text-blue-700 hover:text-blue-900 underline underline-offset-4 cursor-pointer self-start sm:self-auto"
          >
            Inspect live DP table
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600 bg-slate-50/70">
                <th className="py-3 pl-6 pr-3 w-16">Rank</th>
                <th className="py-3 px-3">Topic</th>
                <th className="py-3 px-3 text-right">Entries</th>
                <th className="py-3 px-3 text-right">Avg Marks / Paper</th>
                <th className="py-3 px-3 text-right w-36">Hours Needed</th>
                <th className="py-3 pl-3 pr-6 text-right w-32">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {rankedTopics.map((topic, index) => {
                const key = topic.topic.toLowerCase();
                const hours = topicHours[key] ?? 2;
                const isSelected = selectedSet.has(key);

                return (
                  <tr key={topic.topic} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 pl-6 pr-3 font-mono tabular-nums text-slate-500">
                      {index + 1}
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-900">
                      {topic.topic}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-600">
                      {topic.entryCount}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900">
                      {topic.averageMarksPerPaper.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <input
                        type="number"
                        min={1}
                        max={50}
                        step={1}
                        aria-label={`Study hours for ${topic.topic}`}
                        value={hours}
                        onChange={(e) => {
                          const parsed = Math.floor(Number(e.target.value));
                          if (Number.isFinite(parsed) && parsed >= 1) {
                            onUpdateTopicHours(key, Math.min(50, parsed));
                          }
                        }}
                        className="w-20 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-right text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                      />
                    </td>
                    <td className="py-3 pl-3 pr-6 text-right">
                      {isSelected ? (
                        <span className="inline-flex items-center justify-end gap-1 font-medium text-emerald-700 whitespace-nowrap">
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          Study
                        </span>
                      ) : (
                        <span className="inline-flex items-center justify-end gap-1 text-slate-500 whitespace-nowrap">
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          Skip for now
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <p className="text-xs text-slate-500">
        Reminder: Expected marks are calculated from the topic marks you entered and do not guarantee future exam questions.
      </p>
    </div>
  );
}
