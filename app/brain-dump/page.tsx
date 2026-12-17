import type { Metadata } from "next";
import Link from "next/link";
import { BrainDump } from "@/components/BrainDump";
import { Logo } from "@/components/Logo";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata: Metadata = { title: "Brain dump — Mood Care" };

export default function BrainDumpPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-xl items-center justify-between px-6 pt-6">
        <Logo />
        <Link href="/chat" className="text-sm text-muted underline underline-offset-4">Ke obrolan</Link>
      </header>
      <main id="main" className="mx-auto w-full max-w-xl flex-1 px-6 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">Brain dump</h1>
        <p className="mb-6 mt-2 text-sm leading-relaxed text-muted">
          Tulis semua yang lagi muter di kepalamu. Di sini nggak ada yang membalas dan nggak ada yang dikirim ke mana pun.
          Tekan &ldquo;Lepaskan&rdquo; kalau sudah, tulisannya akan terhapus.
        </p>
        <BrainDump />
      </main>
      <SiteFooter compact />
    </div>
  );
}
