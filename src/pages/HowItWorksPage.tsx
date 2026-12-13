import { useState } from 'react';
import { ArrowRight, Check, Minus } from 'lucide-react';
import type { KnapsackResult, TopicStats } from '../dsa';
import type { PageId } from '../components/Navbar';

interface HowItWorksPageProps {
  entryCount: number;
  rankedTopics: TopicStats[];
  knapsackResult: KnapsackResult;
  onLoadSampleData: () => void;
  onNavigate: (page: PageId) => void;
}

type AlgorithmId = 'hash-map' | 'merge-sort' | 'knapsack';

interface AlgorithmInfo {
  id: AlgorithmId;
  step: string;
  shortTitle: string;
  name: string;
  file: string;
  role: string;
  why: string;
  steps: string[];
  time: string;
  space: string;
}

// Covers only the three algorithms actually implemented in src/dsa/.
const IMPLEMENTED_ALGORITHMS: AlgorithmInfo[] = [
  {
    id: 'hash-map',
    step: '01',
    shortTitle: 'Group',
    name: 'Hash Map (Separate Chaining)',
    file: 'src/dsa/hashMap.ts',
    role: 'Groups all topic entries and computes total & average marks per paper.',
    why: 'Avoids nested loops when combining repeated topic entries and counting distinct exam years.',
    steps: [
      'Normalize each topic name (trim and lowercase) so spelling case stays consistent.',
      'Compute a bucket index with a polynomial rolling hash (prime 31) and resolve collisions in bucket arrays.',
      'Double bucket capacity whenever load factor exceeds 0.75 to keep lookups O(1) on average.',
    ],
    time: 'O(E) average (O(1) per lookup/insert)',
    space: 'O(E + T)',
  },
  {
    id: 'merge-sort',
    step: '02',
    shortTitle: 'Rank',
    name: 'Merge Sort (Divide & Conquer)',
    file: 'src/dsa/mergeSort.ts',
    role: 'Ranks grouped topics from highest to lowest average marks per paper.',
    why: 'Guarantees O(T log T) speed in every case and keeps ties stable without mutating the original list.',
    steps: [
      'Split the topic array recursively into left and right halves until each half has 0 or 1 item.',
      'Merge two sorted halves by picking the higher average marks first (ties break by total marks, then name).',
      'Return a brand-new ranked array ready for the bar chart and study plan.',
    ],
    time: 'O(T log T) best, average & worst',
    space: 'O(T)',
  },
  {
    id: 'knapsack',
    step: '03',
    shortTitle: 'Optimize',
    name: '0/1 Knapsack (Dynamic Programming)',
    file: 'src/dsa/knapsack.ts',
    role: 'Selects the subset of topics that maximizes expected marks within hours left.',
    why: 'Greedy rules can leave hours unused and miss better combinations; 0/1 Knapsack guarantees the optimal set.',
    steps: [
      'Treat each topic’s study hours as weight, average marks as value, and hours left as capacity W.',
      'Fill dp[i][w] = max(dp[i-1][w], dp[i-1][w - hours_i] + marks_i) for every topic i and hour w.',
      'Backtrack from dp[T][W] to row 0 to split topics into Study and Skip for now.',
    ],
    time: 'O(T × W)',
    space: 'O(T × W)',
  },
];

