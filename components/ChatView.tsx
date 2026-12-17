"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ChatMessage, MoodEntry } from "@/lib/types";
import { STORAGE_KEYS } from "@/config/site";
import { detectCrisis } from "@/lib/crisis-detection";
import { CRISIS_SENTINEL } from "@/lib/stream-protocol";
import { loadJSON, removeKey, saveJSON, todayKey } from "@/lib/storage";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";
import { BreathingModal } from "./BreathingModal";
import { MoodCheckin } from "./MoodCheckin";
import { Logo } from "./Logo";
import { SiteFooter } from "./SiteFooter";

const GREETING =
  "Hai, aku Mood Care. Di sini kamu boleh cerita apa aja, nggak ada yang dinilai. Hari ini lagi ada yang ngeganjel?";

const CHIPS = [
  { label: "Lagi overthinking", text: "Aku lagi overthinking dan pikiranku nggak mau berhenti." },
  { label: "Lagi sedih", text: "Aku lagi sedih hari ini." },
  { label: "Ngerasa sendirian", text: "Aku lagi ngerasa sendirian." },
  { label: "Cuma pengen ngobrol", text: "Aku cuma pengen ngobrol aja." },
];

const MAX_INPUT = 1500;
const uid = () => Math.random().toString(36).slice(2) + Date.now().toString(36);

