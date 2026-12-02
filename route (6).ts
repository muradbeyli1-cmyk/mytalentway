import { NextRequest, NextResponse } from "next/server";
import { eq, ilike } from "drizzle-orm";
import { db } from "@/db";
import { users, regFields, schools, staff } from "@/db/schema";
import { clearSession, hashPassword, setSession, verifyPassword } from "@/lib/auth";
import { addLog } from "@/lib/server";
import { ensureSeed } from "@/lib/seed";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  await ensureSeed();
  const body = await req.json().catch(() => ({}));
  const action = body.action as string;

  if (action === "logout") {
    await clearSession("user");
    return NextResponse.json({ ok: true });
  }

  if (action === "admin-logout") {
    await clearSession("admin");
    return NextResponse.json({ ok: true });
  }

  if (action === "admin-login") {
    const [s] = await db.select().from(staff).where(eq(staff.login, String(body.login || "").trim()));
    if (!s || s.status !== "active" || !verifyPassword(String(body.password || ""), s.passwordHash)) {
      await addLog("admin", `Uğursuz admin giriş cəhdi: ${body.login}`, "warn");
      return NextResponse.json({ error: "Login və ya parol yanlışdır" }, { status: 401 });
    }
    await setSession("admin", s.id);
    await addLog("admin", `Admin giriş: ${s.login}`);
    return NextResponse.json({ ok: true });
  }

  if (action === "login") {
    const email = String(body.email || "").trim().toLowerCase();
    const [u] = await db.select().from(users).where(eq(users.email, email));
    if (!u || !verifyPassword(String(body.password || ""), u.passwordHash)) {
      await addLog("auth", `Uğursuz giriş: ${email}`, "warn");
      return NextResponse.json({ error: "E-mail və ya parol yanlışdır" }, { status: 401 });
    }
    if (u.status === "deleted") return NextResponse.json({ error: "Bu hesab silinib" }, { status: 403 });
    if (u.status !== "active") return NextResponse.json({ error: "Hesab deaktiv edilib" }, { status: 403 });
    await setSession("user", u.id);
    await addLog("auth", `Giriş: ${email}`);
    return NextResponse.json({ ok: true });
  }

  if (action === "register") {
    const fields = await db.select().from(regFields);
    const v = body.values as Record<string, string>;
    for (const f of fields) {
      if (f.visible && f.required && !String(v[f.key] ?? "").trim()) {
        return NextResponse.json({ error: `«${f.label}» sahəsi məcburidir` }, { status: 400 });
      }
    }
    const email = String(v.email || "").trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "E-mail düzgün deyil" }, { status: 400 });
    const pw = String(v.password || "");
    if (pw.length < 6) return NextResponse.json({ error: "Parol ən azı 6 simvol olmalıdır" }, { status: 400 });
    if (!body.consent) return NextResponse.json({ error: "Valideyn razılığı təsdiqlənməlidir" }, { status: 400 });
    const [ex] = await db.select({ id: users.id }).from(users).where(eq(users.email, email));
    if (ex) return NextResponse.json({ error: "Bu e-mail artıq qeydiyyatdan keçib" }, { status: 409 });
    const grade = Number(v.grade) || null;
    if (grade && (grade < 8 || grade > 11)) return NextResponse.json({ error: "Test yalnız 8–11-ci siniflər üçündür" }, { status: 400 });
    const schoolName = String(v.school || "").trim();
    let schoolId: number | null = null;
    if (schoolName) {
      const [sc] = await db.select().from(schools).where(ilike(schools.name, schoolName));
      schoolId = sc?.id ?? null;
    }
    const known = new Set(["fullName", "fatherName", "email", "password", "phone", "birthDate", "grade", "school"]);
    const extra: Record<string, string> = {};
    for (const [k, val] of Object.entries(v)) if (!known.has(k)) extra[k] = String(val);
    const [u] = await db
      .insert(users)
      .values({
        email,
        passwordHash: hashPassword(pw),
        fullName: String(v.fullName || "").trim(),
        fatherName: String(v.fatherName || "").trim(),
        phone: String(v.phone || "").trim(),
        birthDate: String(v.birthDate || ""),
        grade,
        schoolId,
        schoolName,
        extra,
        consentAt: new Date(),
      })
      .returning();
    await setSession("user", u.id);
    await addLog("register", `Yeni qeydiyyat: ${email}`);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Naməlum əməliyyat" }, { status: 400 });
}
