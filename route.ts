import { NextRequest, NextResponse } from "next/server";
import { and, asc, desc, eq, gte, ilike, inArray, lte, or, sql, SQL } from "drizzle-orm";
import crypto from "crypto";
import { db } from "@/db";
import { attempts, banners, faqs, logs, messages, pages, payments, regFields, roles, schools, settings, staff, tests, users, visits } from "@/db/schema";
import { getCurrentStaff, hashPassword, verifyPassword } from "@/lib/auth";
import { addLog, getSettings, setSetting } from "@/lib/server";
import { SETTING_FIELDS, SYSTEM_DEFAULTS } from "@/lib/content";
import { SECTIONS } from "@/lib/sections";

export const dynamic = "force-dynamic";

const PREFIX: Record<string, string> = {
  dashboard: "dashboard",
  tests: "tests",
  reports: "reports",
  banners: "banners",
  users: "users",
  fields: "fields",
  schools: "schools",
  deleted: "deleted",
  contact: "contact",
  inbox: "inbox",
  gateways: "gateways",
  settings: "settings",
  faqs: "settings",
  pages: "pages",
  logs: "logs",
  staff: "staff",
  roles: "staff",
};

const READS = new Set(["list", "get", "view"]);
type B = Record<string, unknown>;
const str = (v: unknown) => (v === undefined || v === null ? "" : String(v));

function dateRange(col: Parameters<typeof gte>[0], from?: unknown, to?: unknown): SQL[] {
  const out: SQL[] = [];
  if (from) out.push(gte(col, new Date(str(from) + "T00:00:00")));
  if (to) out.push(lte(col, new Date(str(to) + "T23:59:59")));
  return out;
}

