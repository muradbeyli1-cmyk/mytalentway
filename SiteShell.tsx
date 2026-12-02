import Link from "next/link";
import { ReactNode } from "react";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { banners, pages } from "@/db/schema";
import { getSettings } from "@/lib/server";
import { getCurrentUser } from "@/lib/auth";

export default async function SiteShell({ children }: { children: ReactNode }) {
  const s = await getSettings();
  const user = await getCurrentUser();
  const bn = await db.select().from(banners).where(eq(banners.active, true));
  const extra = await db.select().from(pages).where(eq(pages.active, true));
  return (
    <div className="flex min-h-screen flex-col">
      {bn.length > 0 && (
        <div className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-4 py-2 text-center text-sm font-semibold text-white">
          {bn.map((b) => (
            <span key={b.id} className="mx-3 inline-block">
              🎉 {b.link ? <Link href={b.link} className="underline">{b.title}</Link> : b.title}
              {b.text ? ` — ${b.text}` : ""}
            </span>
          ))}
        </div>
      )}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2 text-xl font-extrabold text-indigo-700">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-fuchsia-500 text-white">🎮</span>
            {s.siteName}
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-semibold text-slate-600 md:flex">
            <Link href="/" className="hover:text-indigo-600">{s.navHome}</Link>
            <Link href="/about" className="hover:text-indigo-600">{s.navAbout}</Link>
            <Link href="/faq" className="hover:text-indigo-600">{s.navFaq}</Link>
            <Link href="/contact" className="hover:text-indigo-600">{s.navContact}</Link>
            {extra.map((p) => (
              <Link key={p.id} href={`/p/${p.slug}`} className="hover:text-indigo-600">{p.title}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <Link href="/cabinet" className="rounded-full bg-indigo-600 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-700">Kabinet</Link>
            ) : (
              <>
                <Link href="/login" className="rounded-full px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-100">Daxil ol</Link>
                <Link href="/register" className="rounded-full bg-indigo-600 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-700">Qeydiyyat</Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="mt-16 bg-slate-900 text-slate-300">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm">
          <div>
            <div className="text-lg font-extrabold text-white">🎮 {s.siteName}</div>
            <div className="text-slate-400">© {new Date().getFullYear()} · Oyun əsaslı peşəyönümü platforması</div>
          </div>
          <div className="flex flex-wrap gap-5 font-semibold">
            <Link href="/about" className="hover:text-white">{s.navAbout}</Link>
            <Link href="/contact" className="hover:text-white">{s.navContact}</Link>
            <Link href="/faq" className="hover:text-white">{s.navFaq}</Link>
            <Link href="/privacy" className="hover:text-white">Məxfilik siyasəti</Link>
            <Link href="/terms" className="hover:text-white">İstifadə şərtləri</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
