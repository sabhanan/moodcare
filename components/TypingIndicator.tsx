export function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-1 py-2" role="status" aria-label="Mood Care sedang mengetik">
      {[0, 0.2, 0.4].map((d) => (
        <span key={d} className="mc-dot h-2 w-2 rounded-full bg-muted" style={{ animationDelay: `${d}s` }} />
      ))}
    </div>
  );
}
