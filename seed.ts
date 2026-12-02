import { db } from "@/db";
import { tests, roles, staff, faqs, regFields, banners, settings } from "@/db/schema";
import { count } from "drizzle-orm";
import crypto from "crypto";
import { DEFAULT_FAQS, DEFAULT_REG_FIELDS, DEFAULT_TESTS } from "@/lib/content";
import { SECTIONS } from "@/lib/sections";

function hash(pw: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  return `${salt}:${crypto.scryptSync(pw, salt, 32).toString("hex")}`;
}

const g = globalThis as typeof globalThis & { __twSeed?: Promise<void> };

async function run() {
  const [{ n }] = await db.select({ n: count() }).from(tests);
  if (n > 0) return;
  await db.insert(tests).values(DEFAULT_TESTS);
  const all: Record<string, "view" | "edit"> = {};
  const view: Record<string, "view" | "edit"> = {};
  for (const s of SECTIONS) {
    all[s.id] = "edit";
    view[s.id] = "view";
  }
  const [superRole] = await db
    .insert(roles)
    .values({ name: "Super admin", permissions: all, isSuper: true })
    .returning();
  await db.insert(roles).values([
    { name: "Direktor", permissions: { reports: "view", users: "view", dashboard: "view" } },
    { name: "Dəstək", permissions: { inbox: "edit", contact: "view", users: "view", dashboard: "view" } },
    { name: "Müşahidəçi", permissions: view },
  ]);
  await db.insert(staff).values({
    name: "Super Admin",
    login: "admin",
    passwordHash: hash("admin123"),
    roleId: superRole.id,
    isSuper: true,
  });
  await db.insert(faqs).values(DEFAULT_FAQS.map((f, i) => ({ question: f[0], answer: f[1], category: f[2], sortOrder: i })));
  await db.insert(regFields).values(DEFAULT_REG_FIELDS.map((f, i) => ({ ...f, sortOrder: i })));
  await db.insert(banners).values({
    title: "Məzuniyyət mövsümü endirimi",
    text: "Promo qiymətlə test al — hesabat PDF kimi endirilir.",
    link: "/#plans",
    active: true,
  });
  await db.insert(settings).values({ key: "seeded", value: "1" }).onConflictDoNothing();
}

export function ensureSeed() {
  if (!g.__twSeed) {
    g.__twSeed = run().catch((e) => {
      g.__twSeed = undefined;
      throw e;
    });
  }
  return g.__twSeed;
}
