import Link from "next/link";
import { redirect } from "next/navigation";
import { and, asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { attempts, payments, tests } from "@/db/schema";
import SiteShell from "@/components/SiteShell";
import { BuyButton, LogoutButton, RefundButton } from "@/components/ClientBits";
import { getCurrentUser } from "@/lib/auth";
import { delayMs, getSettings } from "@/lib/server";

export const dynamic = "force-dynamic";

export default async function Cabinet({ searchParams }: { searchParams: Promise<{ paid?: string }> }) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const s = await getSettings();
  const pays = await db
    .select({ p: payments, t: tests })
    .from(payments)
    .innerJoin(tests, eq(tests.id, payments.testId))
    .where(and(eq(payments.userId, user.id)))
    .orderBy(desc(payments.createdAt));
  const ats = await db.select().from(attempts).where(eq(attempts.userId, user.id));
  const catalog = await db.select().from(tests).where(eq(tests.status, "active")).orderBy(asc(tests.sortOrder));
  const delay = delayMs(s);

  return (
    <SiteShell>
      <div className="mx-auto max-w-4xl px-4 py-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold">Şəxsi kabinet</h1>
            <p className="text-slate-600">{user.fullName} · {user.email}</p>
          </div>
          <LogoutButton />
        </div>
        {sp.paid && <p className="mt-4 rounded-2xl bg-emerald-100 p-4 font-semibold text-emerald-800">✔ Ödəniş uğurla tamamlandı! Oyuna başlaya bilərsiniz.</p>}

        <h2 className="mb-3 mt-8 text-xl font-extrabold">Testlərim</h2>
        {pays.filter((x) => x.p.status === "paid").length === 0 && <p className="rounded-2xl bg-white p-6 text-slate-500 shadow">Hələ test almamısınız.</p>}
        <div className="grid gap-4">
          {pays
            .filter((x) => x.p.status === "paid")
            .map(({ p, t }) => {
              const a = ats.find((x) => x.paymentId === p.id);
              const opensAt = a?.completedAt ? new Date(a.completedAt.getTime() + delay) : null;
              const ready = opensAt ? opensAt.getTime() <= Date.now() : false;
              return (
                <div key={p.id} className="rounded-3xl bg-white p-6 shadow-md">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-lg font-extrabold">🎮 {t.name}</h3>
                      <p className="text-xs text-slate-500">
                        {new Date(p.createdAt).toLocaleDateString("az-AZ")} · {p.isFree ? "Pulsuz dostup" : `${p.amount} ₼`} · {p.ref}
                      </p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${a?.status === "completed" ? "bg-emerald-100 text-emerald-700" : a?.status === "in_progress" ? "bg-amber-100 text-amber-700" : "bg-slate-100 text-slate-600"}`}>
                      {a?.status === "completed" ? "Tamamlanıb" : a?.status === "in_progress" ? "Davam edir" : "Başlanmayıb"}
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    {a && a.status !== "completed" && (
                      <Link href={`/cabinet/test/${a.id}`} className="rounded-full bg-indigo-600 px-6 py-2.5 font-bold text-white hover:bg-indigo-700">
                        {a.status === "new" ? "🎮 Oyuna başla" : "▶ Davam et"}
                      </Link>
                    )}
                    {a?.status === "completed" &&
                      (ready ? (
                        <Link href={`/cabinet/report/${a.id}`} className="rounded-full bg-emerald-600 px-6 py-2.5 font-bold text-white hover:bg-emerald-700">📄 Hesabata bax</Link>
                      ) : (
                        <span className="text-sm font-semibold text-amber-700">⏳ Hesabat {opensAt?.toLocaleString("az-AZ")} tarixində açılacaq</span>
                      ))}
                    {a?.status === "new" && !p.isFree && <RefundButton paymentId={p.id} />}
                  </div>
                </div>
              );
            })}
        </div>

        {pays.some((x) => x.p.status === "pending") && (
          <>
            <h2 className="mb-3 mt-8 text-xl font-extrabold">Gözləyən sifarişlər</h2>
            {pays.filter((x) => x.p.status === "pending").map(({ p, t }) => (
              <div key={p.id} className="mb-2 flex items-center justify-between rounded-2xl bg-white p-4 shadow">
                <span className="font-semibold">{t.name} · {p.amount} ₼</span>
                <Link href={`/cabinet/checkout/${p.ref}`} className="font-bold text-indigo-600">Ödənişə keç →</Link>
              </div>
            ))}
          </>
        )}

        <h2 className="mb-3 mt-8 text-xl font-extrabold">Yeni test al</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {catalog.map((t) => (
            <div key={t.id} className="rounded-3xl bg-white p-5 shadow">
              <div className="font-extrabold">{t.name}</div>
              <div className="mb-3 text-2xl font-extrabold text-indigo-700">{Number(t.promoPrice ?? t.price).toFixed(2)} ₼</div>
              <BuyButton testId={t.id} label="Satın al" />
            </div>
          ))}
        </div>
      </div>
    </SiteShell>
  );
}
