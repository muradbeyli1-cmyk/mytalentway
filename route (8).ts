import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { messages } from "@/db/schema";
import { addLog } from "@/lib/server";
import { ensureSeed } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  await ensureSeed();
  const b = await req.json().catch(() => ({}));
  if (!b.name || !b.email || !b.body) return NextResponse.json({ error: "Ad, e-mail və mesaj məcburidir" }, { status: 400 });
  await db.insert(messages).values({
    direction: "inbox",
    name: String(b.name).slice(0, 200),
    email: String(b.email).slice(0, 200),
    phone: String(b.phone || "").slice(0, 50),
    topic: String(b.topic || "Ümumi").slice(0, 100),
    body: String(b.body).slice(0, 4000),
  });
  await addLog("contact", `Yeni müraciət: ${b.email}`);
  return NextResponse.json({ ok: true });
}
