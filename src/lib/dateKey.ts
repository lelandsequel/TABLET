const DATE_KEY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export const MS_PER_DAY = 86_400_000;

export function toDateKey(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function todayDateKey(now: Date = new Date()): string {
  return toDateKey(now);
}

export function isValidDateKey(value: unknown): value is string {
  if (typeof value !== "string") {
    return false;
  }

  const match = DATE_KEY_PATTERN.exec(value);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const utcDate = new Date(0);
  utcDate.setUTCFullYear(year, month - 1, day);
  utcDate.setUTCHours(0, 0, 0, 0);

  return (
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() === month - 1 &&
    utcDate.getUTCDate() === day
  );
}

export function dayNumberFromDateKey(dateKey: string): number {
  if (!isValidDateKey(dateKey)) {
    throw new RangeError(`Invalid date key: ${dateKey}`);
  }

  const [year, month, day] = dateKey.split("-").map(Number);
  const utcDate = new Date(0);
  utcDate.setUTCFullYear(year, month - 1, day);
  utcDate.setUTCHours(0, 0, 0, 0);

  return Math.floor(utcDate.getTime() / MS_PER_DAY);
}

export function dateKeyFromDayNumber(dayNumber: number): string {
  if (!Number.isInteger(dayNumber)) {
    throw new RangeError(`Invalid day number: ${dayNumber}`);
  }

  const date = new Date(dayNumber * MS_PER_DAY);
  const year = String(date.getUTCFullYear()).padStart(4, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDays(dateKey: string, amount: number): string {
  if (!Number.isInteger(amount)) {
    throw new RangeError(`Invalid day amount: ${amount}`);
  }

  return dateKeyFromDayNumber(dayNumberFromDateKey(dateKey) + amount);
}

export function diffDays(laterDateKey: string, earlierDateKey: string): number {
  return dayNumberFromDateKey(laterDateKey) - dayNumberFromDateKey(earlierDateKey);
}

export function dateKeyToLocalDate(dateKey: string): Date | null {
  if (!isValidDateKey(dateKey)) {
    return null;
  }

  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(year, month - 1, day, 12);
}

export function formatDateKey(
  dateKey: string,
  options: Intl.DateTimeFormatOptions = {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  },
): string {
  const localDate = dateKeyToLocalDate(dateKey);
  if (!localDate) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat(undefined, options).format(localDate);
}
