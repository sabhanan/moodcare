// Klien Gemini (Google AI Studio) memakai REST + streaming SSE. Hanya dipakai di server.
// Tanpa SDK tambahan, jadi lebih sedikit paket yang bisa bermasalah saat npm install.

const BASE = process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com";

// "gemini-flash-latest" = alias ke model Flash terbaru. Ganti lewat GEMINI_MODEL di .env.local
// bila model ini tidak tersedia untuk akunmu (lihat daftar model di https://aistudio.google.com).
export const MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";

export const hasGeminiKey = () => Boolean(process.env.GEMINI_API_KEY);

export class GeminiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export type GeminiChunk = { text?: string; blocked?: boolean };

const BLOCKING_FINISH = new Set(["SAFETY", "PROHIBITED_CONTENT", "BLOCKLIST", "SPII"]);

type Msg = { role: "user" | "assistant"; content: string };

function* parseEvent(raw: string): Generator<GeminiChunk> {
  const data = raw
    .split("\n")
    .filter((l) => l.startsWith("data:"))
    .map((l) => l.slice(5).trim())
    .join("");
  if (!data) return;

  let json: any;
  try {
    json = JSON.parse(data);
  } catch {
    return;
  }

  if (json?.promptFeedback?.blockReason) yield { blocked: true };

  const cand = json?.candidates?.[0];
  for (const p of cand?.content?.parts ?? []) {
    if (typeof p?.text === "string" && !p.thought) yield { text: p.text };
  }
  if (cand?.finishReason && BLOCKING_FINISH.has(cand.finishReason)) yield { blocked: true };
}

export async function* streamGemini(opts: { system: string; messages: Msg[] }): AsyncGenerator<GeminiChunk> {
  const res = await fetch(`${BASE}/v1beta/models/${encodeURIComponent(MODEL)}:streamGenerateContent?alt=sse`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": process.env.GEMINI_API_KEY ?? "",
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: opts.system }] },
      contents: opts.messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })),
      generationConfig: { maxOutputTokens: 2048, temperature: 0.8 },
    }),
  });

  if (!res.ok || !res.body) {
    let detail = "";
    try {
      detail = (await res.json())?.error?.message ?? "";
    } catch {
      /* abaikan */
    }
    throw new GeminiError(res.status, String(detail).slice(0, 300));
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
    let idx: number;
    while ((idx = buffer.indexOf("\n\n")) !== -1) {
      const raw = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);
      yield* parseEvent(raw);
    }
  }
  if (buffer.trim()) yield* parseEvent(buffer);
}
