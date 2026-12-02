import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import crypto from "crypto";
import { db } from "@/db";
import { attempts, payments, tests } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { addLog } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Daxil olun" }, { status: 401 });
  const b = await req.json().catch(() => ({}));

  if (b.action === "create") {
    const [t] = await db.select().from(tests).where(eq(tests.id, Number(b.testId)));
    if (!t || t.status !== "active") return NextResponse.json({ error: "Bu test satışda deyil" }, { status: 400 });
    const amount = t.promoPrice ?? t.price;
    const ref = "TW-" + crypto.randomBytes(6).toString("hex").toUpperCase();
    await db.insert(payments).values({
      ref,
      userId: user.id,
      testId: t.id,
      amount,
      standardPrice: t.price,
      promoPrice: t.promoPrice,
      status: "pending",
    });
    await addLog("payment", `Sifariş açıldı ${ref} (${amount} ₼), istifadəçi #${user.id}`);
    return NextResponse.json({ ok: true, ref });
  }

  if (b.action === "pay") {
    const [p] = await db.select().from(payments).where(and(eq(payments.ref, String(b.ref)), eq(payments.userId, user.id)));
    if (!p) return NextResponse.json({ error: "Sifariş tapılmadı" }, { status: 404 });
    if (p.status === "paid") return NextResponse.json({ ok: true });
    const method = b.method === "birbank" ? "birbank" : "card";
    if (b.outcome === "fail") {
      await db.update(payments).set({ status: "failed", method }).where(eq(payments.id, p.id));
      await addLog("payment", `Ödəniş rədd edildi ${p.ref}`, "warn");
      return NextResponse.json({ error: "Ödəniş bank tərəfindən rədd edildi" }, { status: 402 });
    }
    if (method === "card") {
      const num = String(b.card || "").replace(/\s/g, "");
      if (!/^\d{16}$/.test(num)) return NextResponse.json({ error: "Kart nömrəsi 16 rəqəm olmalıdır" }, { status: 400 });
    }
    await db.update(payments).set({ status: "paid", method }).where(eq(payments.id, p.id));
    const [ex] = await db.select({ id: attempts.id }).from(attempts).where(eq(attempts.paymentId, p.id));
    if (!ex) await db.insert(attempts).values({ userId: user.id, testId: p.testId, paymentId: p.id });
    await addLog("payment", `Ödəniş uğurlu ${p.ref} (${p.amount} ₼, ${method})`);
    return NextResponse.json({ ok: true });
  }

  if (b.action === "refund") {
    const [p] = await db.select().from(payments).where(and(eq(payments.id, Number(b.paymentId)), eq(payments.userId, user.id)));
    if (!p || p.status !== "paid" || p.isFree) return NextResponse.json({ error: "Geri qaytarma mümkün deyil" }, { status: 400 });
    const [a] = await db.select().from(attempts).where(eq(attempts.paymentId, p.id));
    if (a && a.status !== "new") return NextResponse.json({ error: "Test başladıldığı üçün geri qaytarma mümkün deyil" }, { status: 400 });
    if (a) await db.delete(attempts).where(eq(attempts.id, a.id));
    await db.update(payments).set({ status: "refunded", refunded: true }).where(eq(payments.id, p.id));
    await addLog("payment", `Geri qaytarma ${p.ref}`);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Naməlum əməliyyat" }, { status: 400 });
}
