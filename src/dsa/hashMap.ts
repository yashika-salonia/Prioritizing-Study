import type { TopicEntry, TopicStats } from './types';

interface HashBucketEntry<V> {
  key: string;
  value: V;
}

/**
 * Custom Hash Map built from scratch using Separate Chaining.
 * - Average time complexity: O(1) for get, set, and has.
 * - Worst-case time complexity: O(n) if all keys collide into one bucket.
 * - Space complexity: O(n + m), where n is keys stored and m is bucket count.
 */
export class CustomHashMap<V> {
  private buckets: Array<Array<HashBucketEntry<V>>>;
  private count: number;
  private readonly loadFactorThreshold = 0.75;

  constructor(initialCapacity = 16) {
    const safeCapacity = initialCapacity > 0 ? initialCapacity : 16;
    this.buckets = this.createEmptyBuckets(safeCapacity);
    this.count = 0;
  }

  private createEmptyBuckets(capacity: number): Array<Array<HashBucketEntry<V>>> {
    const arr: Array<Array<HashBucketEntry<V>>> = [];
    for (let i = 0; i < capacity; i++) {
      arr.push([]);
    }
    return arr;
  }

  // Polynomial rolling hash: turns a string key into a valid bucket index [0, capacity - 1].
  private hash(key: string): number {
    let hashCode = 0;
    const prime = 31;
    const capacity = this.buckets.length;

    for (let i = 0; i < key.length; i++) {
      hashCode = (hashCode * prime + key.charCodeAt(i)) % capacity;
    }
    return Math.abs(hashCode);
  }

  // Double the bucket array and re-insert entries when the map gets too full.
  private resize(): void {
    const oldBuckets = this.buckets;
    this.buckets = this.createEmptyBuckets(oldBuckets.length * 2);
    this.count = 0;

    for (let i = 0; i < oldBuckets.length; i++) {
      const bucket = oldBuckets[i];
      for (let j = 0; j < bucket.length; j++) {
        this.set(bucket[j].key, bucket[j].value);
      }
    }
  }

  set(key: string, value: V): void {
    if ((this.count + 1) / this.buckets.length > this.loadFactorThreshold) {
      this.resize();
    }

    const index = this.hash(key);
    const bucket = this.buckets[index];

    // Update value if key already exists in this bucket.
    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i].key === key) {
        bucket[i].value = value;
        return;
      }
    }

    // Otherwise append a new entry to the chain.
    bucket.push({ key, value });
    this.count += 1;
  }

  get(key: string): V | undefined {
    const index = this.hash(key);
    const bucket = this.buckets[index];

    for (let i = 0; i < bucket.length; i++) {
      if (bucket[i].key === key) {
        return bucket[i].value;
      }
    }
    return undefined;
  }

  has(key: string): boolean {
    return this.get(key) !== undefined;
  }

  size(): number {
    return this.count;
  }

  values(): V[] {
    const result: V[] = [];
    for (let i = 0; i < this.buckets.length; i++) {
      const bucket = this.buckets[i];
      for (let j = 0; j < bucket.length; j++) {
        result.push(bucket[j].value);
      }
    }
    return result;
  }
}

function roundToTwo(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Groups topic entries using CustomHashMap and calculates total and
 * average marks per paper for each syllabus topic.
 *
 * Time complexity: O(E) average, where E is the number of entries.
 * Space complexity: O(E + T), where T is the number of unique topics.
 */
export function groupEntriesByTopic(entries: TopicEntry[]): TopicStats[] {
  // Step 1: Count distinct non-null exam years to know how many papers we have.
  const uniqueYears = new CustomHashMap<boolean>();
  for (let i = 0; i < entries.length; i++) {
    const year = entries[i].year;
    if (year !== null && !Number.isNaN(year)) {
      uniqueYears.set(String(year), true);
    }
  }
  const totalPapers = uniqueYears.size() > 0 ? uniqueYears.size() : 1;

  // Step 2: Group entries by normalized topic name (case-insensitive).
  const topicMap = new CustomHashMap<TopicStats>();

  for (let i = 0; i < entries.length; i++) {
    const item = entries[i];
    const rawTopic = item.topic ? item.topic.trim() : '';
    const displayTopic = rawTopic.length > 0 ? rawTopic : 'Uncategorized';
    const normalizedKey = displayTopic.toLowerCase();

    // Never guess missing marks: treat null as 0 during addition.
    const marksToAdd =
      item.marks !== null && Number.isFinite(item.marks) && item.marks > 0
        ? item.marks
        : 0;

    const existing = topicMap.get(normalizedKey);
    if (existing) {
      existing.entries.push(item);
      existing.totalMarks = roundToTwo(existing.totalMarks + marksToAdd);
      existing.entryCount += 1;
      existing.averageMarksPerPaper = roundToTwo(existing.totalMarks / totalPapers);
    } else {
      topicMap.set(normalizedKey, {
        topic: displayTopic,
        entries: [item],
        totalMarks: roundToTwo(marksToAdd),
        entryCount: 1,
        totalPapers,
        averageMarksPerPaper: roundToTwo(marksToAdd / totalPapers),
      });
    }
  }

  return topicMap.values();
}
