"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function BuyButton({ testId, label = "Testi seç", className = "" }: { testId: number; label?: string; className?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <div>
      <button
        disabled={busy}
        className={className || "w-full rounded-full bg-indigo-600 px-6 py-3 font-bold text-white shadow-lg transition hover:bg-indigo-700 disabled:opacity-60"}
        onClick={async () => {
          setBusy(true);
          setErr("");
          const r = await fetch("/api/checkout", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "create", testId }),
          });
          if (r.status === 401) return router.push("/register?next=buy");
          const j = await r.json();
          setBusy(false);
          if (!r.ok) return setErr(j.error || "Xəta");
          router.push(`/cabinet/checkout/${j.ref}`);
        }}
      >
        {busy ? "Gözləyin…" : label}
      </button>
      {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
    </div>
  );
}

export function PrintButton() {
  return (
    <button onClick={() => window.print()} className="rounded-full bg-indigo-600 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-700">
      ⬇ PDF kimi yüklə
    </button>
  );
}

export function LogoutButton({ admin = false }: { admin?: boolean }) {
  const router = useRouter();
  return (
    <button
      className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-100"
      onClick={async () => {
        await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: admin ? "admin-logout" : "logout" }) });
        router.push(admin ? "/admin/login" : "/");
        router.refresh();
      }}
    >
      Çıxış
    </button>
  );
}

export function RefundButton({ paymentId }: { paymentId: number }) {
  const router = useRouter();
  return (
    <button
      className="text-xs font-semibold text-red-600 underline"
      onClick={async () => {
        if (!confirm("Ödənişi geri qaytarmaq istəyirsiniz?")) return;
        const r = await fetch("/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "refund", paymentId }) });
        const j = await r.json();
        if (!r.ok) alert(j.error);
        router.refresh();
      }}
    >
      Geri qaytar
    </button>
  );
}
