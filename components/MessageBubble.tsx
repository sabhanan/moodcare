import type { ChatMessage } from "@/lib/types";
import { CrisisCard } from "./CrisisCard";

export function MessageBubble({ message }: { message: ChatMessage }) {
  const mine = message.role === "user";
  return (
    <div className={`mc-fade flex flex-col ${mine ? "items-end" : "items-start"}`}>
      <div
        className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-[15px] leading-relaxed ${
          mine ? "rounded-br-md bg-accent text-accent-ink" : "rounded-bl-md bg-warm text-ink"
        }`}
      >
        <span className="sr-only">{mine ? "Kamu: " : "Mood Care: "}</span>
        {message.content}
      </div>
      {!mine && message.crisis && <CrisisCard />}
    </div>
  );
}
