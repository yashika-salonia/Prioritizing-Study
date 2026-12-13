import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import type { TopicEntry, TopicStats } from '../dsa';
import type { PageId } from '../components/Navbar';

interface ReviewPageProps {
  entries: TopicEntry[];
  rankedTopics: TopicStats[];
  onUpdateEntry: (id: string, patch: Partial<TopicEntry>) => void;
  onAddEmptyRow: () => void;
  onDeleteEntry: (id: string) => void;
  onLoadSampleData: () => void;
  onNavigate: (page: PageId) => void;
}

export function ReviewPage({
  entries,
  rankedTopics,
  onUpdateEntry,
  onAddEmptyRow,
  onDeleteEntry,
  onLoadSampleData,
  onNavigate,
}: ReviewPageProps) {
  const paperCount = rankedTopics[0]?.totalPapers ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Review topics &amp; marks
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            {entries.length > 0 ? (
              <span className="font-mono tabular-nums">
                {entries.length} entr{entries.length === 1 ? 'y' : 'ies'} · {rankedTopics.length} topic{rankedTopics.length === 1 ? '' : 's'} · {paperCount} paper{paperCount === 1 ? '' : 's'}
              </span>
            ) : (
              'Edit your syllabus topics, marks, and optional exam years before generating a study plan.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onAddEmptyRow}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add row</span>
          </button>

          {entries.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('plan')}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-blue-700 text-white hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Go to Plan</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {entries.length === 0 ? (
        <section className="rounded-xl bg-white border border-slate-200 p-8 sm:p-12 text-center">
          <h2 className="text-lg font-semibold text-slate-900">No topics added yet</h2>
          <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
            Add syllabus topics and their marks, or load the Operating Systems sample dataset to test the table and study planner.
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
      ) : (
        <section className="rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/70 text-xs text-slate-600">
            Leave Year blank if you are entering single mark weightages per topic. Changes save automatically in your browser.
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[520px]">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold text-slate-600 bg-white">
                  <th className="py-3 pl-4 pr-2">Syllabus Topic</th>
                  <th className="py-3 px-2 w-32 text-right">Marks</th>
                  <th className="py-3 px-2 w-32">Year (optional)</th>
                  <th className="py-3 pl-2 pr-4 w-14 text-right">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {entries.map((row, index) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2 pl-4 pr-2 align-top">
                      <input
                        type="text"
                        aria-label={`Topic for row ${index + 1}`}
                        placeholder="Enter syllabus topic..."
                        value={row.topic ?? ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          onUpdateEntry(row.id, {
                            topic: val.trim() === '' ? null : val,
                          });
                        }}
                        className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                      />
                    </td>

                    <td className="py-2 px-2 align-top">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        aria-label={`Marks for row ${index + 1}`}
                        placeholder="0"
                        value={row.marks ?? ''}
                        onChange={(e) => {
                          const raw = e.target.value.trim();
                          const num = Number(raw);
                          onUpdateEntry(row.id, {
                            marks:
                              raw === '' || !Number.isFinite(num) || num < 0
                                ? null
                                : num,
                          });
                        }}
                        className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-sm text-right font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                      />
                    </td>

                    <td className="py-2 px-2 align-top">
                      <input
                        type="number"
                        aria-label={`Year for row ${index + 1}`}
                        placeholder="—"
                        value={row.year ?? ''}
                        onChange={(e) => {
                          const raw = e.target.value.trim();
                          onUpdateEntry(row.id, {
                            year: raw === '' ? null : Math.floor(Number(raw)),
                          });
                        }}
                        className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                      />
                    </td>

                    <td className="py-2 pl-2 pr-4 align-top text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteEntry(row.id)}
                        aria-label={`Delete row ${index + 1}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
