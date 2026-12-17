import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORY_LABEL, HELPLINES } from "@/config/helplines";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = { title: "Bantuan Profesional — Mood Care" };

export default function BantuanPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-xl items-center justify-between px-6 pt-6">
        <Logo />
        <Link href="/chat" className="text-sm text-muted underline underline-offset-4">Ke obrolan</Link>
      </header>
      <main id="main" className="mx-auto w-full max-w-xl flex-1 px-6 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">Bantuan Profesional</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Ngobrol sama AI bisa bantu, tapi kadang kamu butuh orang sungguhan yang terlatih. Menghubungi mereka bukan tanda kamu lemah.
        </p>

        <p className="mt-5 rounded-2xl bg-alert-soft p-4 text-sm leading-relaxed">
          <strong className="font-semibold">Kalau kamu dalam bahaya sekarang</strong>, telepon{" "}
          <a href="tel:112" className="font-semibold underline underline-offset-4">112</a> atau minta orang di dekatmu menemani.
        </p>

        <ul className="mt-6 space-y-3">
          {HELPLINES.map((h) => (
            <li key={h.id} className="rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-[15px] font-semibold">{h.name}</h2>
                <span className="shrink-0 rounded-full bg-warm px-2.5 py-0.5 text-xs text-muted">{CATEGORY_LABEL[h.category]}</span>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-muted">{h.description}</p>
              <div className="mt-3 flex flex-wrap gap-3 text-sm">
                {h.tel && (
                  <a href={`tel:${h.tel}`} className="font-semibold text-accent underline underline-offset-4" aria-label={`Telepon ${h.name} di ${h.telLabel}`}>
                    Telepon {h.telLabel}
                  </a>
                )}
                {h.url && (
                  <a href={h.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent underline underline-offset-4">
                    Buka situs<span className="sr-only"> (tab baru)</span>
                  </a>
                )}
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-6 text-xs leading-relaxed text-muted">
          Kontak bisa berubah. Kalau ada yang tidak tersambung, cek situs resminya atau tanya ke puskesmas/rumah sakit terdekat.
        </p>
      </main>
      <SiteFooter compact />
    </div>
  );
}
