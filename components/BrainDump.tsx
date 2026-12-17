"use client";
import { useEffect, useState } from "react";
import { STORAGE_KEYS } from "@/config/site";
import { loadJSON, removeKey, saveJSON } from "@/lib/storage";

export function BrainDump() {
  const [text, setText] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [released, setReleased] = useState(false);

  useEffect(() => {
    setText(loadJSON<string>(STORAGE_KEYS.brainDump, ""));
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveJSON(STORAGE_KEYS.brainDump, text);
  }, [text, loaded]);

  const release = () => {
    setText("");
    removeKey(STORAGE_KEYS.brainDump);
    setReleased(true);
  };

  return (
    <div>
      <label htmlFor="dump" className="sr-only">Tulis isi kepalamu</label>
      <textarea
        id="dump"
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setReleased(false);
        }}
        rows={12}
        placeholder="Tulis apa aja. Nggak perlu rapi, nggak perlu masuk akal."
        className="w-full resize-y rounded-2xl border border-line bg-surface p-4 text-[15px] leading-relaxed placeholder:text-muted focus:border-accent focus:outline-none"
      />
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-xs text-muted" aria-live="polite">
          {released ? "Sudah dilepas. Napas dulu sebentar." : "Tersimpan otomatis di perangkatmu saja."}
        </p>
        <button
          onClick={release}
          disabled={!text}
          className="min-h-11 rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink disabled:opacity-40"
        >
          Lepaskan
        </button>
      </div>
    </div>
  );
}
