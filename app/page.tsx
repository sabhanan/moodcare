import Link from "next/link";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";

const POINTS = [
  { title: "Tanpa judgement", text: "Ceritain apa aja, nggak ada yang dinilai." },
  { title: "Privat", text: "Riwayat obrolan cuma tersimpan di perangkatmu." },
  { title: "Kapan aja", text: "Jam 3 pagi pun boleh. Aku selalu ada." },
];

export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto w-full max-w-xl px-6 pt-6">
        <Logo />
      </header>

      <main id="main" className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-6 py-10">
        <h1 className="mc-fade text-4xl font-semibold leading-[1.15] tracking-tight sm:text-5xl">
          Lagi banyak pikiran? Cerita aja dulu.
        </h1>
        <p className="mc-fade mt-5 max-w-md text-lg leading-relaxed text-muted" style={{ animationDelay: ".1s" }}>
          Mood Care itu teman ngobrol yang tenang buat kamu yang lagi overthinking, sedih, atau ngerasa sendirian.
        </p>

        <div className="mc-fade mt-8" style={{ animationDelay: ".2s" }}>
          <Link
            href="/chat"
            className="inline-flex min-h-12 items-center rounded-full bg-accent px-7 text-base font-semibold text-accent-ink transition-opacity hover:opacity-90"
          >
            Mulai ngobrol
          </Link>
        </div>

        <ul className="mt-12 grid gap-5 sm:grid-cols-3">
          {POINTS.map((p) => (
            <li key={p.title} className="border-l-2 border-line pl-4">
              <h2 className="text-sm font-semibold">{p.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted">{p.text}</p>
            </li>
          ))}
        </ul>
      </main>

      <SiteFooter />
    </div>
  );
}
