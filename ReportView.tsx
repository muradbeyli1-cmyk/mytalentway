import { ReactNode } from "react";
import { RIASEC, THINK, TRAITS } from "@/lib/games-data";
import { FIELDS, Report } from "@/lib/scoring";

export type ReportMeta = { name: string; school?: string; grade?: string; date: string; testName: string };

function Bar({ label, value, color = "#6366f1", sub }: { label: string; value: number; color?: string; sub?: string }) {
  return (
    <div className="mb-3">
      <div className="mb-1 flex justify-between text-sm">
        <span className="font-semibold text-slate-800">{label}</span>
        <span className="font-bold text-slate-600">{value}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-slate-200">
        <div className="h-full rounded-full" style={{ width: `${value}%`, background: color }} />
      </div>
      {sub && <div className="mt-0.5 text-xs text-slate-500">{sub}</div>}
    </div>
  );
}

function Radar({ items, color }: { items: { label: string; v: number }[]; color: string }) {
  const n = items.length;
  const cx = 130;
  const cy = 130;
  const R = 90;
  const pt = (i: number, r: number) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  const poly = (r: number) => items.map((_, i) => pt(i, r).join(",")).join(" ");
  return (
    <svg viewBox="0 0 260 260" className="mx-auto w-full max-w-[280px]">
      {[0.25, 0.5, 0.75, 1].map((k) => (
        <polygon key={k} points={poly(R * k)} fill="none" stroke="#cbd5e1" strokeWidth="1" />
      ))}
      {items.map((_, i) => (
        <line key={i} x1={cx} y1={cy} x2={pt(i, R)[0]} y2={pt(i, R)[1]} stroke="#e2e8f0" />
      ))}
      <polygon points={items.map((it, i) => pt(i, (R * it.v) / 100).join(",")).join(" ")} fill={color} fillOpacity={0.3} stroke={color} strokeWidth="2.5" />
      {items.map((it, i) => {
        const [x, y] = pt(i, R + 22);
        return (
          <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize="11" fontWeight="700" fill="#334155">
            {it.label}
          </text>
        );
      })}
    </svg>
  );
}

function Page({ n, title, kicker, children, meta }: { n: number; title: string; kicker: string; children: ReactNode; meta: ReportMeta }) {
  return (
    <section className="report-page relative overflow-hidden rounded-3xl bg-white p-6 shadow-lg sm:p-10">
      <div className="mb-6 flex items-start justify-between border-b border-slate-200 pb-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-indigo-500">{kicker}</div>
          <h2 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">{title}</h2>
        </div>
        <div className="text-right text-xs text-slate-400">
          <div className="font-bold text-indigo-600">MyTalentWay</div>
          <div>{meta.name}</div>
          <div>Səhifə {n} / 8</div>
        </div>
      </div>
      {children}
    </section>
  );
}

const sLabel = (v: number) => (v >= 70 ? "Yüksək" : v >= 40 ? "Orta" : "Aşağı");

