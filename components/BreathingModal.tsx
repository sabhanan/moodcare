"use client";
import { useEffect, useRef, useState } from "react";

// Latihan 4-7-8: tarik napas 4 detik, tahan 7 detik, hembuskan 8 detik.
const PHASES = [
  { key: "in", label: "Tarik napas", seconds: 4, scale: 1 },
  { key: "hold", label: "Tahan", seconds: 7, scale: 1 },
  { key: "out", label: "Hembuskan pelan", seconds: 8, scale: 0.55 },
] as const;

export function BreathingModal({ onClose }: { onClose: () => void }) {
  const [running, setRunning] = useState(false);
  const [phase, setPhase] = useState(0);
  const [left, setLeft] = useState(0);
  const [cycles, setCycles] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  useEffect(() => {
    if (!running) return;
    setLeft(PHASES[phase].seconds);
    const id = window.setInterval(() => {
      setLeft((s) => {
        if (s > 1) return s - 1;
        setPhase((p) => {
          if (p === PHASES.length - 1) setCycles((c) => c + 1);
          return (p + 1) % PHASES.length;
        });
        return 0;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, phase]);

  const current = PHASES[phase];
  const scale = running ? current.scale : 0.55;
  const duration = running ? (current.key === "hold" ? 0 : current.seconds) : 0.6;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-bg/90 p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="breath-title"
    >
      <div className="w-full max-w-sm text-center">
        <h2 id="breath-title" className="text-xl font-semibold">Napas dulu, yuk</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Latihan 4-7-8: tarik napas 4 detik, tahan 7 detik, hembuskan 8 detik. Kalau pusing, berhenti aja dan napas biasa.
        </p>

        <div className="relative mx-auto my-8 flex h-60 w-60 items-center justify-center" aria-hidden="true">
          <div className="absolute inset-0 rounded-full border border-line" />
          <div
            className="h-full w-full rounded-full bg-accent-soft ring-1 ring-accent/40"
            style={{ transform: `scale(${scale})`, transition: `transform ${duration}s ease-in-out` }}
          />
          <div className="absolute text-center">
            <div className="text-base font-medium">{running ? current.label : "Siap?"}</div>
            {running && <div className="mt-1 text-3xl font-semibold tabular-nums">{left || ""}</div>}
          </div>
        </div>

        <p className="sr-only" aria-live="polite">{running ? `${current.label}, ${left} detik` : ""}</p>
        <p className="mb-5 h-5 text-sm text-muted">{cycles > 0 ? `${cycles} putaran selesai` : ""}</p>

        <div className="flex justify-center gap-3">
          <button
            onClick={() => {
              setPhase(0);
              setRunning((r) => !r);
            }}
            className="min-h-11 rounded-full bg-accent px-6 text-sm font-semibold text-accent-ink hover:opacity-90"
          >
            {running ? "Berhenti" : "Mulai"}
          </button>
          <button
            ref={closeRef}
            onClick={onClose}
            className="min-h-11 rounded-full border border-line px-6 text-sm font-medium hover:bg-warm"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
