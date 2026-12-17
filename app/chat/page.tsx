import type { Metadata } from "next";
import { ChatView } from "@/components/ChatView";

export const metadata: Metadata = { title: "Ngobrol — Mood Care" };

export default function ChatPage() {
  return (
    <main id="main">
      <ChatView />
    </main>
  );
}
