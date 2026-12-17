import Link from "next/link";
import { SITE } from "@/config/site";

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  return (
    <footer className="px-6 pb-6 pt-4 text-xs leading-relaxed text-muted">
      <div className="mx-auto max-w-xl">
        {!compact && <p>{SITE.disclaimer}</p>}
        <p className={compact ? "" : "mt-2"}>
          <Link href="/bantuan" className="font-medium text-ink underline underline-offset-4">
            Butuh bantuan darurat? Lihat kontak di sini
          </Link>
          <span aria-hidden> · </span>
          <Link href="/privasi" className="underline underline-offset-4">Privasi</Link>
        </p>
      </div>
    </footer>
  );
}
