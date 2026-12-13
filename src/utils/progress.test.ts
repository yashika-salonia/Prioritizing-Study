import test from 'node:test';
import assert from 'node:assert/strict';
import { computeStudyProgress, toggleCompletedTopic } from './progress';

test('toggleCompletedTopic adds and removes normalized topics immutably', () => {
  const initial: string[] = [];
  const added = toggleCompletedTopic(initial, 'Memory Management');
  assert.deepEqual(added, ['memory management']);
  assert.deepEqual(initial, []);

  const addedSecond = toggleCompletedTopic(added, 'Deadlocks');
  assert.deepEqual(addedSecond, ['memory management', 'deadlocks']);

  const removedFirst = toggleCompletedTopic(addedSecond, 'memory management ');
  assert.deepEqual(removedFirst, ['deadlocks']);
});

test('computeStudyProgress counts only topics currently selected in the study plan', () => {
  const selected = [
    { topic: 'Memory Management', hours: 5, averageMarks: 14 },
    { topic: 'CPU Scheduling', hours: 3, averageMarks: 10 },
    { topic: 'Deadlocks', hours: 2, averageMarks: 8.67 },
  ];

  // Include one completed topic that is not in the current Study list to ensure it is ignored.
  const progress = computeStudyProgress(selected, ['memory management', 'file systems']);

  assert.equal(progress.completedCount, 1);
  assert.equal(progress.totalCount, 3);
  assert.equal(progress.completedMarks, 14);
  assert.equal(progress.totalMarks, 32.67);
  assert.equal(progress.completedHours, 5);
  assert.equal(progress.totalHours, 10);
});
