import Link from "next/link";
import { redirect } from "next/navigation";
import SiteShell from "@/components/SiteShell";
import { LoginForm } from "@/components/Forms";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/cabinet");
  return (
    <SiteShell>
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="rounded-3xl bg-white p-8 shadow-xl">
          <h1 className="mb-6 text-2xl font-extrabold">Şəxsi kabinetə giriş</h1>
          <LoginForm />
          <p className="mt-5 text-center text-sm text-slate-600">
            Hesabınız yoxdur? <Link href="/register" className="font-bold text-indigo-600">Qeydiyyatdan keçin</Link>
          </p>
        </div>
      </div>
    </SiteShell>
  );
}
