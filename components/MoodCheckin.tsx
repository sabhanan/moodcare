"use client";
import type { MoodEntry } from "@/lib/types";

export const MOODS: { value: MoodEntry["mood"]; emoji: string; label: string }[] = [
  { value: 1, emoji: "😞", label: "Berat banget" },
  { value: 2, emoji: "😕", label: "Kurang baik" },
  { value: 3, emoji: "😐", label: "Biasa aja" },
  { value: 4, emoji: "🙂", label: "Lumayan baik" },
  { value: 5, emoji: "😊", label: "Baik" },
];

export function MoodCheckin({
  value,
  onPick,
}: {
  value: MoodEntry["mood"] | null;
  onPick: (m: MoodEntry["mood"] | null) => void;
}) {
  if (value) {
    const m = MOODS.find((x) => x.value === value)!;
    return (
      <p className="text-xs text-muted">
        Mood hari ini: <span aria-hidden>{m.emoji}</span> {m.label}{" "}
        <button onClick={() => onPick(null)} className="underline underline-offset-4">ubah</button>
      </p>
    );
  }
  return (
    <fieldset className="mc-fade">
      <legend className="text-sm text-muted">Hari ini rasanya gimana? (opsional)</legend>
      <div className="mt-2 flex gap-2">
        {MOODS.map((m) => (
          <button
            key={m.value}
            onClick={() => onPick(m.value)}
            aria-label={m.label}
            title={m.label}
            className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-surface text-2xl transition-colors hover:bg-accent-soft"
          >
            {m.emoji}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
