import crypto from "crypto";
import { cookies } from "next/headers";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { users, staff, roles } from "@/db/schema";
import { ensureSeed } from "@/lib/seed";
import { SECTIONS } from "@/lib/sections";

const SECRET = process.env.SESSION_SECRET || "mytalentway-dev-secret-change-me";

export function hashPassword(pw: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(pw, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(pw: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(pw, salt, 32);
  const real = Buffer.from(hash, "hex");
  return real.length === test.length && crypto.timingSafeEqual(real, test);
}

function sign(payload: string) {
  return crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
}

function makeToken(id: number) {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 14;
  const p = `${id}.${exp}`;
  return `${p}.${sign(p)}`;
}

function readToken(token?: string): number | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const p = `${parts[0]}.${parts[1]}`;
  if (sign(p) !== parts[2]) return null;
  if (Number(parts[1]) < Date.now()) return null;
  return Number(parts[0]);
}

export async function setSession(kind: "user" | "admin", id: number) {
  const c = await cookies();
  c.set(kind === "user" ? "tw_session" : "tw_admin", makeToken(id), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}

export async function clearSession(kind: "user" | "admin") {
  const c = await cookies();
  c.delete(kind === "user" ? "tw_session" : "tw_admin");
}

export async function getCurrentUser() {
  await ensureSeed();
  const c = await cookies();
  const id = readToken(c.get("tw_session")?.value);
  if (!id) return null;
  const [u] = await db.select().from(users).where(and(eq(users.id, id), eq(users.status, "active")));
  return u ?? null;
}

export type StaffCtx = {
  id: number;
  name: string;
  login: string;
  isSuper: boolean;
  roleName: string;
  perms: Record<string, "view" | "edit">;
  schoolIds: number[];
};

export async function getCurrentStaff(): Promise<StaffCtx | null> {
  await ensureSeed();
  const c = await cookies();
  const id = readToken(c.get("tw_admin")?.value);
  if (!id) return null;
  const [s] = await db.select().from(staff).where(and(eq(staff.id, id), eq(staff.status, "active")));
  if (!s) return null;
  const [r] = await db.select().from(roles).where(eq(roles.id, s.roleId));
  const perms: Record<string, "view" | "edit"> = {};
  const full = s.isSuper || r?.isSuper;
  for (const sec of SECTIONS) {
    perms[sec.id] = full ? "edit" : (r?.permissions?.[sec.id] as "view" | "edit" | undefined) ?? ("" as "view");
    if (!perms[sec.id]) delete perms[sec.id];
  }
  return {
    id: s.id,
    name: s.name,
    login: s.login,
    isSuper: !!full,
    roleName: r?.name ?? "",
    perms,
    schoolIds: s.schoolIds ?? [],
  };
}
