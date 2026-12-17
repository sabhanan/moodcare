export type Role = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: Role;
  content: string;
  /** true bila balasan ini perlu menampilkan kartu bantuan darurat */
  crisis?: boolean;
};

export type MoodEntry = { date: string; mood: 1 | 2 | 3 | 4 | 5 };
