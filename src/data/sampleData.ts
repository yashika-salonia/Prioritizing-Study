import type { TopicEntry } from '../dsa';

// Sample syllabus topics and marks for Operating Systems across 3 exam years (2022 - 2024).
// Used by the "Try sample data" button so the full workflow works right away.
export const SAMPLE_SUBJECT_NAME = 'Operating Systems';

export const SAMPLE_ENTRIES: TopicEntry[] = [
  // 2022 Paper
  { id: 'sample-1', topic: 'CPU Scheduling', marks: 10, year: 2022 },
  { id: 'sample-2', topic: 'Memory Management', marks: 10, year: 2022 },
  { id: 'sample-3', topic: 'Deadlocks', marks: 10, year: 2022 },
  { id: 'sample-4', topic: 'Process Synchronization', marks: 8, year: 2022 },
  { id: 'sample-5', topic: 'File Systems', marks: 6, year: 2022 },
  { id: 'sample-6', topic: 'Disk Scheduling', marks: 6, year: 2022 },

  // 2023 Paper
  { id: 'sample-7', topic: 'Memory Management', marks: 18, year: 2023 },
  { id: 'sample-8', topic: 'CPU Scheduling', marks: 8, year: 2023 },
  { id: 'sample-9', topic: 'Deadlocks', marks: 8, year: 2023 },
  { id: 'sample-10', topic: 'Process Synchronization', marks: 8, year: 2023 },
  { id: 'sample-11', topic: 'File Systems', marks: 8, year: 2023 },

  // 2024 Paper
  { id: 'sample-12', topic: 'Memory Management', marks: 14, year: 2024 },
  { id: 'sample-13', topic: 'CPU Scheduling', marks: 12, year: 2024 },
  { id: 'sample-14', topic: 'Process Synchronization', marks: 10, year: 2024 },
  { id: 'sample-15', topic: 'Deadlocks', marks: 8, year: 2024 },
  { id: 'sample-16', topic: 'Disk Scheduling', marks: 6, year: 2024 },
];

// Suggested whole-number study hours per topic for the sample dataset.
export const SAMPLE_TOPIC_HOURS: Record<string, number> = {
  'memory management': 5,
  'cpu scheduling': 3,
  'process synchronization': 4,
  'deadlocks': 2,
  'file systems': 3,
  'disk scheduling': 2,
};

export const SAMPLE_HOURS_LEFT = 10;
