import Link from "next/link";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { attempts, tests } from "@/db/schema";
import SiteShell from "@/components/SiteShell";
import ReportView from "@/components/report/ReportView";
import { PrintButton } from "@/components/ClientBits";
import { getCurrentUser } from "@/lib/auth";
import { delayMs, getSettings } from "@/lib/server";
import { Report } from "@/lib/scoring";

export const dynamic = "force-dynamic";

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const [a] = await db.select().from(attempts).where(and(eq(attempts.id, Number(id)), eq(attempts.userId, user.id)));
  if (!a || !a.report) redirect("/cabinet");
  const s = await getSettings();
  const opens = (a.completedAt?.getTime() ?? 0) + delayMs(s);
  if (opens > Date.now()) redirect("/cabinet");
  const [t] = await db.select().from(tests).where(eq(tests.id, a.testId));
  return (
    <SiteShell>
      <style>{`@media print{header,footer,.no-print{display:none!important}.report-page{break-after:page;box-shadow:none!important;border-radius:0!important}body{background:#fff!important}}`}</style>
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link href="/cabinet" className="text-sm font-semibold text-slate-500">← Kabinetə qayıt</Link>
          <PrintButton />
        </div>
        <ReportView
          report={a.report as unknown as Report}
          meta={{
            name: user.fullName,
            school: user.schoolName || undefined,
            grade: user.grade ? String(user.grade) : undefined,
            date: (a.completedAt ?? new Date()).toLocaleDateString("az-AZ"),
            testName: t?.name ?? "",
          }}
        />
      </div>
    </SiteShell>
  );
}
