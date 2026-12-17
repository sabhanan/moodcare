import Link from "next/link";

export function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2 font-semibold tracking-tight" aria-label="Mood Care, ke beranda">
      <span aria-hidden className="inline-block h-3 w-3 rounded-full bg-accent" />
      <span>Mood Care</span>
    </Link>
  );
}
