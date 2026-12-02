import SiteShell from "@/components/SiteShell";
import { getSettings } from "@/lib/server";

export const dynamic = "force-dynamic";

export default async function Privacy() {
  const s = await getSettings();
  return (
    <SiteShell>
      <article className="mx-auto max-w-3xl px-4 py-14">
        <h1 className="text-4xl font-extrabold">{s.privacyTitle}</h1>
        <div className="mt-6 whitespace-pre-line rounded-3xl bg-white p-8 text-slate-700 shadow">{s.privacyBody}</div>
      </article>
    </SiteShell>
  );
}
