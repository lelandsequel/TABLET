import { useEffect, useMemo, useState } from "react";
import DailyCard from "./components/DailyCard";
import EmptyState from "./components/EmptyState";
import StreakPanel, { type ArchiveEntry } from "./components/StreakPanel";
import { phrases } from "./data/phrases";
import { todayDateKey } from "./lib/dateKey";
import { selectDailyPhrase } from "./lib/dailyPhrase";
import {
  calculateStreak,
  getRecentCompletedDates,
  isComplete,
  loadProgress,
  markComplete,
  saveProgress,
  type ProgressState,
} from "./lib/progress";

export default function App() {
  const [dateKey, setDateKey] = useState(() => todayDateKey());
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());

  useEffect(() => {
    let timeoutId = 0;

    const scheduleNextRefresh = () => {
      const now = new Date();
      const justAfterMidnight = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() + 1,
        0,
        0,
        1,
      );

      timeoutId = window.setTimeout(
        () => {
          setDateKey(todayDateKey());
          scheduleNextRefresh();
        },
        Math.max(1_000, justAfterMidnight.getTime() - now.getTime()),
      );
    };

    const refreshDate = () => setDateKey(todayDateKey());

    scheduleNextRefresh();
    window.addEventListener("focus", refreshDate);
    document.addEventListener("visibilitychange", refreshDate);

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener("focus", refreshDate);
      document.removeEventListener("visibilitychange", refreshDate);
    };
  }, []);

  const phrase = useMemo(() => selectDailyPhrase(phrases, dateKey), [dateKey]);
  const completedToday = isComplete(progress, dateKey);
  const streak = useMemo(() => calculateStreak(progress, dateKey), [progress, dateKey]);

  const archiveEntries = useMemo<ArchiveEntry[]>(() => {
    return getRecentCompletedDates(progress, 4).flatMap((completedDateKey) => {
      const archivedPhrase = selectDailyPhrase(phrases, completedDateKey);
      if (!archivedPhrase) {
        return [];
      }

      return [
        {
          dateKey: completedDateKey,
          phrase: archivedPhrase.phrase,
          translation: archivedPhrase.translation,
          language: archivedPhrase.language,
        },
      ];
    });
  }, [progress]);

  const handleMarkComplete = () => {
    const nextProgress = markComplete(progress, dateKey);
    setProgress(nextProgress);
    saveProgress(nextProgress);
  };

  return (
    <main className="app-shell">
      <header className="hero">
        <div className="hero-text">
          <p className="eyebrow">Tablet · Daily Spanish</p>
          <h1>One small phrase, every day.</h1>
          <p>
            A pocket-sized Spanish ritual: one useful card each morning, a hidden
            meaning to check yourself, and a streak that rewards showing up.
          </p>
        </div>
        <div className="hero-stamp" aria-hidden="true">
          <span>ES</span>
          <i />
          <span>EN</span>
        </div>
      </header>

      <div className="content-grid">
        {phrase ? (
          <DailyCard
            phrase={phrase}
            dateKey={dateKey}
            completed={completedToday}
            onMarkComplete={handleMarkComplete}
          />
        ) : (
          <EmptyState />
        )}
        <StreakPanel
          streak={streak}
          completedToday={completedToday}
          entries={archiveEntries}
        />
      </div>

      <footer className="site-footer">
        <p>Progress stays private in this browser.</p>
      </footer>
    </main>
  );
}
