import { formatDateKey } from "../lib/dateKey";

export interface ArchiveEntry {
  dateKey: string;
  phrase: string;
  translation: string;
  language: string;
}

interface StreakPanelProps {
  streak: number;
  completedToday: boolean;
  entries: ArchiveEntry[];
}

export default function StreakPanel({
  streak,
  completedToday,
  entries,
}: StreakPanelProps) {
  return (
    <aside className="streak-panel" aria-labelledby="streak-heading">
      <div className="streak-summary">
        <h2 id="streak-heading" className="panel-kicker">
          Practice streak
        </h2>
        <div className="streak-count">
          <strong>{streak}</strong>
          <span>{streak === 1 ? "day" : "days"}</span>
        </div>
        <p className="streak-status" role="status">
          {completedToday
            ? "Today’s card is complete."
            : "Today’s card is waiting."}
        </p>
      </div>

      <div className="archive-block">
        <h3>Recent cards</h3>
        {entries.length > 0 ? (
          <ol className="archive-list">
            {entries.map((entry) => (
              <li key={entry.dateKey}>
                <time dateTime={entry.dateKey}>
                  {formatDateKey(entry.dateKey, { month: "short", day: "numeric" })}
                </time>
                <div>
                  <span lang={entry.language}>{entry.phrase}</span>
                  <small>{entry.translation}</small>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <p className="archive-empty">
            Complete today’s card and it will start your archive.
          </p>
        )}
      </div>
    </aside>
  );
}