export function ChatView() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [mood, setMood] = useState<MoodEntry["mood"] | null>(null);
  const [input, setInput] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [pending, setPending] = useState(false); // menunggu chunk pertama
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [breathing, setBreathing] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const busy = pending || streaming;

  // muat dari localStorage
  useEffect(() => {
    setMessages(loadJSON<ChatMessage[]>(STORAGE_KEYS.chat, []));
    const m = loadJSON<MoodEntry | null>(STORAGE_KEYS.mood, null);
    if (m && m.date === todayKey()) setMood(m.mood);
    setLoaded(true);
  }, []);

  // simpan (hanya setelah selesai streaming agar tidak menulis di tiap chunk)
  useEffect(() => {
    if (loaded && !busy) saveJSON(STORAGE_KEYS.chat, messages);
  }, [messages, loaded, busy]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    endRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "end" });
  }, [messages, pending]);

  // auto-grow textarea
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 140) + "px";
  }, [input]);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      if (!text || busy) return;
      setError(null);
      setInput("");

      const userMsg: ChatMessage = { id: uid(), role: "user", content: text };
      const botId = uid();
      const history = [...messages, userMsg];
      setMessages([...history, { id: botId, role: "assistant", content: "", crisis: detectCrisis(text) }]);
      setPending(true);

      const patchBot = (fn: (m: ChatMessage) => ChatMessage) =>
        setMessages((prev) => prev.map((m) => (m.id === botId ? fn(m) : m)));

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          // hanya role + content yang dikirim
          body: JSON.stringify({ messages: history.map(({ role, content }) => ({ role, content })) }),
        });

        if (!res.ok || !res.body) {
          let msg = "Maaf, ada yang error. Coba lagi sebentar ya.";
          try {
            msg = (await res.json()).error || msg;
          } catch {}
          throw new Error(msg);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let first = true;
        let acc = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          let chunk = decoder.decode(value, { stream: true });
          if (first && chunk) {
            first = false;
            setPending(false);
            setStreaming(true);
            if (chunk.startsWith(CRISIS_SENTINEL)) {
              chunk = chunk.slice(1);
              patchBot((m) => ({ ...m, crisis: true }));
            }
          }
          acc += chunk;
          const snapshot = acc;
          patchBot((m) => ({ ...m, content: snapshot }));
        }
        if (!acc.trim()) throw new Error("Balasannya kosong. Coba kirim lagi ya.");
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Terjadi kesalahan.";
        setError(msg);
        // buang balasan kosong, kecuali perlu menampilkan kartu darurat
        setMessages((prev) => prev.filter((m) => !(m.id === botId && !m.content && !m.crisis)));
        patchBot((m) => (m.crisis && !m.content ? { ...m, content: "Aku di sini bareng kamu. Kontak bantuan ada di bawah ini." } : m));
      } finally {
        setPending(false);
        setStreaming(false);
        inputRef.current?.focus();
      }
    },
    [busy, messages],
  );

  const pickMood = (m: MoodEntry["mood"] | null) => {
    setMood(m);
    if (m) saveJSON(STORAGE_KEYS.mood, { date: todayKey(), mood: m } satisfies MoodEntry);
    else removeKey(STORAGE_KEYS.mood);
  };

  const clearAll = () => {
    removeKey(STORAGE_KEYS.chat);
    removeKey(STORAGE_KEYS.mood);
    removeKey(STORAGE_KEYS.brainDump);
    setMessages([]);
    setMood(null);
    setError(null);
    setConfirmClear(false);
  };

  return (
    <div className="mx-auto flex h-dvh w-full max-w-2xl flex-col">
      <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <Logo />
        <nav aria-label="Menu chat" className="flex items-center gap-1 text-sm">
          <button
            onClick={() => setBreathing(true)}
            className="min-h-10 rounded-full bg-accent-soft px-3.5 font-medium hover:opacity-80"
          >
            Napas dulu
          </button>
          <Link href="/brain-dump" className="flex min-h-10 items-center rounded-full px-3 text-muted hover:text-ink">
            Brain dump
          </Link>
        </nav>
      </header>

      <div
        className="flex-1 overflow-y-auto px-4 py-5"
        role="log"
        aria-live="polite"
        aria-busy={busy}
        aria-label="Percakapan"
      >
        <div className="space-y-4">
          <div className="mc-fade flex flex-col items-start">
            <div className="max-w-[85%] rounded-2xl rounded-bl-md bg-warm px-4 py-2.5 text-[15px] leading-relaxed">
              <span className="sr-only">Mood Care: </span>
              {GREETING}
            </div>
          </div>

          {loaded && messages.length === 0 && (
            <div className="space-y-5">
              <div>
                <MoodCheckin value={mood} onPick={pickMood} />
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Pilihan cepat">
                {CHIPS.map((c) => (
                  <button
                    key={c.label}
                    onClick={() => send(c.text)}
                    className="min-h-11 rounded-full border border-line bg-surface px-4 text-sm hover:bg-accent-soft"
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => (m.content || m.crisis ? <MessageBubble key={m.id} message={m} /> : null))}
          {pending && <TypingIndicator />}

          {error && (
            <p role="alert" className="rounded-xl bg-alert-soft px-3 py-2 text-sm text-alert">
              {error}
            </p>
          )}
          <div ref={endRef} />
        </div>
      </div>

      <div className="border-t border-line bg-bg px-4 pb-3 pt-3">
        {loaded && messages.length > 0 && (
          <div className="mb-2 flex items-center justify-between gap-3">
            <MoodCheckin value={mood} onPick={pickMood} />
            {confirmClear ? (
              <span className="text-xs">
                Hapus semua?{" "}
                <button onClick={clearAll} className="font-semibold text-alert underline underline-offset-4">Ya, hapus</button>{" "}
                <button onClick={() => setConfirmClear(false)} className="underline underline-offset-4">Batal</button>
              </span>
            ) : (
              <button onClick={() => setConfirmClear(true)} className="text-xs text-muted underline underline-offset-4 hover:text-ink">
                Hapus semua obrolan
              </button>
            )}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-end gap-2"
        >
          <label htmlFor="msg" className="sr-only">Tulis pesanmu</label>
          <textarea
            id="msg"
            ref={inputRef}
            rows={1}
            value={input}
            maxLength={MAX_INPUT}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(input);
              }
            }}
            placeholder="Tulis apa aja yang lagi kamu rasain…"
            className="max-h-36 min-h-11 flex-1 resize-none rounded-2xl border border-line bg-surface px-4 py-2.5 text-[15px] placeholder:text-muted focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="min-h-11 rounded-full bg-accent px-5 text-sm font-semibold text-accent-ink transition-opacity disabled:opacity-40"
          >
            Kirim
          </button>
        </form>
        <p className="mt-2 text-center text-[11px] leading-snug text-muted">
          Mood Care bukan layanan medis atau psikologis dan tidak bisa mendiagnosis.{" "}
          <Link href="/bantuan" className="underline underline-offset-4">Butuh bantuan darurat?</Link>
        </p>
      </div>

      {breathing && <BreathingModal onClose={() => setBreathing(false)} />}
    </div>
  );
}
