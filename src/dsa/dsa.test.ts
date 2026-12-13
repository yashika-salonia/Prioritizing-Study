import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CustomHashMap,
  groupEntriesByTopic,
  mergeSort,
  rankTopicsByAverageMarks,
  solveKnapsackStudyPlan,
  type TopicEntry,
} from './index';

// ---------------- 1. HASH MAP TESTS ----------------

test('CustomHashMap sets, updates, retrieves keys, and resizes cleanly', () => {
  const map = new CustomHashMap<number>(4);

  // Insert enough keys to force multiple automatic resizes and collisions.
  for (let i = 0; i < 30; i++) {
    map.set(`topic-${i}`, i * 5);
  }

  assert.equal(map.size(), 30);
  assert.equal(map.get('topic-0'), 0);
  assert.equal(map.get('topic-12'), 60);
  assert.equal(map.has('topic-29'), true);
  assert.equal(map.has('missing-topic'), false);

  // Updating an existing key should overwrite its value without changing size.
  map.set('topic-12', 99);
  assert.equal(map.get('topic-12'), 99);
  assert.equal(map.size(), 30);
});

test('groupEntriesByTopic groups case-insensitively and computes avg marks per paper', () => {
  const entries: TopicEntry[] = [
    { id: '1', marks: 10, year: 2022, topic: 'Memory Management' },
    { id: '2', marks: 5, year: 2023, topic: 'memory management ' },
    { id: '3', marks: 12, year: 2022, topic: 'Deadlocks' },
    { id: '4', marks: null, year: 2023, topic: 'Deadlocks' },
    { id: '5', marks: 4, year: null, topic: null },
  ];

  const grouped = groupEntriesByTopic(entries);
  const byName = new CustomHashMap<(typeof grouped)[number]>();
  for (const g of grouped) {
    byName.set(g.topic.toLowerCase(), g);
  }

  // Distinct non-null years: 2022 and 2023 => 2 papers.
  const memory = byName.get('memory management');
  assert.ok(memory);
  assert.equal(memory.entryCount, 2);
  assert.equal(memory.totalMarks, 15);
  assert.equal(memory.totalPapers, 2);
  assert.equal(memory.averageMarksPerPaper, 7.5);

  // Null marks must be treated as 0 (never guessed).
  const deadlocks = byName.get('deadlocks');
  assert.ok(deadlocks);
  assert.equal(deadlocks.entryCount, 2);
  assert.equal(deadlocks.totalMarks, 12);
  assert.equal(deadlocks.averageMarksPerPaper, 6);

  // Null topic falls back to "Uncategorized".
  const uncategorized = byName.get('uncategorized');
  assert.ok(uncategorized);
  assert.equal(uncategorized.totalMarks, 4);
  assert.equal(uncategorized.averageMarksPerPaper, 2);
});

test('groupEntriesByTopic handles single-paper direct topic + marks entries with null year', () => {
  const entries: TopicEntry[] = [
    { id: '1', topic: 'Sorting', marks: 12, year: null },
    { id: '2', topic: 'Graphs', marks: 16, year: null },
  ];

  const grouped = groupEntriesByTopic(entries);
  const ranked = rankTopicsByAverageMarks(grouped);
  assert.equal(ranked[0].topic, 'Graphs');
  assert.equal(ranked[0].totalPapers, 1);
  assert.equal(ranked[0].averageMarksPerPaper, 16);
  assert.equal(ranked[1].topic, 'Sorting');
  assert.equal(ranked[1].averageMarksPerPaper, 12);
});

// ---------------- 2. MERGE SORT TESTS ----------------

