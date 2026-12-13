import type { TopicStats } from './types';

/**
 * Custom Merge Sort written from scratch (Divide and Conquer).
 * - Time complexity: O(n log n) in best, average, and worst cases.
 * - Space complexity: O(n) for temporary left/right arrays during merging.
 * - Stable: preserves original order of equal items.
 */
export function mergeSort<T>(
  items: readonly T[],
  compare: (a: T, b: T) => number
): T[] {
  // Base case: an array of 0 or 1 item is already sorted.
  if (items.length <= 1) {
    return items.slice();
  }

  // Divide the array into two halves.
  const mid = Math.floor(items.length / 2);
  const left = mergeSort(items.slice(0, mid), compare);
  const right = mergeSort(items.slice(mid), compare);

  // Conquer by merging the two sorted halves.
  return merge(left, right, compare);
}

function merge<T>(
  left: T[],
  right: T[],
  compare: (a: T, b: T) => number
): T[] {
  const merged: T[] = [];
  let i = 0;
  let j = 0;

  while (i < left.length && j < right.length) {
    // Using <= keeps the sort stable when two elements tie.
    if (compare(left[i], right[j]) <= 0) {
      merged.push(left[i]);
      i += 1;
    } else {
      merged.push(right[j]);
      j += 1;
    }
  }

  // Append any remaining items from left or right half.
  while (i < left.length) {
    merged.push(left[i]);
    i += 1;
  }

  while (j < right.length) {
    merged.push(right[j]);
    j += 1;
  }

  return merged;
}

/**
 * Ranks topics from highest to lowest average marks per paper using Merge Sort.
 * Ties are broken by higher total marks, then alphabetically by topic name.
 */
export function rankTopicsByAverageMarks(topics: readonly TopicStats[]): TopicStats[] {
  return mergeSort(topics, (a, b) => {
    if (b.averageMarksPerPaper !== a.averageMarksPerPaper) {
      return b.averageMarksPerPaper - a.averageMarksPerPaper;
    }
    if (b.totalMarks !== a.totalMarks) {
      return b.totalMarks - a.totalMarks;
    }
    return a.topic.localeCompare(b.topic);
  });
}
