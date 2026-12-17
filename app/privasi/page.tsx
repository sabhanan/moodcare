import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = { title: "Privasi — Mood Care" };

const ITEMS = [
  { t: "Riwayat obrolan ada di perangkatmu", d: "Percakapan, mood check-in, dan brain dump disimpan di localStorage browser kamu. Kami tidak punya database dan tidak ada akun atau login." },
  { t: "Yang dikirim ke AI", d: "Saat kamu mengirim pesan, isi percakapan (pesan kamu dan balasan sebelumnya) dikirim lewat server kami ke Google Gemini API supaya AI bisa membalas. Google punya ketentuan sendiri soal data di layanannya, jadi baca ketentuan layanan Google AI bila kamu ingin tahu detailnya. Kami tidak mengirim nama, email, atau data identitas apa pun. Karena itu, sebaiknya jangan menulis data pribadi sensitif seperti nomor KTP atau alamat lengkap." },
  { t: "Yang tidak dikirim", d: "Mood check-in dan tulisan di Brain dump tidak pernah dikirim ke mana pun." },
  { t: "Kamu yang pegang kendali", d: "Tombol “Hapus semua obrolan” di halaman chat menghapus riwayat, mood, dan brain dump dari perangkatmu. Membersihkan data browser juga akan menghapusnya." },
  { t: "Perangkat bersama", d: "Karena riwayat tersimpan di browser, orang lain yang memakai perangkat yang sama bisa melihatnya. Hapus obrolan kalau kamu berbagi perangkat." },
];

export default function PrivasiPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-xl items-center justify-between px-6 pt-6">
        <Logo />
        <Link href="/chat" className="text-sm text-muted underline underline-offset-4">Ke obrolan</Link>
      </header>
      <main id="main" className="mx-auto w-full max-w-xl flex-1 px-6 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">Privasi</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">Singkat dan jujur soal bagaimana data kamu diperlakukan.</p>
        <dl className="mt-6 space-y-5">
          {ITEMS.map((i) => (
            <div key={i.t} className="border-l-2 border-line pl-4">
              <dt className="text-[15px] font-semibold">{i.t}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-muted">{i.d}</dd>
            </div>
          ))}
        </dl>
      </main>
      <SiteFooter />
    </div>
  );
}
