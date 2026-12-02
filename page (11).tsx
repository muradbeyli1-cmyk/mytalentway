import Link from "next/link";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { attempts, tests } from "@/db/schema";
import SiteShell from "@/components/SiteShell";
import GameRunner from "@/components/games/GameRunner";
import { getCurrentUser } from "@/lib/auth";
import { GradeGroup } from "@/lib/games-data";

export const dynamic = "force-dynamic";

export default async function TestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const [a] = await db.select().from(attempts).where(and(eq(attempts.id, Number(id)), eq(attempts.userId, user.id)));
  if (!a) redirect("/cabinet");
  if (a.status === "completed") redirect(`/cabinet/report/${a.id}`);
  const [t] = await db.select().from(tests).where(eq(tests.id, a.testId));
  return (
    <SiteShell>
      <div className="mx-auto max-w-3xl px-4 py-8">
        <Link href="/cabinet" className="text-sm font-semibold text-slate-500">← Kabinetə qayıt</Link>
        <div className="mt-4">
          <GameRunner attemptId={a.id} grade={(t?.gradeGroup ?? "8-9") as GradeGroup} testName={t?.name ?? "Test"} initialDone={Object.keys(a.raw ?? {})} />
        </div>
      </div>
    </SiteShell>
  );
}
