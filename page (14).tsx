import Link from "next/link";
import { redirect } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { regFields, schools } from "@/db/schema";
import SiteShell from "@/components/SiteShell";
import { RegisterForm } from "@/components/Forms";
import { getCurrentUser } from "@/lib/auth";
import { fillTemplate, getSettings } from "@/lib/server";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  if (await getCurrentUser()) redirect("/cabinet");
  const s = await getSettings();
  const fields = await db.select().from(regFields).where(eq(regFields.visible, true)).orderBy(asc(regFields.sortOrder), asc(regFields.id));
  const sc = await db.select().from(schools).orderBy(asc(schools.name));
  return (
    <SiteShell>
      <div className="mx-auto max-w-lg px-4 py-12">
        <div className="rounded-3xl bg-white p-8 shadow-xl">
          <h1 className="text-2xl font-extrabold">Qeydiyyat</h1>
          <p className="mb-6 text-sm text-slate-600">Valideyn və ya şagird məlumatlarını daxil edin.</p>
          <RegisterForm
            fields={fields.map((f) => ({ key: f.key, label: f.label, type: f.type, required: f.required }))}
            schools={sc.map((x) => x.name)}
            consentTitle={s.consentTitle}
            consentText={fillTemplate(s.consentBody, s)}
          />
          <p className="mt-5 text-center text-sm text-slate-600">
            Artıq hesabınız var? <Link href="/login" className="font-bold text-indigo-600">Daxil olun</Link>
          </p>
        </div>
      </div>
    </SiteShell>
  );
}
