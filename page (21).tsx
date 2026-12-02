import { asc } from "drizzle-orm";
import { db } from "@/db";
import { faqs } from "@/db/schema";
import SiteShell from "@/components/SiteShell";
import { getSettings } from "@/lib/server";

export const dynamic = "force-dynamic";

export default async function Faq() {
  await getSettings();
  const rows = await db.select().from(faqs).orderBy(asc(faqs.sortOrder), asc(faqs.id));
  const cats = [...new Set(rows.map((r) => r.category || "Ümumi"))];
  return (
    <SiteShell>
      <div className="mx-auto max-w-3xl px-4 py-14">
        <h1 className="text-center text-4xl font-extrabold">Tez-tez verilən suallar</h1>
        {cats.map((c) => (
          <div key={c} className="mt-8">
            <h2 className="mb-3 text-sm font-extrabold uppercase tracking-widest text-indigo-600">{c}</h2>
            <div className="space-y-3">
              {rows.filter((r) => (r.category || "Ümumi") === c).map((f) => (
                <details key={f.id} className="rounded-2xl bg-white p-5 shadow">
                  <summary className="cursor-pointer font-bold">{f.question}</summary>
                  <p className="mt-3 text-slate-600">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
        ))}
      </div>
    </SiteShell>
  );
}
