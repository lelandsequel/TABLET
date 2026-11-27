import { describe, expect, it } from "vitest";
import { phrases } from "../data/phrases";
import { addDays, toDateKey } from "./dateKey";
import { DAILY_EPOCH_KEY, getDailyIndex, selectDailyPhrase } from "./dailyPhrase";

describe("selectDailyPhrase", () => {
  it("returns the same phrase for the same date", () => {
    const first = selectDailyPhrase(phrases, "2025-03-14");

    expect(first).not.toBeNull();
    expect(selectDailyPhrase(phrases, "2025-03-14")).toEqual(first);
  });

  it("returns different phrases for consecutive dates", () => {
    const today = selectDailyPhrase(phrases, "2025-03-14");
    const tomorrow = selectDailyPhrase(phrases, "2025-03-15");

    expect(today).not.toBeNull();
    expect(tomorrow).not.toBeNull();
    expect(today?.id).not.toBe(tomorrow?.id);
  });

  it("does not repeat until the corpus is exhausted", () => {
    const startKey = "2025-06-01";
    const selected = Array.from({ length: phrases.length }, (_, index) =>
      selectDailyPhrase(phrases, addDays(startKey, index)),
    );
    const selectedIds = new Set(selected.map((phrase) => phrase?.id));

    expect(selectedIds.size).toBe(phrases.length);
    expect(selectDailyPhrase(phrases, addDays(startKey, phrases.length))?.id).toBe(
      selected[0]?.id,
    );
  });

  it("uses modulo indexing from the fixed epoch", () => {
    expect(getDailyIndex(30, DAILY_EPOCH_KEY)).toBe(0);
    expect(getDailyIndex(30, addDays(DAILY_EPOCH_KEY, 31))).toBe(1);
    expect(getDailyIndex(30, addDays(DAILY_EPOCH_KEY, -1))).toBe(29);
  });

  it("handles leap-day arithmetic correctly", () => {
    expect(addDays("2024-02-28", 1)).toBe("2024-02-29");
    expect(addDays("2024-02-29", 1)).toBe("2024-03-01");
  });

  it("returns null for invalid dates or an empty corpus", () => {
    expect(selectDailyPhrase(phrases, "2025-02-30")).toBeNull();
    expect(selectDailyPhrase(phrases, "not-a-date")).toBeNull();
    expect(selectDailyPhrase([], "2025-03-01")).toBeNull();
    expect(getDailyIndex(phrases.length, "not-a-date")).toBeNull();
  });

  it("rolls over at local midnight", () => {
    const beforeMidnight = new Date(2025, 0, 5, 23, 59);
    const afterMidnight = new Date(2025, 0, 6, 0, 1);

    expect(toDateKey(beforeMidnight)).toBe("2025-01-05");
    expect(toDateKey(afterMidnight)).toBe("2025-01-06");
    expect(
      selectDailyPhrase(phrases, toDateKey(beforeMidnight))?.id,
    ).not.toBe(selectDailyPhrase(phrases, toDateKey(afterMidnight))?.id);
  });
});
