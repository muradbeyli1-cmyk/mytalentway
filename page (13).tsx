import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { faqs, tests } from "@/db/schema";
import SiteShell from "@/components/SiteShell";
import SampleCarousel from "@/components/SampleCarousel";
import { BuyButton } from "@/components/ClientBits";
import { buildPages } from "@/components/report/ReportView";
import { getSettings } from "@/lib/server";
import { sampleReport } from "@/lib/sample";
import { MODULES } from "@/lib/games-data";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Home() {
  const s = await getSettings();
  const user = await getCurrentUser();
  const ts = await db.select().from(tests).orderBy(asc(tests.sortOrder));
  const fq = await db.select().from(faqs).orderBy(asc(faqs.sortOrder));
  const pages = buildPages(sampleReport(), { name: "Aysel Məmmədova", school: "Nümunə məktəb", grade: "9", date: "01.01.2026", testName: "8–9-cu siniflər" });
  const visible = ts.filter((t) => t.status !== "disabled");

  return (
    <SiteShell>
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-violet-700 to-fuchsia-600 text-white">
        <div className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <span className="rounded-full bg-white/15 px-4 py-1 text-sm font-bold">🎮 Sual-cavab yox — oyun!</span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight md:text-5xl">{s.heroTitle}</h1>
            <p className="mt-4 text-lg text-white/85">{s.heroSubtitle}</p>
            <ul className="mt-5 space-y-1 text-white/90">
              <li>✔ Vaxt limiti yoxdur</li>
              <li>✔ Test başlamayıbsa pul tam qaytarılır</li>
              <li>✔ Nəticə şəxsi kabinetdə</li>
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#plans" className="rounded-full bg-white px-7 py-3 font-extrabold text-indigo-700 shadow-xl hover:scale-105">Sinfi seçin və başlayın</a>
              <a href="#sample" className="rounded-full border-2 border-white/60 px-7 py-3 font-bold hover:bg-white/10">Nümunə hesabat</a>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {["🃏", "🧠", "🧭", "🏆", "🎒", "🔢", "🔤", "🧩", "🛠️"].map((e, i) => (
              <div key={i} className={`flex aspect-square items-center justify-center rounded-3xl bg-white/15 text-5xl backdrop-blur ${i % 2 ? "translate-y-4" : ""}`}>{e}</div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-3xl font-extrabold">Hesabat sizə nə verir</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {[
            ["🎯", "Maraqlar", "Övladınızı nəyin həqiqətən maraqlandırdığını görürsünüz."],
            ["💪", "Bacarıqlar", "Hansı düşüncə sahələrində güclü olduğunu bilirsiniz."],
            ["🚀", "Potensial", "Ona uyğun ixtisas istiqamətləri və növbəti addımlar."],
          ].map(([e, t, d]) => (
            <div key={t} className="rounded-3xl bg-white p-6 shadow-md">
              <div className="text-4xl">{e}</div>
              <h3 className="mt-3 text-xl font-extrabold">{t}</h3>
              <p className="mt-1 text-slate-600">{d}</p>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-6 max-w-3xl rounded-2xl bg-emerald-50 p-4 text-center text-emerald-900">
          <b>Valideyn üçün ayrıca bölmə.</b> Nəticəni övladınızla necə müzakirə etməli — konkret tövsiyələrlə.
        </p>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[[s.stat1n, s.stat1l], [s.stat2n, s.stat2l], [s.stat3n, s.stat3l], [s.stat4n, s.stat4l]].map(([n, l]) => (
            <div key={l} className="rounded-3xl bg-indigo-600 p-5 text-center text-white">
              <div className="text-4xl font-extrabold">{n}</div>
              <div className="text-sm opacity-90">{l}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-extrabold">Test 5 oyun modulundan ibarətdir</h2>
          <p className="mt-2 text-center text-slate-600">Hər modul övladınızın bir tərəfini ölçür — və hamısı oyundur.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-5">
            {MODULES.map((m) => (
              <div key={m.id} className={`rounded-3xl bg-gradient-to-br ${m.color} p-5 text-white shadow-lg`}>
                <div className="text-xs font-bold opacity-80">Modul {m.n}</div>
                <div className="my-2 text-5xl">{m.e}</div>
                <h3 className="text-lg font-extrabold">{m.name}</h3>
                <p className="text-sm opacity-90">{m.sub}</p>
                <span className="mt-3 inline-block rounded-full bg-white/25 px-3 py-1 text-xs font-bold">{m.method}</span>
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-sm text-slate-500">
            <b>Etibarlılıq yoxlaması:</b> cavabların ardıcıllığı yoxlanılır və hesabatda göstərilir. Hesabat diaqnoz və qəti qərar deyil — ailə söhbəti üçün bələdçidir.
          </p>
        </div>
      </section>

      <section id="sample" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-3xl font-extrabold">Nümunə hesabatla tanış olun</h2>
        <p className="mb-6 mt-2 text-center text-slate-600">Nümunə hesabatın bütün səhifələri. Böyütmək üçün səhifənin üzərinə basın.</p>
        <SampleCarousel pages={pages} />
        <p className="mt-4 text-center text-xs text-slate-400">Nümunədəki ad və məlumatlar uydurmadır.</p>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-extrabold">Necə işləyir</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-4">
            {[
              ["Sinfi seçin", "8–9 və ya 10–11-ci sinif testi."],
              ["Qeydiyyat və ödəniş", "Bank kartı və ya Birbank / ABB Pay."],
              ["Övladınız oynayır", "Vaxt limiti yoxdur, sonra davam etmək olar."],
              ["Hesabat hazırdır", "Kabinetdə açılır, PDF kimi endirilir."],
            ].map(([t, d], i) => (
              <div key={t} className="rounded-3xl border border-slate-200 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-600 text-xl font-extrabold text-white">{i + 1}</div>
                <h3 className="mt-3 text-lg font-extrabold">{t}</h3>
                <p className="text-slate-600">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="plans" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-3xl font-extrabold">Övladınız neçənci sinifdədir?</h2>
        <p className="mt-2 text-center text-slate-600">Hər sinif qrupu üçün ayrıca oyun dəsti. Metodologiya eynidir.</p>
        <div className="mx-auto mt-8 grid max-w-3xl gap-6 md:grid-cols-2">
          {visible.map((t) => {
            const sale = t.status === "active";
            return (
              <div key={t.id} className={`rounded-3xl bg-white p-7 shadow-xl ring-2 ${t.gradeGroup === "10-11" ? "ring-fuchsia-400" : "ring-indigo-400"}`}>
                <h3 className="text-2xl font-extrabold">{t.name}</h3>
                <p className="mt-1 text-sm text-slate-600">{t.description}</p>
                <div className="my-5 flex items-end gap-3">
                  <span className="text-4xl font-extrabold text-indigo-700">{Number(t.promoPrice ?? t.price).toFixed(2)} ₼</span>
                  {t.promoPrice && <span className="text-lg text-slate-400 line-through">{Number(t.price).toFixed(2)} ₼</span>}
                </div>
                <ul className="mb-5 space-y-1 text-sm text-slate-700">
                  <li>✔ PDF hesabat</li>
                  <li>✔ Profilə uyğun 15 peşə</li>
                  <li>✔ Valideyn üçün ayrıca bölmə</li>
                  <li>✔ Tövsiyə olunan təhsil yolu</li>
                  <li>✔ Nəticə test bitən kimi</li>
                  <li>✔ Vaxt limiti yoxdur</li>
                </ul>
                {sale ? user ? <BuyButton testId={t.id} /> : <BuyButton testId={t.id} label="Qeydiyyat və ödəniş" /> : <div className="rounded-full bg-slate-200 px-6 py-3 text-center font-bold text-slate-500">Satış dayandırılıb</div>}
              </div>
            );
          })}
        </div>
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
          {[["🔒", "SSL şifrələmə", "Bütün ödənişlər qorunur"], ["🛡️", "Məlumat satılmır", "Üçüncü tərəflərə verilmir"], ["↩️", "Geri qaytarma", "Test başlamayıbsa tam məbləğ"], ["💬", "Dəstək", "Müraciətlərə 24 saat içində cavab"]].map(([e, t, d]) => (
            <div key={t} className="rounded-2xl bg-white p-4 text-center shadow">
              <div className="text-3xl">{e}</div>
              <div className="font-extrabold">{t}</div>
              <div className="text-xs text-slate-500">{d}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-10">
        <h2 className="text-center text-3xl font-extrabold">Ən çox soruşulanlar</h2>
        <div className="mt-6 space-y-3">
          {fq.map((f) => (
            <details key={f.id} className="group rounded-2xl bg-white p-5 shadow">
              <summary className="cursor-pointer list-none font-bold text-slate-900">{f.question}</summary>
              <p className="mt-3 text-slate-600">{f.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-10">
        <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-fuchsia-600 p-10 text-center text-white">
          <h2 className="text-3xl font-extrabold">Doğru seçim üçün övladınız öz maraq və bacarıqlarını oyunla kəşf etsin.</h2>
          <p className="mt-3 opacity-90">Test 8–11-ci sinif şagirdləri üçündür. Hesabat test bitən kimi şəxsi kabinetinizdə açılır.</p>
          <a href="#plans" className="mt-6 inline-block rounded-full bg-white px-8 py-3 font-extrabold text-indigo-700">Sinfi seçin və başlayın</a>
        </div>
      </section>
    </SiteShell>
  );
}
