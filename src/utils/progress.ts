import type { KnapsackTopicInput } from '../dsa';

export interface StudyProgressSummary {
  completedCount: number;
  totalCount: number;
  completedMarks: number;
  totalMarks: number;
  completedHours: number;
  totalHours: number;
}

/**
 * Toggles a topic (normalized lowercase) in the completed topics array.
 * Returns a new array without mutating the input.
 */
export function toggleCompletedTopic(
  completedTopics: readonly string[],
  topicName: string
): string[] {
  const normalized = topicName.trim().toLowerCase();
  if (!normalized) {
    return completedTopics.slice();
  }

  if (completedTopics.includes(normalized)) {
    return completedTopics.filter((item) => item !== normalized);
  }
  return [...completedTopics, normalized];
}

/**
 * Computes completion progress strictly across the topics currently
 * selected in the Study plan.
 */
export function computeStudyProgress(
  selectedTopics: readonly KnapsackTopicInput[],
  completedTopics: readonly string[]
): StudyProgressSummary {
  const completedSet = new Set(completedTopics);
  let completedCount = 0;
  let completedMarks = 0;
  let totalMarks = 0;
  let completedHours = 0;
  let totalHours = 0;

  for (const item of selectedTopics) {
    totalMarks += item.averageMarks;
    totalHours += item.hours;

    if (completedSet.has(item.topic.trim().toLowerCase())) {
      completedCount += 1;
      completedMarks += item.averageMarks;
      completedHours += item.hours;
    }
  }

  const round2 = (n: number) => Math.round(n * 100) / 100;

  return {
    completedCount,
    totalCount: selectedTopics.length,
    completedMarks: round2(completedMarks),
    totalMarks: round2(totalMarks),
    completedHours,
    totalHours,
  };
}
