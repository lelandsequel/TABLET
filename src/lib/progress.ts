import { addDays, isValidDateKey } from "./dateKey";

export const PROGRESS_STORAGE_KEY = "tablet.progress.v1";

export interface ProgressState {
  version: 1;
  completedDates: string[];
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function createEmptyProgress(): ProgressState {
  return {
    version: 1,
    completedDates: [],
  };
}

export function normalizeProgress(value: unknown): ProgressState {
  if (typeof value !== "object" || value === null) {
    return createEmptyProgress();
  }

  const completedDates = (value as { completedDates?: unknown }).completedDates;
  if (!Array.isArray(completedDates)) {
    return createEmptyProgress();
  }

  const validDates: string[] = [];
  for (const completedDate of completedDates) {
    if (isValidDateKey(completedDate)) {
      validDates.push(completedDate);
    }
  }

  const uniqueValidDates = Array.from(new Set(validDates)).sort();

  return {
    version: 1,
    completedDates: uniqueValidDates,
  };
}

export function parseProgress(serialized: string | null): ProgressState {
  if (!serialized) {
    return createEmptyProgress();
  }

  try {
    return normalizeProgress(JSON.parse(serialized));
  } catch {
    return createEmptyProgress();
  }
}

function getDefaultStorage(): StorageLike | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadProgress(storage?: StorageLike | null): ProgressState {
  const targetStorage = storage === undefined ? getDefaultStorage() : storage;
  if (!targetStorage) {
    return createEmptyProgress();
  }

  try {
    return parseProgress(targetStorage.getItem(PROGRESS_STORAGE_KEY));
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(
  progress: ProgressState,
  storage?: StorageLike | null,
): boolean {
  const targetStorage = storage === undefined ? getDefaultStorage() : storage;
  if (!targetStorage) {
    return false;
  }

  try {
    targetStorage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify(normalizeProgress(progress)),
    );
    return true;
  } catch {
    return false;
  }
}

export function markComplete(progress: ProgressState, dateKey: string): ProgressState {
  const normalized = normalizeProgress(progress);
  if (!isValidDateKey(dateKey) || normalized.completedDates.includes(dateKey)) {
    return normalized;
  }

  return {
    version: 1,
    completedDates: [...normalized.completedDates, dateKey].sort(),
  };
}

export function isComplete(progress: ProgressState, dateKey: string): boolean {
  const normalized = normalizeProgress(progress);
  return isValidDateKey(dateKey) && normalized.completedDates.includes(dateKey);
}

export function calculateStreak(progress: ProgressState, todayKey: string): number {
  if (!isValidDateKey(todayKey)) {
    return 0;
  }

  const completed = new Set(normalizeProgress(progress).completedDates);
  let cursor = todayKey;

  if (!completed.has(cursor)) {
    const yesterday = addDays(todayKey, -1);
    if (!completed.has(yesterday)) {
      return 0;
    }
    cursor = yesterday;
  }

  let streak = 0;
  while (completed.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }

  return streak;
}

export function getRecentCompletedDates(
  progress: ProgressState,
  limit: number = 5,
): string[] {
  if (!Number.isInteger(limit) || limit <= 0) {
    return [];
  }

  return normalizeProgress(progress)
    .completedDates.slice()
    .sort()
    .reverse()
    .slice(0, limit);
}
