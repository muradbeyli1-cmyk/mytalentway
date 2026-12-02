import SiteShell from "@/components/SiteShell";
import { getSettings } from "@/lib/server";

export const dynamic = "force-dynamic";

export default async function About() {
  const s = await getSettings();
  const stats = [[s.stat1n, s.stat1l], [s.stat2n, s.stat2l], [s.stat3n, s.stat3l], [s.stat4n, s.stat4l]];
  const vals = [[s.val1t, s.val1x, "🔎"], [s.val2t, s.val2x, "🔒"], [s.val3t, s.val3x, "🎮"]];
  return (
    <SiteShell>
      <section className="bg-gradient-to-br from-indigo-700 to-fuchsia-600 py-16 text-center text-white">
        <h1 className="text-4xl font-extrabold">{s.aboutTitle}</h1>
        <p className="mx-auto mt-3 max-w-2xl px-4 text-lg text-white/85">{s.aboutHero}</p>
      </section>
      <div className="mx-auto max-w-5xl px-4 py-14">
        <h2 className="text-2xl font-extrabold">{s.missionTitle}</h2>
        <p className="mt-3 whitespace-pre-line text-lg text-slate-700">{s.missionText}</p>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {stats.map(([n, l]) => (
            <div key={l} className="rounded-3xl bg-white p-5 text-center shadow">
              <div className="text-4xl font-extrabold text-indigo-600">{n}</div>
              <div className="text-sm text-slate-600">{l}</div>
            </div>
          ))}
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {vals.map(([t, x, e]) => (
            <div key={t} className="rounded-3xl bg-white p-6 shadow">
              <div className="text-3xl">{e}</div>
              <h3 className="mt-2 text-lg font-extrabold">{t}</h3>
              <p className="text-slate-600">{x}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-3xl bg-white p-8 shadow">
          <h2 className="text-2xl font-extrabold">{s.teamTitle}</h2>
          <p className="mt-2 text-slate-600">{s.teamText}</p>
          <div className="mt-5 flex flex-wrap gap-4">
            {["🧑‍⚕️ Psixoloq", "🧑‍🏫 Karyera məsləhətçisi", "🎮 Oyun dizayneri", "👩‍💻 Proqramçı"].map((t) => (
              <span key={t} className="rounded-full bg-indigo-50 px-5 py-2 font-semibold text-indigo-700">{t}</span>
            ))}
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
