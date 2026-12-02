import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { pages } from "@/db/schema";
import SiteShell from "@/components/SiteShell";
import { getSettings } from "@/lib/server";

export const dynamic = "force-dynamic";

export default async function CustomPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await getSettings();
  const [p] = await db.select().from(pages).where(and(eq(pages.slug, slug), eq(pages.active, true)));
  if (!p) notFound();
  return (
    <SiteShell>
      <section className="bg-gradient-to-br from-indigo-700 to-fuchsia-600 py-14 text-center text-white">
        <h1 className="text-4xl font-extrabold">{p.hero || p.title}</h1>
        {p.subtitle && <p className="mx-auto mt-3 max-w-2xl px-4 text-lg text-white/85">{p.subtitle}</p>}
      </section>
      <article className="mx-auto max-w-3xl px-4 py-12">
        <div className="whitespace-pre-line rounded-3xl bg-white p-8 text-slate-700 shadow" dangerouslySetInnerHTML={{ __html: p.content ?? "" }} />
      </article>
    </SiteShell>
  );
}
