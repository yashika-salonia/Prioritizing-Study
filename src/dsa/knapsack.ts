import type {
  KnapsackBacktrackCell,
  KnapsackResult,
  KnapsackTopicInput,
} from './types';

function roundToTwo(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * 0/1 Knapsack Solver using bottom-up Dynamic Programming.
 * - Each topic can be either studied (1) or skipped (0).
 * - Weight = study hours required for the topic (whole number).
 * - Value = average marks per paper carried by the topic.
 * - Capacity (W) = total whole hours left before the exam.
 *
 * Time complexity: O(n * W), where n is number of topics and W is hours left.
 * Space complexity: O(n * W) to store the full DP table for backtracking and display.
 */
export function solveKnapsackStudyPlan(
  topics: readonly KnapsackTopicInput[],
  hoursAvailable: number
): KnapsackResult {
  const capacity = Math.max(0, Math.floor(hoursAvailable));

  // Normalize topic inputs to safe whole-number hours and non-negative marks.
  const items: KnapsackTopicInput[] = topics.map((t) => ({
    topic: t.topic,
    hours: Math.max(0, Math.floor(t.hours)),
    averageMarks: Math.max(0, roundToTwo(t.averageMarks)),
  }));

  const n = items.length;

  // Step 1: Create (n + 1) x (capacity + 1) DP table filled with 0.
  // dp[i][w] = max expected marks using the first i topics within w hours.
  const dp: number[][] = [];
  for (let i = 0; i <= n; i++) {
    const row: number[] = [];
    for (let w = 0; w <= capacity; w++) {
      row.push(0);
    }
    dp.push(row);
  }

  // Step 2: Fill the table row by row.
  for (let i = 1; i <= n; i++) {
    const weight = items[i - 1].hours;
    const value = items[i - 1].averageMarks;

    for (let w = 0; w <= capacity; w++) {
      // Option A: Skip topic i.
      const skipValue = dp[i - 1][w];

      // Option B: Study topic i (only if its hours fit in remaining capacity w).
      if (weight <= w) {
        const takeValue = roundToTwo(dp[i - 1][w - weight] + value);
        dp[i][w] = takeValue > skipValue ? takeValue : skipValue;
      } else {
        dp[i][w] = skipValue;
      }
    }
  }

  // Step 3: Backtrack from dp[n][capacity] to find which topics were chosen.
  const selectedReversed: KnapsackTopicInput[] = [];
  const skippedReversed: KnapsackTopicInput[] = [];
  const backtrackPath: KnapsackBacktrackCell[] = [];
  let remainingHours = capacity;

  for (let i = n; i >= 1; i--) {
    const item = items[i - 1];
    const currentBest = dp[i][remainingHours];
    const withoutItem = dp[i - 1][remainingHours];

    const canFit = item.hours <= remainingHours;
    const withItem = canFit
      ? roundToTwo(dp[i - 1][remainingHours - item.hours] + item.averageMarks)
      : -1;

    // Pick the topic if taking it strictly improved the score at this cell.
    const taken =
      canFit && Math.abs(currentBest - withItem) < 1e-9 && currentBest > withoutItem;

    backtrackPath.push({ row: i, col: remainingHours, taken });

    if (taken) {
      selectedReversed.push(item);
      remainingHours -= item.hours;
    } else {
      skippedReversed.push(item);
    }
  }

  // Record the stopping base cell at row 0.
  backtrackPath.push({ row: 0, col: remainingHours, taken: false });

  const selectedTopics = selectedReversed.reverse();
  const skippedTopics = skippedReversed.reverse();

  let totalHoursUsed = 0;
  for (let i = 0; i < selectedTopics.length; i++) {
    totalHoursUsed += selectedTopics[i].hours;
  }

  return {
    selectedTopics,
    skippedTopics,
    totalExpectedMarks: dp[n][capacity],
    totalHoursUsed,
    hoursAvailable: capacity,
    dpTable: dp,
    backtrackPath,
    items,
  };
}
