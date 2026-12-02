import { redirect } from "next/navigation";
import AdminApp from "@/components/admin/AdminApp";
import { getCurrentStaff } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const me = await getCurrentStaff();
  if (!me) redirect("/admin/login");
  return <AdminApp name={me.name} role={me.roleName} perms={me.perms} />;
}
