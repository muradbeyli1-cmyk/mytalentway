import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { payments, tests } from "@/db/schema";
import SiteShell from "@/components/SiteShell";
import { CheckoutForm } from "@/components/Forms";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Checkout({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const [row] = await db
    .select({ p: payments, t: tests })
    .from(payments)
    .innerJoin(tests, eq(tests.id, payments.testId))
    .where(and(eq(payments.ref, ref), eq(payments.userId, user.id)));
  if (!row) redirect("/cabinet");
  if (row.p.status === "paid") redirect("/cabinet");
  return (
    <SiteShell>
      <div className="mx-auto max-w-md px-4 py-12">
        <div className="rounded-3xl bg-white p-8 shadow-xl">
          <h1 className="mb-1 text-2xl font-extrabold">Ödəniş</h1>
          <p className="mb-5 text-sm text-slate-500">Payriff (demo) təhlükəsiz ödəniş səhifəsi</p>
          <CheckoutForm refCode={row.p.ref} amount={Number(row.p.amount).toFixed(2)} name={row.t.name} />
        </div>
      </div>
    </SiteShell>
  );
}
