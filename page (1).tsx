import { redirect } from "next/navigation";
import { LoginForm } from "@/components/Forms";
import { getCurrentStaff } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLogin() {
  if (await getCurrentStaff()) redirect("/admin");
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 p-4">
      <div className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <div className="text-4xl">🛡️</div>
          <h1 className="text-2xl font-extrabold">Admin panel</h1>
          <p className="text-sm text-slate-500">MyTalentWay idarəetmə sistemi</p>
        </div>
        <LoginForm admin />
      </div>
    </div>
  );
}
