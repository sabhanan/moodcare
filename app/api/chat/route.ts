import { NextRequest } from "next/server";
import { GeminiError, hasGeminiKey, streamGemini } from "@/lib/gemini";
import { CRISIS_ADDENDUM, CRISIS_MARKER, SYSTEM_PROMPT } from "@/lib/system-prompt";
import { detectCrisis } from "@/lib/crisis-detection";
import { rateLimit } from "@/lib/rate-limit";
import { CRISIS_SENTINEL } from "@/lib/stream-protocol";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_MESSAGES = 20; // hanya riwayat terbaru yang dikirim
const MAX_CHARS = 2000;
const MAX_BODY = 60_000;

const FALLBACK =
  "Maaf, aku lagi susah tersambung sebentar. Coba kirim lagi pesanmu ya. Kalau kamu butuh bantuan sekarang, kontak di bawah ini bisa dihubungi kapan aja.";
const QUOTA =
  "Aku lagi kebanjiran pesan, jadi kuotanya penuh sebentar. Coba lagi satu atau dua menit lagi ya. Kalau kamu butuh bantuan sekarang, kontak di bawah ini bisa dihubungi kapan aja.";
// Dipakai bila model memblokir balasan (biasanya karena topik sensitif). Perlakukan sebagai krisis.
const BLOCKED_REPLY =
  "Aku dengar kamu, dan aku pengen kamu tetap aman. Kamu nggak harus ngadepin ini sendirian. Kalau bisa, kabari satu orang yang kamu percaya sekarang, dan kontak bantuan di bawah ini bisa dihubungi kapan aja.";

type Incoming = { role: "user" | "assistant"; content: string };

function json(message: string, status: number, extra?: HeadersInit) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "Content-Type": "application/json", ...extra },
  });
}

function parseMessages(body: unknown): Incoming[] | null {
  const raw = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(raw) || raw.length === 0) return null;

  // Hanya role + content yang diambil. Tidak ada data identitas yang diteruskan.
  const cleaned: Incoming[] = [];
  for (const m of raw.slice(-MAX_MESSAGES)) {
    if (!m || (m.role !== "user" && m.role !== "assistant") || typeof m.content !== "string") return null;
    const content = m.content.slice(0, MAX_CHARS).trim();
    if (!content) continue;
    cleaned.push({ role: m.role, content });
  }

  // Wajib mulai dari "user" dan bergantian peran.
  while (cleaned.length && cleaned[0].role !== "user") cleaned.shift();
  const merged: Incoming[] = [];
  for (const m of cleaned) {
    const last = merged[merged.length - 1];
    if (last && last.role === m.role) last.content += "\n" + m.content;
    else merged.push({ ...m });
  }
  if (!merged.length || merged[merged.length - 1].role !== "user") return null;
  return merged;
}

export async function POST(req: NextRequest) {
  const limit = Number(process.env.RATE_LIMIT_PER_MINUTE) || 12;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = rateLimit(ip, limit);
  if (!rl.ok) {
    return json("Pelan-pelan dulu ya, kamu terlalu cepat kirim pesan. Coba lagi sebentar.", 429, {
      "Retry-After": String(rl.retryAfterSec),
    });
  }

  const text = await req.text();
  if (text.length > MAX_BODY) return json("Pesan terlalu panjang.", 413);

  let messages: Incoming[] | null = null;
  try {
    messages = parseMessages(JSON.parse(text));
  } catch {
    /* ditangani di bawah */
  }
  if (!messages) return json("Permintaan tidak valid.", 400);

  if (!hasGeminiKey()) {
    return json("Server belum dikonfigurasi (GEMINI_API_KEY belum diisi).", 500);
  }

  const lastUser = messages[messages.length - 1].content;
  const keywordCrisis = detectCrisis(lastUser);
  const system = SYSTEM_PROMPT + (keywordCrisis ? CRISIS_ADDENDUM : "");

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let crisis = keywordCrisis;
      let sentText = false;
      let sentSentinel = false;
      const send = (s: string) => {
        if (!s) return;
        controller.enqueue(encoder.encode(s));
        if (s.startsWith(CRISIS_SENTINEL)) sentSentinel = true;
        if (s.replace(CRISIS_SENTINEL, "").trim()) sentText = true;
      };

      // Bila tidak ada teks sama sekali yang terkirim, kirim pesan pengganti yang ramah.
      const finishWith = (msg: string, forceCrisis: boolean) => {
        if (sentText) return;
        const sentinel = (crisis || forceCrisis) && !sentSentinel ? CRISIS_SENTINEL : "";
        send(sentinel + msg);
      };

      // Buffer sebentar di awal untuk mendeteksi & membuang penanda [[KRISIS]] dari model.
      let head = "";
      let decided = false;
      const decide = () => {
        decided = true;
        if (head.startsWith(CRISIS_MARKER)) {
          crisis = true;
          head = head.slice(CRISIS_MARKER.length).trimStart();
        }
        if (head) send((crisis ? CRISIS_SENTINEL : "") + head);
        head = "";
      };

      let blocked = false;
      try {
        for await (const chunk of streamGemini({ system, messages })) {
          if (chunk.blocked) {
            blocked = true;
            continue;
          }
          if (!chunk.text) continue;
          if (decided) {
            send(chunk.text);
          } else {
            head += chunk.text;
            const m = CRISIS_MARKER;
            if (head.length >= m.length || !m.startsWith(head)) decide();
          }
        }
        if (!decided) decide();
        if (!sentText) finishWith(blocked ? BLOCKED_REPLY : FALLBACK, blocked);
      } catch (err) {
        const status = err instanceof GeminiError ? err.status : 0;
        console.error(`[chat] Gemini error (status ${status}):`, err instanceof Error ? err.message : "unknown");
        finishWith(status === 429 ? QUOTA : FALLBACK, false);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
