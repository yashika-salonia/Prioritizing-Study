import { ArrowRight, Plus } from 'lucide-react';
import type { PageId } from '../components/Navbar';

interface HomePageProps {
  topicCount: number;
  onLoadSampleData: () => void;
  onNavigate: (page: PageId) => void;
}

const STEPS = [
  {
    number: '01',
    title: 'Add syllabus topics and marks',
    description:
      'Enter each topic from your syllabus along with its marks (and optional exam year if combining multiple past papers).',
  },
  {
    number: '02',
    title: 'Review and edit entries',
    description:
      'Check or adjust any topic name, mark value, or year in a clean editable table saved automatically in your browser.',
  },
  {
    number: '03',
    title: 'Get your optimal study plan',
    description:
      'Enter whole-number study hours per topic and your hours left. 0/1 Knapsack DP picks the highest-mark combination that fits.',
  },
];

export function HomePage({
  topicCount,
  onLoadSampleData,
  onNavigate,
}: HomePageProps) {
  return (
    <div className="space-y-12">
      {/* Hero & Problem Statement */}
      <section className="pt-4 sm:pt-8">
        <div className="max-w-3xl">
          <p className="text-sm font-medium text-blue-700">
            Syllabus &amp; PYQ Study Planner
          </p>
          <h1
            className="mt-3 text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.15]"
            style={{ textWrap: 'balance' }}
          >
            Focus your remaining study hours on the topics that carry the most marks.
          </h1>
          <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
            When exam hours are limited, guessing which chapters to cover wastes valuable time. Prioritizing Study lets you enter your syllabus topics and their marks, ranks them by average marks per paper, and builds an optimal study list using 0/1 Knapsack dynamic programming.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('add-topics')}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-blue-700 text-white hover:bg-blue-800 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add topics &amp; marks</span>
            </button>

            <button
              type="button"
              onClick={onLoadSampleData}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <span>Try sample data</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            {topicCount > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('plan')}
                className="px-4 py-2.5 text-sm font-medium text-blue-700 hover:text-blue-900 underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                Resume current plan ({topicCount} topics)
              </button>
            )}
          </div>
        </div>
      </section>

      {/* How to use it */}
      <section aria-labelledby="how-to-use-heading" className="border-t border-slate-200 pt-10">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
          <h2 id="how-to-use-heading" className="text-xl font-semibold text-slate-900">
            How to use Prioritizing Study
          </h2>
          <p className="text-sm text-slate-500">
            One subject at a time · No login required · Saved locally in your browser
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map((step) => (
            <div
              key={step.number}
              className="rounded-xl bg-white border border-slate-200 p-6"
            >
              <p className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                {step.number}
              </p>
              <h3 className="mt-2 text-base font-semibold text-slate-900">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Important Disclaimer */}
      <section
        aria-labelledby="important-notes-heading"
        className="rounded-xl bg-white border border-slate-200 p-6"
      >
        <h2 id="important-notes-heading" className="text-base font-semibold text-slate-900">
          Important note
        </h2>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          <strong className="font-medium text-slate-800">
            Past papers do not guarantee future questions.
          </strong>{' '}
          Expected marks only reflect the historical topic weightages you enter—always review your official syllabus as well. Everything runs locally in your browser using <code className="font-mono text-slate-800">localStorage</code> with no external servers or accounts.
        </p>
      </section>
    </div>
  );
}
