import { diffDays, isValidDateKey } from "./dateKey";

export const DAILY_EPOCH_KEY = "2024-01-01";

function positiveModulo(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}

export function getDailyIndex(
  corpusLength: number,
  dateKey: string,
  epochKey: string = DAILY_EPOCH_KEY,
): number | null {
  if (
    !Number.isInteger(corpusLength) ||
    corpusLength <= 0 ||
    !isValidDateKey(dateKey) ||
    !isValidDateKey(epochKey)
  ) {
    return null;
  }

  return positiveModulo(diffDays(dateKey, epochKey), corpusLength);
}

export function selectDailyPhrase<T>(
  corpus: readonly T[],
  dateKey: string,
  epochKey: string = DAILY_EPOCH_KEY,
): T | null {
  const index = getDailyIndex(corpus.length, dateKey, epochKey);
  if (index === null) {
    return null;
  }

  return corpus[index] ?? null;
}
