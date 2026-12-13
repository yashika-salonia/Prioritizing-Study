import { useState, type FormEvent } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, Plus } from 'lucide-react';
import type { TopicEntry, TopicStats } from '../dsa';
import type { PageId } from '../components/Navbar';

interface AddTopicsPageProps {
  rankedTopics: TopicStats[];
  totalEntries: number;
  onAddEntry: (entry: TopicEntry) => void;
  onLoadSampleData: () => void;
  onNavigate: (page: PageId) => void;
}

export function AddTopicsPage({
  rankedTopics,
  totalEntries,
  onAddEntry,
  onLoadSampleData,
  onNavigate,
}: AddTopicsPageProps) {
  const [topic, setTopic] = useState('');
  const [marks, setMarks] = useState('');
  const [year, setYear] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmedTopic = topic.trim();
    if (!trimmedTopic) {
      setError('Please enter a syllabus topic name.');
      return;
    }

    if (marks.trim() === '') {
      setError('Please enter the marks for this topic.');
      return;
    }

    const parsedMarks = Number(marks);
    if (!Number.isFinite(parsedMarks) || parsedMarks < 0) {
      setError('Marks must be 0 or higher.');
      return;
    }

    let parsedYear: number | null = null;
    if (year.trim() !== '') {
      const yr = Number(year);
      if (!Number.isInteger(yr) || yr < 1950 || yr > 2100) {
        setError('Enter a valid 4-digit year, or leave year blank.');
        return;
      }
      parsedYear = yr;
    }

    const newEntry: TopicEntry = {
      id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      topic: trimmedTopic,
      marks: Math.round(parsedMarks * 100) / 100,
      year: parsedYear,
    };

    onAddEntry(newEntry);
    setTopic('');
    setMarks('');
    setSuccess(`Added "${trimmedTopic}" (${newEntry.marks} marks).`);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Add syllabus topics
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-2xl">
          Enter each syllabus topic along with its marks. If you are entering marks from multiple previous years, add the optional exam year so the planner averages marks per paper automatically.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Add Topic Form */}
        <section className="lg:col-span-5 rounded-xl bg-white border border-slate-200 p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Topic &amp; marks entry
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Add one topic at a time. Repeat a topic name to accumulate marks across papers.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="topic-name-input"
                className="block text-sm font-medium text-slate-700"
              >
                Syllabus topic
              </label>
              <input
                id="topic-name-input"
                type="text"
                placeholder="e.g. Memory Management"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="topic-marks-input"
                  className="block text-sm font-medium text-slate-700"
                >
                  Marks
                </label>
                <input
                  id="topic-marks-input"
                  type="number"
                  step="0.5"
                  min="0"
                  placeholder="e.g. 14"
                  value={marks}
                  onChange={(e) => setMarks(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>

              <div>
                <label
                  htmlFor="topic-year-input"
                  className="block text-sm font-medium text-slate-700"
                >
                  Year (optional)
                </label>
                <input
                  id="topic-year-input"
                  type="number"
                  inputMode="numeric"
                  placeholder="e.g. 2024"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" aria-hidden="true" />
                <span>{success}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-blue-700 text-white hover:bg-blue-800 transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add topic</span>
            </button>
          </form>
        </section>

        {/* Right: Current Grouped Syllabus Topics */}
        <section className="lg:col-span-7 rounded-xl bg-white border border-slate-200 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 pb-4 border-b border-slate-200">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Current syllabus topics
              </h2>
              <p className="mt-0.5 text-xs font-mono tabular-nums text-slate-500">
                {rankedTopics.length} topic{rankedTopics.length === 1 ? '' : 's'} · {totalEntries} entr{totalEntries === 1 ? 'y' : 'ies'}
              </p>
            </div>

            {rankedTopics.length > 0 && (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('review')}
                  className="text-xs font-medium text-slate-600 hover:text-slate-900 underline underline-offset-4 cursor-pointer whitespace-nowrap"
                >
                  Edit rows
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('plan')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-blue-700 text-white hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Build study plan</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>

          {rankedTopics.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-600">
                No syllabus topics added yet. Use the form on the left, or load sample Operating Systems topics to try the study planner right away.
              </p>
              <button
                type="button"
                onClick={onLoadSampleData}
                className="mt-4 px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                Try sample data
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {rankedTopics.map((item, idx) => (
                <li
                  key={item.topic}
                  className="py-3 flex items-center justify-between gap-4 text-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs text-slate-400 tabular-nums w-5">
                      {idx + 1}.
                    </span>
                    <span className="font-medium text-slate-900 truncate">
                      {item.topic}
                    </span>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-slate-600 whitespace-nowrap shrink-0">
                    {item.averageMarksPerPaper.toFixed(1)} marks
                    {item.totalPapers > 1 ? ` / paper (${item.totalMarks} total)` : ''}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
