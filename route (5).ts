import { NextResponse } from "next/server";
import { addLog } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function POST() {
  await addLog("payment", "Webhook qəbul edildi (demo şlüz)");
  return NextResponse.json({ ok: true });
}
