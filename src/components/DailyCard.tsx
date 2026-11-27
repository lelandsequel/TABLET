import { useEffect, useState } from "react";
import type { Phrase } from "../data/phrases";
import { dateKeyToLocalDate, formatDateKey } from "../lib/dateKey";

interface DailyCardProps {
  phrase: Phrase;
  dateKey: string;
  completed: boolean;
  onMarkComplete: () => void;
}

export default function DailyCard({
  phrase,
  dateKey,
  completed,
  onMarkComplete,
}: DailyCardProps) {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setRevealed(false);
  }, [dateKey, phrase.id]);

  const localDate = dateKeyToLocalDate(dateKey);
  const tabDay = localDate ? String(localDate.getDate()).padStart(2, "0") : "--";
  const tabMonth = localDate
    ? new Intl.DateTimeFormat(undefined, { month: "short" }).format(localDate)
    : "---";

  return (
    <section className="daily-card" aria-labelledby="today-eyebrow today-heading">
      <div className="date-tab" aria-hidden="true">
        <span>{tabMonth}</span>
        <strong>{tabDay}</strong>
      </div>

      <div className="daily-card-content">
        <div className="card-topline">
          <p id="today-eyebrow" className="eyebrow">Today’s Spanish</p>
          <div className="meta-chips">
            <span>{phrase.partOfSpeech}</span>
            <span>{phrase.difficulty}</span>
          </div>
        </div>

        <p className="card-date">{formatDateKey(dateKey)}</p>
        <h2 id="today-heading" lang={phrase.language}>
          {phrase.phrase}
        </h2>

        <p className="pronunciation">
          <span>Pronunciation</span>
          {phrase.pronunciation}
        </p>

        <div className="example-block">
          <p className="example-label">In context</p>
          <blockquote lang={phrase.language}>{phrase.example}</blockquote>
          <p id="example-translation" className="example-translation" hidden={!revealed}>
            {phrase.exampleTranslation}
          </p>
        </div>

        <div id="meaning-panel" className="meaning-panel" hidden={!revealed}>
          <p className="meaning-label">Meaning</p>
          <p className="translation">{phrase.translation}</p>
        </div>

        <div className="card-actions">
          <button
            type="button"
            className="button button-secondary"
            onClick={() => setRevealed((current) => !current)}
            aria-expanded={revealed}
            aria-controls="meaning-panel example-translation"
          >
            {revealed ? "Hide meaning" : "Reveal meaning"}
          </button>
          <button
            type="button"
            className="button button-primary"
            onClick={onMarkComplete}
            disabled={completed}
          >
            {completed ? "Learned today" : "Mark as learned"}
          </button>
        </div>

        <p className="completion-note" aria-live="polite">
          {completed
            ? "Completed. Tomorrow brings a new card."
            : "Reveal the meaning, practice it aloud, then mark it learned."}
        </p>
      </div>
    </section>
  );
}