test('mergeSort sorts arrays without mutating input and preserves stability', () => {
  const original = [9, 3, 7, 1, 5, 3];
  const sorted = mergeSort(original, (a, b) => a - b);

  assert.deepEqual(sorted, [1, 3, 3, 5, 7, 9]);
  assert.deepEqual(original, [9, 3, 7, 1, 5, 3]); // original unchanged

  // Edge cases: empty and single element
  assert.deepEqual(mergeSort([], (a: number, b: number) => a - b), []);
  assert.deepEqual(mergeSort([42], (a, b) => a - b), [42]);

  // Stability check: items with equal keys keep their original order.
  const pairs = [
    { key: 10, label: 'first' },
    { key: 5, label: 'mid' },
    { key: 10, label: 'second' },
  ];
  const stableSorted = mergeSort(pairs, (a, b) => b.key - a.key);
  assert.deepEqual(
    stableSorted.map((p) => p.label),
    ['first', 'second', 'mid']
  );
});

test('rankTopicsByAverageMarks ranks highest average marks first with deterministic tie-breaking', () => {
  const entries: TopicEntry[] = [
    { id: '1', marks: 10, year: 2023, topic: 'CPU Scheduling' },
    { id: '2', marks: 20, year: 2023, topic: 'Memory Management' },
    { id: '3', marks: 10, year: 2023, topic: 'Deadlocks' },
    { id: '4', marks: 15, year: 2023, topic: 'File Systems' },
  ];

  const grouped = groupEntriesByTopic(entries);
  const ranked = rankTopicsByAverageMarks(grouped);

  assert.deepEqual(
    ranked.map((t) => t.topic),
    ['Memory Management', 'File Systems', 'CPU Scheduling', 'Deadlocks']
  );
});

// ---------------- 3. 0/1 KNAPSACK DP TESTS ----------------

test('solveKnapsackStudyPlan beats greedy when combining smaller topics yields more marks', () => {
  const result = solveKnapsackStudyPlan(
    [
      { topic: 'Topic A', hours: 4, averageMarks: 14 },
      { topic: 'Topic B', hours: 3, averageMarks: 10 },
      { topic: 'Topic C', hours: 3, averageMarks: 10 },
    ],
    6
  );

  assert.deepEqual(
    result.selectedTopics.map((t) => t.topic),
    ['Topic B', 'Topic C']
  );
  assert.deepEqual(
    result.skippedTopics.map((t) => t.topic),
    ['Topic A']
  );
  assert.equal(result.totalExpectedMarks, 20);
  assert.equal(result.totalHoursUsed, 6);

  assert.equal(result.dpTable.length, 4);
  assert.equal(result.dpTable[0].length, 7);
  assert.equal(result.dpTable[3][6], 20);

  // Backtrack path should mark Topic C (row 3, col 6) and Topic B (row 2, col 3) as taken.
  const takenRows = result.backtrackPath.filter((c) => c.taken).map((c) => c.row);
  assert.deepEqual(takenRows, [3, 2]);
});

test('solveKnapsackStudyPlan handles zero hours, ample hours, and decimal average marks', () => {
  const topics = [
    { topic: 'Normalization', hours: 2, averageMarks: 8.5 },
    { topic: 'Transactions', hours: 3, averageMarks: 11.25 },
    { topic: 'Indexing', hours: 2, averageMarks: 6.75 },
  ];

  const zeroPlan = solveKnapsackStudyPlan(topics, 0);
  assert.equal(zeroPlan.selectedTopics.length, 0);
  assert.equal(zeroPlan.skippedTopics.length, 3);
  assert.equal(zeroPlan.totalExpectedMarks, 0);

  const fiveHourPlan = solveKnapsackStudyPlan(topics, 5);
  assert.deepEqual(
    fiveHourPlan.selectedTopics.map((t) => t.topic),
    ['Normalization', 'Transactions']
  );
  assert.equal(fiveHourPlan.totalExpectedMarks, 19.75);
  assert.equal(fiveHourPlan.totalHoursUsed, 5);

  const amplePlan = solveKnapsackStudyPlan(topics, 10);
  assert.equal(amplePlan.selectedTopics.length, 3);
  assert.equal(amplePlan.skippedTopics.length, 0);
  assert.equal(amplePlan.totalExpectedMarks, 26.5);
  assert.equal(amplePlan.totalHoursUsed, 7);
});