export function HowItWorksPage({
  entryCount,
  rankedTopics,
  knapsackResult,
  onLoadSampleData,
  onNavigate,
}: HowItWorksPageProps) {
  const [activeId, setActiveId] = useState<AlgorithmId>('hash-map');

  const { items, hoursAvailable, dpTable, backtrackPath, selectedTopics } = knapsackResult;
  const maxColumnsToDisplay = Math.min(hoursAvailable, 24);
  const isTableTruncated = hoursAvailable > maxColumnsToDisplay;

  // Build quick lookup sets directly from the backtrackPath returned by src/dsa/knapsack.ts.
  const visitedCells = new Set<string>();
  const takenCells = new Set<string>();
  for (const cell of backtrackPath) {
    const key = `${cell.row}-${cell.col}`;
    visitedCells.add(key);
    if (cell.taken) {
      takenCells.add(key);
    }
  }

  const activeAlgo =
    IMPLEMENTED_ALGORITHMS.find((a) => a.id === activeId) ?? IMPLEMENTED_ALGORITHMS[0];

  const getStepMetric = (id: AlgorithmId): string => {
    if (rankedTopics.length === 0) {
      return 'No topics added yet';
    }
    if (id === 'hash-map') {
      return `${entryCount} entr${entryCount === 1 ? 'y' : 'ies'} → ${rankedTopics.length} topic${rankedTopics.length === 1 ? '' : 's'}`;
    }
    if (id === 'merge-sort') {
      return `Top: ${rankedTopics[0].topic} (${rankedTopics[0].averageMarksPerPaper.toFixed(1)})`;
    }
    return `${selectedTopics.length} selected · ${knapsackResult.totalExpectedMarks.toFixed(1)} marks`;
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            How it works
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl">
            Every study plan runs through three algorithms built from scratch in{' '}
            <code className="font-mono text-slate-800">src/dsa/</code> with no external DSA libraries. Works for any subject.
          </p>
        </div>
        <p className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
          E = entries · T = unique topics · W = hours left
        </p>
      </div>

      {/* Interactive 3-Step Pipeline Selector */}
      <section aria-label="Algorithm pipeline">
        <div
          role="tablist"
          aria-label="Implemented DSA algorithms"
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {IMPLEMENTED_ALGORITHMS.map((algo, index) => {
            const isSelected = algo.id === activeId;
            return (
              <button
                key={algo.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveId(algo.id)}
                className={`text-left rounded-xl p-5 border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                  isSelected
                    ? 'bg-white border-blue-700 ring-1 ring-blue-700/15'
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-xs font-semibold tabular-nums ${
                      isSelected ? 'text-blue-700' : 'text-slate-400'
                    }`}
                  >
                    {algo.step}. {algo.shortTitle}
                  </span>
                  {index < IMPLEMENTED_ALGORITHMS.length - 1 && (
                    <ArrowRight
                      className="hidden md:block w-3.5 h-3.5 text-slate-300"
                      aria-hidden="true"
                    />
                  )}
                </div>

                <p className="mt-2 text-base font-semibold text-slate-900">
                  {algo.name}
                </p>
                <p className="mt-1 text-xs font-mono tabular-nums text-slate-500 truncate">
                  {getStepMetric(algo.id)}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Algorithm Detail Panel */}
        <article
          role="tabpanel"
          aria-label={activeAlgo.name}
          className="mt-4 rounded-xl bg-white border border-slate-200 p-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                <span className="font-mono text-sm text-blue-700 mr-1.5">
                  {activeAlgo.step}.
                </span>{' '}
                {activeAlgo.name}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{activeAlgo.role}</p>
            </div>
            <span className="font-mono text-xs text-slate-500 shrink-0">
              {activeAlgo.file}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Why + Steps + Complexity */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <h3 className="text-xs font-semibold text-slate-500">
                  Why it is used
                </h3>
                <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                  {activeAlgo.why}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-semibold text-slate-500">
                  Step-by-step logic
                </h3>
                <ol className="mt-2 space-y-2 text-sm text-slate-700 leading-relaxed">
                  {activeAlgo.steps.map((stepText, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs text-blue-700 mt-0.5 shrink-0">
                        {idx + 1}.
                      </span>
                      <span>{stepText}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
                <span>
                  <strong className="font-semibold text-slate-800">Time:</strong>{' '}
                  <span className="font-mono">{activeAlgo.time}</span>
                </span>
                <span>
                  <strong className="font-semibold text-slate-800">Space:</strong>{' '}
                  <span className="font-mono">{activeAlgo.space}</span>
                </span>
              </div>
            </div>

            {/* Right: Live Output Using Only Current User Topics */}
            <div className="lg:col-span-5 rounded-lg bg-slate-50 border border-slate-200 p-4">
              <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-slate-200">
                <h3 className="text-xs font-semibold text-slate-700">
                  Live output on your topics
                </h3>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {rankedTopics.length} topic{rankedTopics.length === 1 ? '' : 's'}
                </span>
              </div>

              {rankedTopics.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500 leading-relaxed">
                  Add topics and marks (or load sample data below) to inspect live output from this algorithm.
                </p>
              ) : activeAlgo.id === 'hash-map' ? (
                <ul className="mt-2 divide-y divide-slate-200/70 text-xs">
                  {rankedTopics.map((t) => (
                    <li
                      key={t.topic}
                      className="py-2 flex items-center justify-between gap-3"
                    >
                      <span className="font-medium text-slate-800 truncate">
                        {t.topic}
                      </span>
                      <span className="font-mono tabular-nums text-slate-600 whitespace-nowrap shrink-0">
                        {t.totalMarks} total · {t.averageMarksPerPaper.toFixed(1)}/paper
                      </span>
                    </li>
                  ))}
                </ul>
              ) : activeAlgo.id === 'merge-sort' ? (
                <ol className="mt-2 divide-y divide-slate-200/70 text-xs">
                  {rankedTopics.map((t, idx) => (
                    <li
                      key={t.topic}
                      className="py-2 flex items-center justify-between gap-3"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span className="font-mono text-slate-400 w-4 shrink-0">
                          {idx + 1}.
                        </span>
                        <span className="font-medium text-slate-800 truncate">
                          {t.topic}
                        </span>
                      </span>
                      <span className="font-mono tabular-nums text-slate-700 whitespace-nowrap shrink-0">
                        {t.averageMarksPerPaper.toFixed(2)} marks
                      </span>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="mt-2 space-y-3 text-xs">
                  <div className="rounded-md bg-white border border-slate-200 px-3 py-2 font-mono text-[11px] text-slate-700 overflow-x-auto">
                    dp[i][w] = max(dp[i-1][w], dp[i-1][w - h_i] + v_i)
                  </div>
                  <ul className="divide-y divide-slate-200/70">
                    {knapsackResult.items.map((item) => {
                      const isChosen = selectedTopics.some(
                        (s) => s.topic === item.topic
                      );
                      return (
                        <li
                          key={item.topic}
                          className="py-2 flex items-center justify-between gap-3"
                        >
                          <span className="flex items-center gap-1.5 min-w-0">
                            {isChosen ? (
                              <Check
                                className="w-3.5 h-3.5 text-emerald-600 shrink-0"
                                aria-hidden="true"
                              />
                            ) : (
                              <Minus
                                className="w-3.5 h-3.5 text-slate-400 shrink-0"
                                aria-hidden="true"
                              />
                            )}
                            <span
                              className={`truncate ${
                                isChosen
                                  ? 'font-medium text-slate-900'
                                  : 'text-slate-500'
                              }`}
                            >
                              {item.topic}
                            </span>
                          </span>
                          <span className="font-mono tabular-nums text-slate-600 whitespace-nowrap shrink-0">
                            {item.hours}h · {isChosen ? 'Study' : 'Skip'}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </article>
      </section>

      {/* Complexity Summary Table (Only the 3 Implemented Algorithms) */}
      <section
        aria-labelledby="complexity-heading"
        className="rounded-xl bg-white border border-slate-200 overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 id="complexity-heading" className="text-base font-semibold text-slate-900">
            Complexity summary
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm min-w-[540px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                <th className="py-2.5 pl-6 pr-3">Algorithm</th>
                <th className="py-2.5 px-3">Role in app</th>
                <th className="py-2.5 px-3">Time</th>
                <th className="py-2.5 pl-3 pr-6">Space</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {IMPLEMENTED_ALGORITHMS.map((algo) => (
                <tr key={algo.id} className="hover:bg-slate-50/60">
                  <td className="py-3 pl-6 pr-3 font-medium text-slate-900 whitespace-nowrap">
                    {algo.name}
                  </td>
                  <td className="py-3 px-3 text-slate-600">{algo.shortTitle}</td>
                  <td className="py-3 px-3 font-mono text-xs text-slate-800 whitespace-nowrap">
                    {algo.time}
                  </td>
                  <td className="py-3 pl-3 pr-6 font-mono text-xs text-slate-800 whitespace-nowrap">
                    {algo.space}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live Filled 0/1 Knapsack DP Table */}
      <section
        aria-labelledby="dp-table-heading"
        className="rounded-xl bg-white border border-slate-200 overflow-hidden"
      >
        <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 id="dp-table-heading" className="text-lg font-semibold text-slate-900">
              Live 0/1 Knapsack DP table
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {items.length > 0 ? (
                <span>
                  Cell <code className="font-mono">dp[i][w]</code> stores the maximum expected marks using the first <code className="font-mono">i</code> topics within <code className="font-mono">w</code> hours. Final answer:{' '}
                  <strong className="font-mono tabular-nums text-slate-900">
                    dp[{items.length}][{hoursAvailable}] ={' '}
                    {knapsackResult.totalExpectedMarks.toFixed(1)}
                  </strong>
                  .
                </span>
              ) : (
                'Add syllabus topics and marks to see the live DP table.'
              )}
            </p>
          </div>

          {items.length > 0 && (
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 shrink-0">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-3 h-3 rounded-xs bg-emerald-100 border border-emerald-400 inline-block"
                  aria-hidden="true"
                />
                Topic selected
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-3 h-3 rounded-xs bg-blue-50 border border-blue-300 inline-block"
                  aria-hidden="true"
                />
                Backtrack path
              </span>
            </div>
          )}
        </div>

        {items.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-slate-600">
              No topics added yet. Enter your own syllabus topics or load sample data to inspect the filled DP table.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('add-topics')}
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-blue-700 text-white hover:bg-blue-800 transition-colors cursor-pointer"
              >
                Add topics &amp; marks
              </button>
              <button
                type="button"
                onClick={onLoadSampleData}
                className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Try sample data
              </button>
            </div>
          </div>
        ) : (
          <>
            {selectedTopics.length > 0 && (
              <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 text-xs text-slate-700">
                <strong className="font-semibold text-slate-900">
                  Backtrack selection:
                </strong>{' '}
                {selectedTopics.map((t, idx) => (
                  <span key={t.topic}>
                    {idx > 0 ? ' + ' : ''}
                    {t.topic}{' '}
                    <span className="font-mono text-slate-500">({t.hours}h)</span>
                  </span>
                ))}{' '}
                ={' '}
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {knapsackResult.totalHoursUsed}h ·{' '}
                  {knapsackResult.totalExpectedMarks.toFixed(1)} marks
                </span>
              </div>
            )}

            {isTableTruncated && (
              <div className="px-6 py-2.5 bg-amber-50 border-b border-amber-200 text-xs text-amber-900">
                Showing columns 0h to {maxColumnsToDisplay}h for readability (your current hours left is {hoursAvailable}h; optimal score at {hoursAvailable}h is {knapsackResult.totalExpectedMarks.toFixed(1)} marks).
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-mono tabular-nums">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                    <th className="sticky left-0 z-10 bg-slate-50 py-2.5 pl-4 pr-3 font-sans font-semibold border-r border-slate-200 min-w-[200px]">
                      Row (Topic · Hours · Value)
                    </th>
                    {Array.from({ length: maxColumnsToDisplay + 1 }, (_, w) => (
                      <th
                        key={w}
                        className="py-2.5 px-2.5 text-right font-semibold whitespace-nowrap"
                      >
                        {w}h
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dpTable.map((row, i) => {
                    const item = i === 0 ? null : items[i - 1];
                    return (
                      <tr key={i} className="hover:bg-slate-50/50">
                        <th className="sticky left-0 z-10 bg-white py-2.5 pl-4 pr-3 font-sans font-normal text-slate-800 border-r border-slate-200 whitespace-nowrap">
                          {item ? (
                            <span>
                              <span className="font-mono text-slate-400 mr-1">
                                {i}.
                              </span>{' '}
                              <span className="font-medium">{item.topic}</span>{' '}
                              <span className="font-mono text-slate-500">
                                ({item.hours}h, {item.averageMarks.toFixed(1)})
                              </span>
                            </span>
                          ) : (
                            <span className="text-slate-500">0. No topics</span>
                          )}
                        </th>
                        {row.slice(0, maxColumnsToDisplay + 1).map((cellValue, w) => {
                          const cellKey = `${i}-${w}`;
                          const isTaken = takenCells.has(cellKey);
                          const isVisited = visitedCells.has(cellKey);
                          const isFinalAnswer =
                            i === items.length && w === hoursAvailable;

                          let cellClass = 'text-slate-600';
                          if (isTaken) {
                            cellClass = 'bg-emerald-100 text-emerald-950 font-semibold';
                          } else if (isFinalAnswer) {
                            cellClass = 'bg-blue-100 text-blue-950 font-bold';
                          } else if (isVisited) {
                            cellClass = 'bg-blue-50 text-blue-900 font-medium';
                          }

                          return (
                            <td
                              key={w}
                              className={`py-2.5 px-2.5 text-right whitespace-nowrap ${cellClass}`}
                            >
                              {Number.isInteger(cellValue)
                                ? cellValue
                                : cellValue.toFixed(1)}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