export async function POST(req: NextRequest) {
  const me = await getCurrentStaff();
  if (!me) return NextResponse.json({ error: "Giriş tələb olunur" }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as B;
  const action = str(b.action);
  const [prefix, verb] = action.split(".");

  if (action === "me.password") {
    const [s] = await db.select().from(staff).where(eq(staff.id, me.id));
    const np = str(b.newPassword);
    if (!verifyPassword(str(b.current), s.passwordHash)) return NextResponse.json({ error: "Cari parol yanlışdır" }, { status: 400 });
    if (np.length < 8 || np.length > 20) return NextResponse.json({ error: "Parol 8–20 simvol olmalıdır" }, { status: 400 });
    await db.update(staff).set({ passwordHash: hashPassword(np) }).where(eq(staff.id, me.id));
    await addLog("admin", `${me.login} parolunu dəyişdi`);
    return NextResponse.json({ ok: true });
  }

  const section = PREFIX[prefix];
  if (!section) return NextResponse.json({ error: "Naməlum əməliyyat" }, { status: 400 });
  const perm = me.perms[section];
  const isRead = READS.has(verb) || prefix === "reports";
  if (!perm || (!isRead && perm !== "edit")) return NextResponse.json({ error: "İcazə yoxdur" }, { status: 403 });

  const scope = me.schoolIds.length ? me.schoolIds : null;

  try {
    // ---------------- DASHBOARD
    if (action === "dashboard.get") {
      const vc: SQL[] = dateRange(visits.createdAt, b.from, b.to);
      const vw = vc.length ? and(...vc) : undefined;
      const [tot] = await db.select({ n: sql<number>`count(*)::int`, u: sql<number>`count(distinct ${visits.visitorId})::int` }).from(visits).where(vw);
      const byDay = await db
        .select({
          day: visits.day,
          total: sql<number>`count(*)::int`,
          unique: sql<number>`count(distinct ${visits.visitorId})::int`,
          fresh: sql<number>`count(*) filter (where ${visits.isNew})::int`,
        })
        .from(visits)
        .where(vw)
        .groupBy(visits.day)
        .orderBy(desc(visits.day))
        .limit(120);
      const [reg] = await db.select({ n: sql<number>`count(*)::int` }).from(users).where(ne(users.status, "deleted"));
      const [bn] = await db.select({ n: sql<number>`count(*)::int` }).from(banners);
      const [sales] = await db
        .select({ n: sql<number>`count(*) filter (where ${payments.status}='paid' and not ${payments.isFree})::int`, rev: sql<string>`coalesce(sum(${payments.amount}) filter (where ${payments.status}='paid' and not ${payments.isFree}),0)`, free: sql<number>`count(*) filter (where ${payments.isFree} and ${payments.status}='paid')::int` })
        .from(payments);
      const [done] = await db.select({ n: sql<number>`count(*)::int` }).from(attempts).where(eq(attempts.status, "completed"));
      const ts = await db.select().from(tests).orderBy(asc(tests.sortOrder));
      return NextResponse.json({
        stats: { visits: tot.n, unique: tot.u, registrations: reg.n, tests: ts.length, games: 5, banners: bn.n },
        byDay: byDay.map((d) => ({ ...d, returning: Math.max(0, d.total - d.fresh) })),
        sales: { total: sales.n, revenue: Number(sales.rev), free: sales.free, completed: done.n },
        tests: ts,
      });
    }

    // ---------------- TESTS
    if (action === "tests.list") return NextResponse.json({ rows: await db.select().from(tests).orderBy(asc(tests.sortOrder)) });
    if (action === "tests.save") {
      const v = { name: str(b.name), gradeGroup: str(b.gradeGroup) || "8-9", description: str(b.description), price: str(b.price) || "0", promoPrice: str(b.promoPrice) ? str(b.promoPrice) : null, status: str(b.status) || "active", sortOrder: Number(b.sortOrder) || 0 };
      if (!v.name) return NextResponse.json({ error: "Ad məcburidir" }, { status: 400 });
      if (b.id) await db.update(tests).set(v).where(eq(tests.id, Number(b.id)));
      else await db.insert(tests).values({ ...v, slug: v.gradeGroup + "-" + crypto.randomBytes(2).toString("hex") });
      await addLog("admin", `${me.login}: test saxlandı (${v.name}, ${v.price} ₼, ${v.status})`);
      return NextResponse.json({ ok: true });
    }

    // ---------------- REPORTS
    if (action === "reports.users") {
      const w: SQL[] = [ne(users.status, "deleted"), ...dateRange(users.createdAt, b.from, b.to)];
      if (scope) w.push(inArray(users.schoolId, scope));
      if (b.birth) w.push(eq(users.birthDate, str(b.birth)));
      const rows = await db
        .select({ u: users, n: sql<number>`(select count(*)::int from payments p where p.user_id=users.id and p.status='paid')`, sum: sql<string>`(select coalesce(sum(p.amount),0) from payments p where p.user_id=users.id and p.status='paid')` })
        .from(users)
        .where(and(...w))
        .orderBy(desc(users.createdAt));
      return NextResponse.json({ rows: rows.map((r) => ({ id: r.u.id, name: `${r.u.fullName} ${r.u.fatherName ?? ""}`.trim(), email: r.u.email, phone: r.u.phone, birth: r.u.birthDate, school: r.u.schoolName, buys: r.n, sum: Number(r.sum), date: r.u.createdAt, status: r.u.status })) });
    }
    if (action === "reports.sales") {
      const w: SQL[] = [...dateRange(payments.createdAt, b.from, b.to)];
      if (b.testId) w.push(eq(payments.testId, Number(b.testId)));
      if (b.method) w.push(eq(payments.method, str(b.method)));
      if (scope) w.push(inArray(users.schoolId, scope));
      const rows = await db
        .select({ p: payments, u: users, t: tests })
        .from(payments)
        .innerJoin(users, eq(users.id, payments.userId))
        .innerJoin(tests, eq(tests.id, payments.testId))
        .where(w.length ? and(...w) : undefined)
        .orderBy(desc(payments.createdAt));
      return NextResponse.json({
        rows: rows.map(({ p, u, t }) => ({ id: p.id, uid: u.id, user: u.fullName, login: u.email, date: p.createdAt, phone: u.phone, birth: u.birthDate, school: u.schoolName, test: t.name, kind: p.isFree ? "Pulsuz" : p.method, amount: Number(p.amount), standard: Number(p.standardPrice), promo: p.promoPrice ? Number(p.promoPrice) : null, note: p.freeReason, status: p.status, refund: p.refunded ? "Bəli" : "—", account: u.status })),
      });
    }
    if (action === "reports.results") {
      const w: SQL[] = [eq(attempts.status, "completed"), ...dateRange(attempts.completedAt, b.from, b.to)];
      if (b.testId) w.push(eq(attempts.testId, Number(b.testId)));
      if (scope) w.push(inArray(users.schoolId, scope));
      const rows = await db
        .select({ f: attempts.topField, n: sql<number>`count(*)::int` })
        .from(attempts)
        .innerJoin(users, eq(users.id, attempts.userId))
        .where(and(...w))
        .groupBy(attempts.topField)
        .orderBy(desc(sql`count(*)`));
      const total = rows.reduce((a, r) => a + r.n, 0);
      return NextResponse.json({ total, rows: rows.map((r) => ({ field: r.f ?? "—", n: r.n, pct: total ? Math.round((r.n / total) * 1000) / 10 : 0 })) });
    }
    if (action === "reports.inbox" || action === "reports.outbox") {
      const dir = action === "reports.inbox" ? "inbox" : "outbox";
      const w: SQL[] = [eq(messages.direction, dir), ...dateRange(messages.createdAt, b.from, b.to)];
      const rows = await db.select().from(messages).where(and(...w)).orderBy(desc(messages.createdAt));
      const replies = await db.select({ pid: messages.parentId, n: sql<number>`count(*)::int` }).from(messages).where(eq(messages.direction, "outbox")).groupBy(messages.parentId);
      const parents = await db.select({ id: messages.id, topic: messages.topic }).from(messages).where(eq(messages.direction, "inbox"));
      return NextResponse.json({ rows: rows.map((m) => ({ ...m, replies: replies.find((r) => r.pid === m.id)?.n ?? 0, parentTopic: parents.find((p) => p.id === m.parentId)?.topic ?? "" })) });
    }

    // ---------------- BANNERS
    if (action === "banners.list") return NextResponse.json({ rows: await db.select().from(banners).orderBy(desc(banners.id)) });
    if (action === "banners.save") {
      const v = { title: str(b.title), text: str(b.text), link: str(b.link), active: !!b.active };
      if (!v.title) return NextResponse.json({ error: "Başlıq məcburidir" }, { status: 400 });
      if (b.id) await db.update(banners).set(v).where(eq(banners.id, Number(b.id)));
      else await db.insert(banners).values(v);
      return NextResponse.json({ ok: true });
    }
    if (action === "banners.delete") {
      await db.delete(banners).where(eq(banners.id, Number(b.id)));
      return NextResponse.json({ ok: true });
    }

    // ---------------- USERS
    if (action === "users.list") {
      const w: SQL[] = [ne(users.status, "deleted"), ...dateRange(users.createdAt, b.from, b.to)];
      if (b.name) w.push(ilike(users.fullName, `%${str(b.name)}%`));
      if (b.email) w.push(ilike(users.email, `%${str(b.email)}%`));
      if (b.phone) w.push(ilike(users.phone, `%${str(b.phone)}%`));
      if (b.birth) w.push(eq(users.birthDate, str(b.birth)));
      if (scope) w.push(inArray(users.schoolId, scope));
      const rows = await db.select().from(users).where(and(...w)).orderBy(desc(users.createdAt));
      const pays = await db.select({ uid: payments.userId, t: tests.name }).from(payments).innerJoin(tests, eq(tests.id, payments.testId)).where(eq(payments.status, "paid"));
      return NextResponse.json({
        rows: rows.map((u) => ({ id: u.id, name: u.fullName, email: u.email, phone: u.phone, birth: u.birthDate, school: u.schoolName, plan: pays.filter((p) => p.uid === u.id).map((p) => p.t).join(", ") || "—", status: u.status, date: u.createdAt })),
      });
    }
    if (action === "users.view") {
      const [u] = await db.select().from(users).where(eq(users.id, Number(b.id)));
      const ps = await db.select({ p: payments, t: tests }).from(payments).innerJoin(tests, eq(tests.id, payments.testId)).where(eq(payments.userId, Number(b.id)));
      const as = await db.select().from(attempts).where(eq(attempts.userId, Number(b.id)));
      return NextResponse.json({
        user: { ...u, passwordHash: undefined },
        payments: ps.map(({ p, t }) => ({ ref: p.ref, test: t.name, amount: p.amount, status: p.status, free: p.isFree })),
        attempts: as.map((a) => ({ id: a.id, status: a.status, field: a.topField, code: (a.report as { code?: string } | null)?.code ?? "", reliability: (a.report as { reliability?: { label: string } } | null)?.reliability?.label ?? "" })),
      });
    }
    if (action === "users.setStatus") {
      const st = b.status === "active" ? "active" : "disabled";
      await db.update(users).set({ status: st }).where(eq(users.id, Number(b.id)));
      await addLog("admin", `${me.login}: istifadəçi #${b.id} statusu → ${st}`);
      return NextResponse.json({ ok: true });
    }
    if (action === "users.delete") {
      await db.update(users).set({ status: "deleted", deletedAt: new Date() }).where(eq(users.id, Number(b.id)));
      await addLog("admin", `${me.login}: istifadəçi #${b.id} silindi (soft)`, "warn");
      return NextResponse.json({ ok: true });
    }
    if (action === "users.grantFree") {
      const [t] = await db.select().from(tests).where(eq(tests.id, Number(b.testId)));
      if (!t) return NextResponse.json({ error: "Test seçin" }, { status: 400 });
      const ref = "FREE-" + crypto.randomBytes(5).toString("hex").toUpperCase();
      const [p] = await db.insert(payments).values({ ref, userId: Number(b.id), testId: t.id, amount: "0", standardPrice: t.price, promoPrice: t.promoPrice, method: "free", gateway: "admin", status: "paid", isFree: true, freeReason: str(b.reason) || "Admin tərəfindən" }).returning();
      await db.insert(attempts).values({ userId: Number(b.id), testId: t.id, paymentId: p.id });
      await addLog("admin", `${me.login}: istifadəçi #${b.id} üçün pulsuz test verildi`);
      return NextResponse.json({ ok: true });
    }
    if (action === "users.reactivate") {
      // technical issue: reset a started attempt
      await db.update(attempts).set({ status: "new", raw: {}, report: null, topField: null, startedAt: null, completedAt: null }).where(eq(attempts.id, Number(b.attemptId)));
      await addLog("admin", `${me.login}: test #${b.attemptId} yenidən aktivləşdirildi`);
      return NextResponse.json({ ok: true });
    }

    // ---------------- FIELDS
    if (action === "fields.list") return NextResponse.json({ rows: await db.select().from(regFields).orderBy(asc(regFields.sortOrder), asc(regFields.id)) });
    if (action === "fields.save") {
      const rows = (b.rows as { id: number; label: string; visible: boolean; required: boolean }[]) ?? [];
      for (const r of rows) {
        const [f] = await db.select().from(regFields).where(eq(regFields.id, r.id));
        if (!f) continue;
        await db.update(regFields).set(f.locked ? { label: r.label } : { label: r.label, visible: !!r.visible, required: !!r.required }).where(eq(regFields.id, r.id));
      }
      return NextResponse.json({ ok: true });
    }
    if (action === "fields.add") {
      const label = str(b.label).trim();
      if (!label) return NextResponse.json({ error: "Sahənin adı məcburidir" }, { status: 400 });
      const type = ["text", "number", "date", "tel", "email"].includes(str(b.type)) ? str(b.type) : "text";
      const key = "x_" + crypto.randomBytes(3).toString("hex");
      await db.insert(regFields).values({ key, label, type, required: !!b.required, visible: true, sortOrder: 100 });
      return NextResponse.json({ ok: true });
    }
    if (action === "fields.delete") {
      const [f] = await db.select().from(regFields).where(eq(regFields.id, Number(b.id)));
      if (f && (f.locked || !f.key.startsWith("x_"))) return NextResponse.json({ error: "Sistem sahəsi silinə bilməz" }, { status: 400 });
      await db.delete(regFields).where(eq(regFields.id, Number(b.id)));
      return NextResponse.json({ ok: true });
    }

    // ---------------- SCHOOLS
    if (action === "schools.list") {
      const rows = await db.select().from(schools).orderBy(asc(schools.name));
      return NextResponse.json({ rows });
    }
    if (action === "schools.import") {
      const names = ((b.names as string[]) ?? []).map((n) => n.trim()).filter(Boolean);
      const uniq = [...new Set(names)];
      for (let i = 0; i < uniq.length; i += 500) await db.insert(schools).values(uniq.slice(i, i + 500).map((name) => ({ name }))).onConflictDoNothing();
      await addLog("admin", `${me.login}: ${uniq.length} məktəb idxal edildi`);
      return NextResponse.json({ ok: true, count: uniq.length });
    }
    if (action === "schools.clear") {
      await db.delete(schools);
      return NextResponse.json({ ok: true });
    }

    // ---------------- DELETED
    if (action === "deleted.list") return NextResponse.json({ rows: await db.select().from(users).where(eq(users.status, "deleted")).orderBy(desc(users.deletedAt)) });
    if (action === "deleted.restore") {
      await db.update(users).set({ status: "active", deletedAt: null }).where(eq(users.id, Number(b.id)));
      await addLog("admin", `${me.login}: hesab #${b.id} bərpa edildi`);
      return NextResponse.json({ ok: true });
    }

    // ---------------- INBOX
    if (action === "inbox.list") {
      const box = b.box === "outbox" ? "outbox" : "inbox";
      return NextResponse.json({ rows: await db.select().from(messages).where(eq(messages.direction, box)).orderBy(desc(messages.createdAt)) });
    }
    if (action === "inbox.read") {
      await db.update(messages).set({ isRead: true }).where(eq(messages.id, Number(b.id)));
      return NextResponse.json({ ok: true });
    }
    if (action === "inbox.reply") {
      const [m] = await db.select().from(messages).where(eq(messages.id, Number(b.id)));
      if (!m || !str(b.body).trim()) return NextResponse.json({ error: "Cavab mətni boşdur" }, { status: 400 });
      await db.insert(messages).values({ direction: "outbox", name: m.name, email: m.email, phone: m.phone, topic: m.topic, body: str(b.body), parentId: m.id, isRead: true });
      await db.update(messages).set({ isRead: true }).where(eq(messages.id, m.id));
      await addLog("admin", `${me.login}: ${m.email} ünvanına cavab göndərildi`);
      return NextResponse.json({ ok: true });
    }
    if (action === "inbox.delete") {
      await db.delete(messages).where(eq(messages.id, Number(b.id)));
      return NextResponse.json({ ok: true });
    }

    // ---------------- SETTINGS (also contact + gateways)
    if (action === "settings.get" || action === "contact.get" || action === "gateways.get") {
      const s = await getSettings();
      if (action === "gateways.get") {
        const [pay] = await db.select({ n: sql<number>`count(*)::int`, paid: sql<number>`count(*) filter (where ${payments.status}='paid' and not ${payments.isFree})::int`, rev: sql<string>`coalesce(sum(${payments.amount}) filter (where ${payments.status}='paid' and not ${payments.isFree}),0)` }).from(payments);
        const recent = await db.select().from(logs).where(eq(logs.category, "payment")).orderBy(desc(logs.createdAt)).limit(30);
        return NextResponse.json({ settings: s, stats: { operations: pay.n, paid: pay.paid, revenue: Number(pay.rev) }, recent });
      }
      return NextResponse.json({ settings: s });
    }
    if (action === "settings.save" || action === "contact.save" || action === "gateways.save") {
      const allowed = new Set([...SETTING_FIELDS.map((f) => f.key), ...Object.keys(SYSTEM_DEFAULTS)]);
      const vals = (b.values as Record<string, string>) ?? {};
      for (const [k, v] of Object.entries(vals)) if (allowed.has(k)) await setSetting(k, str(v));
      await addLog("admin", `${me.login}: sazlamalar yeniləndi (${Object.keys(vals).length} sahə)`);
      return NextResponse.json({ ok: true });
    }
    if (action === "faqs.list") return NextResponse.json({ rows: await db.select().from(faqs).orderBy(asc(faqs.sortOrder), asc(faqs.id)) });
    if (action === "faqs.save") {
      const v = { question: str(b.question), answer: str(b.answer), category: str(b.category) || "Ümumi" };
      if (!v.question || !v.answer) return NextResponse.json({ error: "Sual və cavab məcburidir" }, { status: 400 });
      if (b.id) await db.update(faqs).set(v).where(eq(faqs.id, Number(b.id)));
      else await db.insert(faqs).values({ ...v, sortOrder: 999 });
      return NextResponse.json({ ok: true });
    }
    if (action === "faqs.delete") {
      await db.delete(faqs).where(eq(faqs.id, Number(b.id)));
      return NextResponse.json({ ok: true });
    }

    // ---------------- PAGES
    if (action === "pages.list") return NextResponse.json({ rows: await db.select().from(pages).orderBy(desc(pages.id)) });
    if (action === "pages.save") {
      const title = str(b.title).trim();
      if (!title) return NextResponse.json({ error: "Səhifə adı məcburidir" }, { status: 400 });
      const slug = (str(b.slug) || title).toLowerCase().replace(/ə/g, "e").replace(/ı/g, "i").replace(/ö/g, "o").replace(/ü/g, "u").replace(/ç/g, "c").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "sehife";
      const v = { title, slug, icon: str(b.icon), hero: str(b.hero), subtitle: str(b.subtitle), content: str(b.content), active: b.active !== false };
      if (b.id) await db.update(pages).set(v).where(eq(pages.id, Number(b.id)));
      else await db.insert(pages).values(v);
      return NextResponse.json({ ok: true });
    }
    if (action === "pages.delete") {
      await db.delete(pages).where(eq(pages.id, Number(b.id)));
      return NextResponse.json({ ok: true });
    }

    // ---------------- LOGS
    if (action === "logs.list") {
      const w: SQL[] = [...dateRange(logs.createdAt, b.from, b.to)];
      if (b.category) w.push(eq(logs.category, str(b.category)));
      if (b.level) w.push(eq(logs.level, str(b.level)));
      if (b.q) w.push(ilike(logs.message, `%${str(b.q)}%`));
      const rows = await db.select().from(logs).where(w.length ? and(...w) : undefined).orderBy(desc(logs.createdAt)).limit(500);
      return NextResponse.json({ rows });
    }

    // ---------------- STAFF & ROLES
    if (action === "staff.list") {
      const st = await db.select().from(staff).orderBy(asc(staff.id));
      const rl = await db.select().from(roles).orderBy(asc(roles.id));
      const sc = await db.select().from(schools).orderBy(asc(schools.name)).limit(1000);
      return NextResponse.json({ staff: st.map((s) => ({ ...s, passwordHash: undefined })), roles: rl, schools: sc, sections: SECTIONS });
    }
    if (action === "staff.save") {
      const v = { name: str(b.name), login: str(b.login), roleId: Number(b.roleId), status: str(b.status) || "active", schoolIds: ((b.schoolIds as number[]) ?? []).map(Number) };
      if (!v.name || !v.login || !v.roleId) return NextResponse.json({ error: "Ad, login və rol məcburidir" }, { status: 400 });
      if (b.id) {
        const [ex] = await db.select().from(staff).where(eq(staff.id, Number(b.id)));
        if (ex?.isSuper) return NextResponse.json({ error: "Super admin dəyişdirilə bilməz" }, { status: 400 });
        const upd: Partial<typeof staff.$inferInsert> = { ...v };
        if (str(b.password)) upd.passwordHash = hashPassword(str(b.password));
        await db.update(staff).set(upd).where(eq(staff.id, Number(b.id)));
      } else {
        if (str(b.password).length < 8 || str(b.password).length > 20) return NextResponse.json({ error: "Parol 8–20 simvol olmalıdır" }, { status: 400 });
        const [ex] = await db.select().from(staff).where(eq(staff.login, v.login));
        if (ex) return NextResponse.json({ error: "Bu login mövcuddur" }, { status: 409 });
        await db.insert(staff).values({ ...v, passwordHash: hashPassword(str(b.password)) });
      }
      await addLog("admin", `${me.login}: işçi saxlandı (${v.login})`);
      return NextResponse.json({ ok: true });
    }
    if (action === "staff.delete") {
      const [ex] = await db.select().from(staff).where(eq(staff.id, Number(b.id)));
      if (ex?.isSuper) return NextResponse.json({ error: "Super admin silinə bilməz" }, { status: 400 });
      await db.delete(staff).where(eq(staff.id, Number(b.id)));
      return NextResponse.json({ ok: true });
    }
    if (action === "roles.save") {
      const name = str(b.name).trim();
      if (!name) return NextResponse.json({ error: "Rol adı məcburidir" }, { status: 400 });
      const perms = (b.permissions as Record<string, "view" | "edit">) ?? {};
      if (b.id) {
        const [ex] = await db.select().from(roles).where(eq(roles.id, Number(b.id)));
        if (ex?.isSuper) return NextResponse.json({ error: "Super admin rolu dəyişdirilə bilməz" }, { status: 400 });
        await db.update(roles).set({ name, permissions: perms }).where(eq(roles.id, Number(b.id)));
      } else await db.insert(roles).values({ name, permissions: perms });
      return NextResponse.json({ ok: true });
    }
    if (action === "roles.delete") {
      const [ex] = await db.select().from(roles).where(eq(roles.id, Number(b.id)));
      if (ex?.isSuper) return NextResponse.json({ error: "Super admin rolu silinə bilməz" }, { status: 400 });
      const [used] = await db.select({ n: sql<number>`count(*)::int` }).from(staff).where(eq(staff.roleId, Number(b.id)));
      if (used.n) return NextResponse.json({ error: "Rol işçilərə təyin olunub" }, { status: 400 });
      await db.delete(roles).where(eq(roles.id, Number(b.id)));
      return NextResponse.json({ ok: true });
    }
  } catch (e) {
    await addLog("admin", `Xəta (${action}): ${(e as Error).message}`, "error");
    return NextResponse.json({ error: "Server xətası" }, { status: 500 });
  }
  void or;
  void settings;
  return NextResponse.json({ error: "Naməlum əməliyyat" }, { status: 400 });
}

function ne(col: Parameters<typeof eq>[0], v: string) {
  return sql`${col} <> ${v}`;
}
