import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { visits } from "@/db/schema";
import { ensureSeed } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  await ensureSeed();
  const { visitorId, path } = await req.json().catch(() => ({}));
  if (!visitorId || typeof visitorId !== "string" || String(path).startsWith("/admin")) return NextResponse.json({ ok: true });
  const [ex] = await db.select({ id: visits.id }).from(visits).where(eq(visits.visitorId, visitorId)).limit(1);
  await db.insert(visits).values({
    visitorId: visitorId.slice(0, 64),
    path: String(path).slice(0, 200),
    isNew: !ex,
    day: new Date().toISOString().slice(0, 10),
  });
  return NextResponse.json({ ok: true });
}
