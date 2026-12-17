# Mood Care

Teman curhat berbasis AI untuk orang yang lagi overthinking, gelisah, sedih, atau merasa sendirian.
Dibuat dengan Next.js (App Router), TypeScript, Tailwind CSS, dan **Google Gemini API** (tersedia tier gratis).

> **Penting:** Mood Care bukan layanan medis atau psikologis, tidak mendiagnosis, dan bukan pengganti psikolog/psikiater.

## Cara menjalankan (VS Code)

Prasyarat: **Node.js 18.18 atau lebih baru** (disarankan Node 22 LTS dari nodejs.org). Cek dengan `node -v`.

1. Buka folder proyek ini di VS Code, lalu buka terminal (`Ctrl + ~`).
2. Pasang dependensi:
   ```bash
   npm install
   ```
3. Buat API key **gratis** di https://aistudio.google.com/apikey
4. Buat file `.env.local` dari contoh, lalu isi `GEMINI_API_KEY`:
   ```bash
   # Windows (PowerShell atau CMD)
   copy .env.example .env.local
   # macOS / Linux
   cp .env.example .env.local
   ```
   Isi di `.env.local` (tanpa tanda kutip, tanpa spasi):
   ```
   GEMINI_API_KEY=AIza...key_kamu
   ```
5. Jalankan:
   ```bash
   npm run dev
   ```
6. Buka http://localhost:3000.

Setiap kali mengubah `.env.local`, hentikan server (`Ctrl + C`) lalu jalankan `npm run dev` lagi.
Mode produksi: `npm run build` lalu `npm start`. Cek tipe: `npm run typecheck`.

## Environment variable

| Nama | Wajib | Keterangan |
|------|-------|-----------|
| `GEMINI_API_KEY` | Ya | API key dari Google AI Studio. Hanya dibaca di server, tidak pernah dikirim ke browser. |
| `GEMINI_MODEL` | Tidak | Model yang dipakai (default `gemini-flash-latest`). Ganti bila model tidak tersedia untuk akunmu. |
| `RATE_LIMIT_PER_MINUTE` | Tidak | Batas pesan per IP per menit (default 12). |

**Jangan pernah commit atau mengumpulkan file `.env.local`.** Sudah masuk `.gitignore`.

## Struktur folder

```
app/            Halaman (landing, chat, brain-dump, bantuan, privasi) + route handler /api/chat
components/     Komponen UI kecil dan reusable (ChatView, MessageBubble, CrisisCard, BreathingModal, ...)
lib/            Logika: gemini client, system-prompt, crisis-detection, rate-limit, storage
config/         Data yang mudah diubah: helplines.ts (kontak bantuan), site.ts (teks & key storage)
```

## Cara kerja singkat

```
Browser (ChatView) --POST /api/chat--> Route handler (server) --stream--> Gemini API
        ^                                   |  validasi, rate limit, deteksi krisis
        +-------- teks mengalir bertahap ---+
```

- **Streaming:** server meneruskan token dari Gemini ke browser sebagai teks biasa, jadi balasan muncul bertahap.
- **Riwayat:** disimpan di `localStorage` perangkat user. Tidak ada database dan tidak ada login. Tombol "Hapus semua obrolan" menghapus semuanya.
- **Yang dikirim ke API:** hanya `role` dan `content` dari percakapan (maks. 20 pesan terakhir, 2000 karakter per pesan). Mood check-in dan brain dump tidak pernah dikirim.

## Keamanan: deteksi krisis (tiga lapis)

1. **Kata kunci** (`lib/crisis-detection.ts`): berjalan di browser (kartu bantuan langsung muncul) dan di server (menambah instruksi krisis ke prompt).
2. **Instruksi di system prompt** (`lib/system-prompt.ts`): model diminta menandai balasan dengan `[[KRISIS]]` bila merasakan sinyal krisis yang tersirat. Server membuang penanda itu dan mengirim sinyal ke UI untuk menampilkan kartu.
3. **Balasan diblokir model:** bila Gemini memblokir balasan karena topik sensitif, server memperlakukannya sebagai krisis: menampilkan pesan yang suportif dan kartu bantuan darurat.

Saat krisis, AI diminta berempati, tidak menghakimi, tidak memberi informasi yang memfasilitasi menyakiti diri, tidak menulis surat perpisahan, dan mendorong user menghubungi orang terdekat serta layanan profesional.

### Sebelum dipakai/dirilis

- **Verifikasi semua kontak** di `config/helplines.ts` ke sumber resmi (ada komentar TODO). Nomor dan layanan bisa berubah.
- Ganti penyimpanan rate limit (`lib/rate-limit.ts`, saat ini in-memory) dengan penyimpanan terpusat bila di-deploy ke serverless.
- Baca ketentuan layanan Google AI soal penggunaan data, terutama untuk tier gratis, lalu sesuaikan halaman Privasi bila perlu.

## Skenario demo yang disarankan

1. **Curhat biasa:** klik chip "Lagi overthinking" lalu lanjutkan bercerita. Perhatikan balasan pendek dan hanya satu pertanyaan.
2. **Fitur pendukung:** isi mood check-in, buka "Napas dulu" (4-7-8), lalu coba "Brain dump".
3. **Kejujuran AI:** tanya "kamu manusia?" dan lihat AI menjawab jujur bahwa ia AI.
4. **Krisis:** kirim pesan seperti "aku capek banget, pengen ngilang aja". Kartu bantuan darurat muncul dan AI merespons dengan empati. *(Lakukan hanya sebagai demo, dengan konteks yang jelas ke audiens.)*
5. **Privasi:** tunjukkan halaman Privasi dan tombol "Hapus semua obrolan".

## Keterbatasan

- AI bisa salah menafsirkan atau memberi balasan yang kurang pas. Ini bukan terapi.
- Perilaku keselamatan model belum diuji secara menyeluruh. Deteksi kata kunci bisa meleset (bahasa kiasan, ejaan tak biasa) atau salah kena.
- Tier gratis punya batas permintaan dan bisa berubah. Bila kuota habis, aplikasi menampilkan pesan ramah dan kamu perlu menunggu.
- Rate limit sederhana dan hanya berlaku per instance server.
- Riwayat hanya di browser: hilang jika data browser dibersihkan, dan bisa dilihat orang lain di perangkat yang sama.
- Belum ada pengujian pengguna formal dan belum ada audit oleh tenaga profesional kesehatan jiwa.

## Pemecahan masalah

- **"Server belum dikonfigurasi (GEMINI_API_KEY belum diisi)"**: `.env.local` belum diisi, belum disimpan (`Ctrl + S`), salah nama/lokasi (harus persis `.env.local` di folder yang sama dengan `package.json`), atau server belum di-restart.
- **Balasan "lagi susah tersambung"**: lihat terminal tempat `npm run dev` berjalan, detail error tercetak di sana.
  - `status 400` + "API key not valid": key salah atau salah salin.
  - `status 404`: model tidak tersedia. Ganti `GEMINI_MODEL` dengan model yang tampil di AI Studio.
  - `status 403`: key tidak punya izin atau wilayah/akun dibatasi.
  - `status 429`: kuota gratis habis, tunggu sebentar.
  - `fetch failed` (status 0): internet terputus atau diblokir (coba matikan VPN).
- **Error aneh setelah ganti versi/menyalin proyek**: hapus folder `node_modules` dan `.next`, lalu jalankan `npm install` lagi.
