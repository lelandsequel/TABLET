import { describe, expect, it } from "vitest";
import {
  PROGRESS_STORAGE_KEY,
  calculateStreak,
  createEmptyProgress,
  getRecentCompletedDates,
  isComplete,
  loadProgress,
  markComplete,
  normalizeProgress,
  parseProgress,
  saveProgress,
  type ProgressState,
  type StorageLike,
} from "./progress";

class MemoryStorage implements StorageLike {
  private values = new Map<string, string>();

  getItem(key: string): string | null {
    return this.values.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}

function progressWith(completedDates: string[]): ProgressState {
  return {
    version: 1,
    completedDates,
  };
}

describe("progress persistence", () => {
  it("returns empty progress for malformed stored data", () => {
    expect(parseProgress("not json")).toEqual(createEmptyProgress());
    expect(parseProgress(null)).toEqual(createEmptyProgress());
    expect(parseProgress(JSON.stringify(["2025-02-01"]))).toEqual(createEmptyProgress());
    expect(parseProgress(JSON.stringify({ completedDates: "2025-02-01" }))).toEqual(
      createEmptyProgress(),
    );
  });

  it("drops invalid dates, removes duplicates, and sorts valid completions", () => {
    const normalized = normalizeProgress({
      version: 1,
      completedDates: [
        "2025-02-02",
        "bad-date",
        "2025-02-01",
        "2025-02-02",
        "2025-02-30",
      ],
    });

    expect(normalized.completedDates).toEqual(["2025-02-01", "2025-02-02"]);
  });

  it("saves and reloads completion state", () => {
    const storage = new MemoryStorage();
    const progress = markComplete(createEmptyProgress(), "2025-03-01");

    expect(saveProgress(progress, storage)).toBe(true);
    expect(storage.getItem(PROGRESS_STORAGE_KEY)).toContain("2025-03-01");
    expect(loadProgress(storage)).toEqual(progress);
    expect(isComplete(loadProgress(storage), "2025-03-01")).toBe(true);
  });

  it("does not throw when storage is unavailable or fails", () => {
    const brokenStorage: StorageLike = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };

    expect(loadProgress(brokenStorage)).toEqual(createEmptyProgress());
    expect(saveProgress(createEmptyProgress(), brokenStorage)).toBe(false);
    expect(loadProgress(null)).toEqual(createEmptyProgress());
  });

  it("marks completion immutably and ignores invalid dates", () => {
    const original = createEmptyProgress();
    const completed = markComplete(original, "2025-03-02");
    const invalid = markComplete(completed, "2025-02-30");

    expect(original.completedDates).toEqual([]);
    expect(completed.completedDates).toEqual(["2025-03-02"]);
    expect(invalid.completedDates).toEqual(["2025-03-02"]);
  });
});

describe("calculateStreak", () => {
  it("counts consecutive completions ending today", () => {
    const progress = progressWith(["2025-04-01", "2025-04-02", "2025-04-03"]);

    expect(calculateStreak(progress, "2025-04-03")).toBe(3);
  });

  it("keeps the current streak visible while today is still incomplete", () => {
    const progress = progressWith(["2025-04-01", "2025-04-02"]);

    expect(calculateStreak(progress, "2025-04-03")).toBe(2);
  });

  it("returns zero when yesterday was missed", () => {
    const progress = progressWith(["2025-04-01"]);

    expect(calculateStreak(progress, "2025-04-03")).toBe(0);
  });

  it("breaks the streak at gaps in the completion history", () => {
    const progress = progressWith(["2025-04-01", "2025-04-03"]);

    expect(calculateStreak(progress, "2025-04-03")).toBe(1);
  });

  it("counts consecutive days across a year boundary", () => {
    const progress = progressWith(["2024-12-30", "2024-12-31", "2025-01-01"]);

    expect(calculateStreak(progress, "2025-01-01")).toBe(3);
  });

  it("handles invalid input without throwing", () => {
    expect(calculateStreak(progressWith(["bad-date"]), "2025-04-03")).toBe(0);
    expect(calculateStreak(progressWith(["2025-04-03"]), "bad-date")).toBe(0);
  });
});

describe("getRecentCompletedDates", () => {
  it("returns valid completions in reverse chronological order", () => {
    const progress = progressWith([
      "2025-04-02",
      "bad-date",
      "2025-04-04",
      "2025-04-01",
      "2025-04-03",
    ]);

    expect(getRecentCompletedDates(progress, 3)).toEqual([
      "2025-04-04",
      "2025-04-03",
      "2025-04-02",
    ]);
    expect(getRecentCompletedDates(progress, 0)).toEqual([]);
  });
});
