import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { attempts, tests } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { computeReport, Raw } from "@/lib/scoring";
import { addLog } from "@/lib/server";
import { GradeGroup } from "@/lib/games-data";

export const dynamic = "force-dynamic";

const MODS = ["interest", "think", "persona", "values", "subjects"];

export async function POST(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Daxil olun" }, { status: 401 });
  const [a] = await db.select().from(attempts).where(and(eq(attempts.id, Number(id)), eq(attempts.userId, user.id)));
  if (!a) return NextResponse.json({ error: "Tapılmadı" }, { status: 404 });
  if (a.status === "completed") return NextResponse.json({ error: "Test artıq tamamlanıb" }, { status: 400 });
  const { module, data } = await req.json();
  if (!MODS.includes(module)) return NextResponse.json({ error: "Naməlum modul" }, { status: 400 });
  const raw = { ...(a.raw ?? {}) } as Record<string, unknown>;
  if (raw[module]) return NextResponse.json({ error: "Bu modul artıq tamamlanıb" }, { status: 400 });
  raw[module] = data;
  const complete = MODS.every((m) => raw[m]);
  const [t] = await db.select().from(tests).where(eq(tests.id, a.testId));
  const grade = (t?.gradeGroup ?? "8-9") as GradeGroup;
  const upd: Partial<typeof attempts.$inferInsert> = {
    raw,
    status: complete ? "completed" : "in_progress",
    startedAt: a.startedAt ?? new Date(),
  };
  if (complete) {
    const report = computeReport(raw as Raw, grade);
    upd.report = report as unknown as Record<string, unknown>;
    upd.topField = report.topField;
    upd.completedAt = new Date();
    await addLog("test", `Test tamamlandı: istifadəçi #${user.id}, sahə: ${report.topField}`);
  }
  await db.update(attempts).set(upd).where(eq(attempts.id, a.id));
  return NextResponse.json({ ok: true, completed: complete });
}
