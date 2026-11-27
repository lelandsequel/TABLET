interface EmptyStateProps {
  title?: string;
  message?: string;
}

export default function EmptyState({
  title = "No card is available today",
  message = "The phrase library could not provide a valid card for this date. Add valid phrases and reload the app.",
}: EmptyStateProps) {
  return (
    <section className="empty-state" role="status" aria-labelledby="empty-state-heading">
      <p className="eyebrow">Tablet</p>
      <h2 id="empty-state-heading">{title}</h2>
      <p>{message}</p>
    </section>
  );
}
