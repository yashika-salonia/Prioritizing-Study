import type { TopicEntry } from '../dsa';

const STORAGE_KEY = 'pyq_planner_topics_v2';

export interface StoredPlannerState {
  entries: TopicEntry[];
  topicHours: Record<string, number>; // keyed by normalized lowercase topic name
  hoursLeft: number;
  completedTopics: string[]; // normalized lowercase topic names marked complete
}

export const DEFAULT_PLANNER_STATE: StoredPlannerState = {
  entries: [],
  topicHours: {},
  hoursLeft: 8,
  completedTopics: [],
};

export function loadPlannerState(): StoredPlannerState {
  if (typeof window === 'undefined') {
    return DEFAULT_PLANNER_STATE;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_PLANNER_STATE;
    }

    const parsed = JSON.parse(raw) as Partial<StoredPlannerState>;
    const entries = Array.isArray(parsed.entries)
      ? parsed.entries.filter(
          (item): item is TopicEntry =>
            typeof item === 'object' &&
            item !== null &&
            typeof item.id === 'string'
        )
      : [];

    const topicHours: Record<string, number> = {};
    if (parsed.topicHours && typeof parsed.topicHours === 'object') {
      for (const [key, value] of Object.entries(parsed.topicHours)) {
        if (typeof value === 'number' && Number.isFinite(value) && value >= 1) {
          topicHours[key] = Math.floor(value);
        }
      }
    }

    const hoursLeft =
      typeof parsed.hoursLeft === 'number' &&
      Number.isFinite(parsed.hoursLeft) &&
      parsed.hoursLeft >= 0
        ? Math.floor(parsed.hoursLeft)
        : DEFAULT_PLANNER_STATE.hoursLeft;

    const completedTopics = Array.isArray(parsed.completedTopics)
      ? Array.from(
          new Set(
            parsed.completedTopics
              .filter((t): t is string => typeof t === 'string' && t.trim() !== '')
              .map((t) => t.trim().toLowerCase())
          )
        )
      : [];

    return { entries, topicHours, hoursLeft, completedTopics };
  } catch {
    return DEFAULT_PLANNER_STATE;
  }
}

export function savePlannerState(state: StoredPlannerState): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts.
  }
}

export function clearPlannerState(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}
