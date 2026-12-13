// Shared data structures used by the DSA modules and the React UI.

export interface TopicEntry {
  id: string;
  topic: string | null;
  marks: number | null;
  year: number | null; // Optional exam year (used when entering marks across multiple papers)
}

export interface TopicStats {
  topic: string;
  entries: TopicEntry[];
  totalMarks: number;
  entryCount: number;
  totalPapers: number;
  averageMarksPerPaper: number;
}

export interface KnapsackTopicInput {
  topic: string;
  hours: number;        // Weight (whole number of study hours)
  averageMarks: number; // Value (expected marks per paper)
}

export interface KnapsackBacktrackCell {
  row: number;
  col: number;
  taken: boolean;
}

export interface KnapsackResult {
  selectedTopics: KnapsackTopicInput[];
  skippedTopics: KnapsackTopicInput[];
  totalExpectedMarks: number;
  totalHoursUsed: number;
  hoursAvailable: number;
  dpTable: number[][];  // Full (n + 1) x (W + 1) table for visualization
  backtrackPath: KnapsackBacktrackCell[]; // Cells visited during backtracking
  items: KnapsackTopicInput[];
}
