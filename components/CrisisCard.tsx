import Link from "next/link";
import { HELPLINES } from "@/config/helplines";

export function CrisisCard() {
  const featured = HELPLINES.filter((h) => h.featured);
  return (
    <section
      aria-labelledby="crisis-title"
      className="mc-fade mt-3 rounded-2xl border border-alert/40 bg-alert-soft p-4"
    >
      <h2 id="crisis-title" className="text-sm font-semibold text-alert">
        Kamu nggak harus ngadepin ini sendirian
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-ink">
        Kalau kamu lagi dalam bahaya sekarang, hubungi layanan di bawah atau minta orang terdekat menemanimu.
      </p>
      <ul className="mt-3 space-y-2">
        {featured.map((h) => (
          <li key={h.id} className="flex items-center justify-between gap-3 rounded-xl bg-surface px-3 py-2.5">
            <span className="text-sm">{h.name}</span>
            {h.tel ? (
              <a
                href={`tel:${h.tel}`}
                className="shrink-0 rounded-full bg-alert px-3.5 py-1.5 text-sm font-semibold text-bg"
                aria-label={`Telepon ${h.name} di ${h.telLabel}`}
              >
                {h.telLabel}
              </a>
            ) : (
              <a
                href={h.url}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 text-sm font-semibold text-alert underline underline-offset-4"
              >
                Buka situs
              </a>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm text-ink">
        Kalau bisa, kabari satu orang yang kamu percaya sekarang.{" "}
        <Link href="/bantuan" className="font-medium underline underline-offset-4">
          Lihat semua kontak
        </Link>
      </p>
    </section>
  );
}