export function buildPages(r: Report, meta: ReportMeta): ReactNode[] {
  const tops = Object.entries(r.riasec).sort((a, b) => b[1] - a[1]);
  const top3 = tops.slice(0, 3).map((t) => RIASEC.find((x) => x.k === t[0])!);
  const weakThink = THINK.map((t) => ({ ...t, v: r.think[t.k] })).sort((a, b) => a.v - b.v)[0];
  const topField = r.fields[0];
  const topFieldKey = r.fields[0]?.k;
  const fieldInfo = topFieldKey ? FIELDS[topFieldKey] : null;

  const pages: ReactNode[] = [];

  pages.push(
    <Page key={1} n={1} kicker="Karyera hesabatı" title="Ümumi xülasə" meta={meta}>
      <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-6 text-white">
        <div className="text-sm opacity-80">{meta.testName}</div>
        <div className="mt-1 text-3xl font-extrabold">{meta.name}</div>
        <div className="mt-1 text-sm opacity-90">
          {meta.school ? `${meta.school} · ` : ""}
          {meta.grade ? `${meta.grade}-cu sinif · ` : ""}
          {meta.date}
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <div className="rounded-xl bg-white/20 px-4 py-2">
            <div className="text-xs opacity-80">Holland kodu</div>
            <div className="text-2xl font-extrabold tracking-widest">{r.code}</div>
          </div>
          <div className="rounded-xl bg-white/20 px-4 py-2">
            <div className="text-xs opacity-80">Əsas istiqamət</div>
            <div className="text-lg font-extrabold">{r.topField}</div>
          </div>
        </div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {[
          ["🎯 Əsas maraqlar", r.summary.topInterests.join(" · ")],
          ["🧠 Güclü düşüncə", r.summary.topThink.join(" · ")],
          ["💎 Başlıca dəyərlər", r.summary.topValues.join(" · ")],
          ["🎒 Güclü fənlər", r.summary.topSubjects.join(" · ")],
        ].map(([a, b]) => (
          <div key={a} className="rounded-2xl border border-slate-200 p-4">
            <div className="text-sm font-bold text-slate-500">{a}</div>
            <div className="mt-1 text-lg font-extrabold text-slate-900">{b}</div>
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-2xl bg-slate-50 p-5">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-slate-900">✔ Etibarlılıq yoxlaması</h3>
          <span className={`rounded-full px-3 py-1 text-sm font-bold ${r.reliability.score >= 80 ? "bg-emerald-100 text-emerald-700" : r.reliability.score >= 60 ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}`}>
            {r.reliability.label} · {r.reliability.score}/100
          </span>
        </div>
        <ul className="mt-3 list-inside list-disc text-sm text-slate-600">
          {r.reliability.notes.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>
      <p className="mt-5 text-xs text-slate-500">Hesabat diaqnoz və qəti qərar deyil — ailə söhbəti üçün bələdçidir.</p>
    </Page>
  );

  pages.push(
    <Page key={2} n={2} kicker="Modul 1 · Maraq Kartları (Holland RIASEC)" title="Maraq profili" meta={meta}>
      <div className="grid items-center gap-6 sm:grid-cols-2">
        <Radar color="#f97316" items={RIASEC.map((x) => ({ label: x.name, v: r.riasec[x.k] }))} />
        <div>
          {RIASEC.map((x) => (
            <Bar key={x.k} label={`${x.k} · ${x.name}`} value={r.riasec[x.k]} color={x.color} />
          ))}
        </div>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {top3.map((t, i) => (
          <div key={t.k} className="rounded-2xl border-2 p-4" style={{ borderColor: t.color }}>
            <div className="text-xs font-bold text-slate-400">#{i + 1}</div>
            <div className="font-extrabold">{t.full}</div>
            <p className="mt-1 text-sm text-slate-600">{t.desc}</p>
          </div>
        ))}
      </div>
    </Page>
  );

  pages.push(
    <Page key={3} n={3} kicker="Modul 2 · Beyin Arenası" title="Düşüncə bacarıqları" meta={meta}>
      {THINK.map((t) => (
        <Bar key={t.k} label={`${t.e} ${t.name} — ${t.game}`} value={r.think[t.k]} color="#0ea5e9" sub={`Səviyyə: ${sLabel(r.think[t.k])}`} />
      ))}
      <div className="mt-4 rounded-2xl bg-sky-50 p-4 text-sm text-sky-900">
        Ən güclü sahə: <b>{THINK.map((t) => ({ n: t.name, v: r.think[t.k] })).sort((a, b) => b.v - a.v)[0].n}</b>. İnkişaf edə biləcək sahə: <b>{weakThink.name}</b>. Bu nəticələr müəyyən gündə oyun performansını göstərir və məşqlə yaxşılaşa bilər.
      </div>
    </Page>
  );

  pages.push(
    <Page key={4} n={4} kicker="Modul 3 · Macəra Yolu (Big Five)" title="Şəxsiyyət profili" meta={meta}>
      <div className="grid gap-5 sm:grid-cols-2">
        {TRAITS.map((t) => (
          <div key={t.k} className="rounded-2xl border border-slate-200 p-4">
            <Bar label={t.name} value={r.persona[t.k]} color="#10b981" />
            <p className="text-sm text-slate-600">{r.persona[t.k] >= 50 ? t.hi : t.lo}</p>
          </div>
        ))}
      </div>
    </Page>
  );

  pages.push(
    <Page key={5} n={5} kicker="Modul 4 · Dəyər Turniri" title="Dəyərlər" meta={meta}>
      <div className="grid gap-x-8 sm:grid-cols-2">
        {[...r.values]
          .sort((a, b) => b.pct - a.pct)
          .map((v, i) => (
            <Bar key={v.k} label={`${i + 1}. ${v.e} ${v.name}`} value={v.pct} color={i < 3 ? "#f59e0b" : "#cbd5e1"} />
          ))}
      </div>
      <p className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
        Ən çox həvəsləndirən dəyərlər: <b>{r.summary.topValues.join(", ")}</b>. Peşə seçərkən bu dəyərlərə cavab verən iş mühiti vacibdir.
      </p>
    </Page>
  );

  pages.push(
    <Page key={6} n={6} kicker="Modul 5 · Fənn Bazarı" title="Fənn mənzərəsi" meta={meta}>
      <div className="overflow-hidden rounded-2xl border border-slate-200">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr>
              <th className="p-3">Fənn</th>
              <th className="p-3">Maraq</th>
              <th className="p-3">Bacarıq (blitz)</th>
            </tr>
          </thead>
          <tbody>
            {r.subjects.map((s) => (
              <tr key={s.k} className="border-t border-slate-100">
                <td className="p-3 font-semibold">{s.e} {s.name}</td>
                <td className="p-3">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200"><div className="h-full bg-fuchsia-500" style={{ width: `${s.interest}%` }} /></div>
                </td>
                <td className="p-3">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200"><div className="h-full bg-violet-500" style={{ width: `${s.skill}%` }} /></div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-slate-500">Maraq — sikkə bölgüsü; bacarıq — fənn blitz-də düzgün cavablar. Fənn seçimi üçün hər ikisinə birlikdə baxın.</p>
    </Page>
  );

  pages.push(
    <Page key={7} n={7} kicker="Profilə uyğun" title="15 peşə nümunəsi" meta={meta}>
      <div className="grid gap-2">
        {r.occupations.map((o, i) => (
          <div key={o.name} className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3">
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white ${i < 3 ? "bg-indigo-600" : "bg-slate-400"}`}>{i + 1}</div>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-slate-900">{o.name} <span className="text-xs font-semibold text-slate-400">· {o.code} · {o.fieldTitle}</span></div>
              <div className="truncate text-xs text-slate-500">{o.desc}</div>
            </div>
            <div className="w-24 shrink-0">
              <div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full bg-indigo-500" style={{ width: `${o.fit}%` }} /></div>
              <div className="text-right text-xs font-bold text-slate-600">{o.fit}%</div>
            </div>
          </div>
        ))}
      </div>
    </Page>
  );

  pages.push(
    <Page key={8} n={8} kicker="Növbəti addımlar" title="Təhsil yolu və valideyn bölməsi" meta={meta}>
      {fieldInfo && (
        <div className="rounded-2xl bg-indigo-50 p-5">
          <div className="text-xs font-bold uppercase text-indigo-500">Ən uyğun istiqamət · {topField.score}%</div>
          <h3 className="text-xl font-extrabold text-indigo-900">{fieldInfo.title}</h3>
          <p className="text-sm text-indigo-900/80">{fieldInfo.text}</p>
          <p className="mt-2 text-sm"><b>Fokus fənlər:</b> {fieldInfo.subjects}</p>
          <p className="text-sm"><b>İxtisas istiqamətləri:</b> {fieldInfo.paths.join(" · ")}</p>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {r.fields.slice(1, 4).map((f) => (
          <span key={f.k} className="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">{f.title} · {f.score}%</span>
        ))}
      </div>
      <div className="mt-5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-5">
        <h3 className="text-lg font-extrabold text-emerald-900">👪 Valideyn üçün: nəticəni övladınızla necə müzakirə etməli</h3>
        <ul className="mt-3 space-y-2 text-sm text-emerald-950">
          <li>• Söhbətə sualla başlayın: «Oyunlarda sənə ən çox nə maraqlı gəldi?» — nəticəni hökm kimi deyil, kəşf kimi təqdim edin.</li>
          <li>• Övladınızın əsas maraqları <b>{r.summary.topInterests.join(", ")}</b>dır. Bu sahələrdə kiçik təcrübə (dərnək, onlayn kurs, könüllülük) təklif edin.</li>
          <li>• Ən güclü düşüncə sahəsi: <b>{r.summary.topThink[0]}</b>. Zəif görünən sahə qüsur deyil — {weakThink.name.toLowerCase()} düşüncəni gündəlik məşqlə inkişaf etdirmək olar.</li>
          <li>• Onu üçün vacib dəyərlər: <b>{r.summary.topValues.join(", ")}</b>. Peşə haqqında danışarkən bu dəyərlərə istinad edin.</li>
          <li>• Peşə siyahısını məhdudlaşdırıcı yox, ilham verən kimi istifadə edin; 2–3 peşəni birlikdə araşdırın, mütəxəssislə görüş təşkil edin.</li>
          <li>• Müqayisə etməyin, tələsik qərar tələb etməyin. Nəticə ildə bir dəfə təkrar baxılmalıdır.</li>
        </ul>
      </div>
    </Page>
  );
  return pages;
}

export default function ReportView({ report, meta }: { report: Report; meta: ReportMeta }) {
  return <div className="space-y-6">{buildPages(report, meta)}</div>;
}
