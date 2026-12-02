import { db } from "@/db";
import { settings, logs } from "@/db/schema";
import { DEFAULT_SETTINGS } from "@/lib/content";
import { ensureSeed } from "@/lib/seed";

export async function getSettings(): Promise<Record<string, string>> {
  await ensureSeed();
  const rows = await db.select().from(settings);
  const out = { ...DEFAULT_SETTINGS };
  for (const r of rows) out[r.key] = r.value;
  return out;
}

export async function setSetting(key: string, value: string) {
  await db
    .insert(settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: settings.key, set: { value } });
}

export async function addLog(category: string, message: string, level: "info" | "warn" | "error" = "info") {
  try {
    await db.insert(logs).values({ category, message, level });
  } catch {
    /* ignore */
  }
}

export function delayMs(s: Record<string, string>) {
  const v = Number(s.resultDelayValue) || 0;
  const mult = s.resultDelayUnit === "hours" ? 3600000 : s.resultDelayUnit === "days" ? 86400000 : 60000;
  return v * mult;
}

export function fillTemplate(text: string, s: Record<string, string>) {
  const d = new Date().toLocaleDateString("az-AZ");
  return text
    .replace(/\{\{?company\}?\}/g, s.consentCompany)
    .replace(/\{\{?voen\}?\}/g, s.consentVoen)
    .replace(/\{\{?email\}?\}/g, s.consentEmail)
    .replace(/\{\{?phone\}?\}/g, s.consentPhone)
    .replace(/\{\{?address\}?\}/g, s.consentAddress)
    .replace(/\{\{?tarix\}?\}/g, d);
}
