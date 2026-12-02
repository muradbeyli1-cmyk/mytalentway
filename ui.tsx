"use client";
import { ReactNode, useCallback, useEffect, useState } from "react";

export async function api<T = Record<string, unknown>>(action: string, body: Record<string, unknown> = {}): Promise<T & { error?: string }> {
  const r = await fetch("/api/admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, ...body }) });
  const j = await r.json().catch(() => ({ error: "Xəta" }));
  if (!r.ok && !j.error) j.error = "Xəta";
  return j;
}

export function useLoad<T>(action: string, params: Record<string, unknown> = {}) {
  const [data, setData] = useState<(T & { error?: string }) | null>(null);
  const key = JSON.stringify(params);
  const reload = useCallback(async () => {
    setData(await api<T>(action, JSON.parse(key)));
  }, [action, key]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload();
  }, [reload]);
  return { data, reload };
}

export const inp = "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

export function Panel({ title, desc, children, actions }: { title: string; desc?: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="mb-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">{title}</h2>
          {desc && <p className="mt-1 max-w-3xl text-sm text-slate-500">{desc}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}

export function Btn({ children, onClick, kind = "primary", disabled, small }: { children: ReactNode; onClick?: () => void; kind?: "primary" | "ghost" | "danger" | "ok"; disabled?: boolean; small?: boolean }) {
  const c = { primary: "bg-indigo-600 text-white hover:bg-indigo-700", ghost: "bg-slate-100 text-slate-700 hover:bg-slate-200", danger: "bg-red-100 text-red-700 hover:bg-red-200", ok: "bg-emerald-600 text-white hover:bg-emerald-700" }[kind];
  return (
    <button disabled={disabled} onClick={onClick} className={`rounded-lg font-semibold transition disabled:opacity-50 ${small ? "px-2.5 py-1 text-xs" : "px-4 py-2 text-sm"} ${c}`}>
      {children}
    </button>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold text-slate-600">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-400">{hint}</span>}
    </label>
  );
}

export type Col<R> = { h: string; r: (row: R, i: number) => ReactNode; csv?: (row: R) => string | number };

export function Table<R>({ cols, rows, empty = "Məlumat yoxdur", csvName }: { cols: Col<R>[]; rows: R[] | undefined; empty?: string; csvName?: string }) {
  const exportCsv = () => {
    if (!rows) return;
    const head = cols.map((c) => c.h);
    const body = rows.map((row, i) => cols.map((c) => String(c.csv ? c.csv(row) : (() => { const v = c.r(row, i); return typeof v === "string" || typeof v === "number" ? v : ""; })())));
    const csv = [head, ...body].map((l) => l.map((x) => `"${x.replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = `${csvName || "hesabat"}.csv`;
    a.click();
  };
  return (
    <div>
      {csvName && rows && rows.length > 0 && (
        <div className="mb-2 text-right">
          <Btn small kind="ghost" onClick={exportCsv}>⬇ Excel/CSV export</Btn>
        </div>
      )}
      <div className="overflow-x-auto rounded-xl ring-1 ring-slate-200">
        <table className="w-full min-w-max text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-3 py-2.5">#</th>
              {cols.map((c) => (
                <th key={c.h} className="px-3 py-2.5">{c.h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {!rows ? (
              <tr><td colSpan={cols.length + 1} className="px-3 py-6 text-center text-slate-400">Yüklənir…</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={cols.length + 1} className="px-3 py-6 text-center text-slate-400">{empty}</td></tr>
            ) : (
              rows.map((row, i) => (
                <tr key={i} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-3 py-2 text-slate-400">{i + 1}</td>
                  {cols.map((c) => (
                    <td key={c.h} className="px-3 py-2">{c.r(row, i)}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function Stat({ n, label, tone = "indigo" }: { n: ReactNode; label: string; tone?: string }) {
  const t: Record<string, string> = { indigo: "bg-indigo-50 text-indigo-700", emerald: "bg-emerald-50 text-emerald-700", amber: "bg-amber-50 text-amber-700", pink: "bg-pink-50 text-pink-700", sky: "bg-sky-50 text-sky-700", slate: "bg-slate-100 text-slate-700" };
  return (
    <div className={`rounded-2xl p-4 ${t[tone]}`}>
      <div className="text-3xl font-extrabold">{n}</div>
      <div className="text-xs font-semibold opacity-80">{label}</div>
    </div>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-auto bg-black/50 p-4" onClick={onClose}>
      <div className="mt-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-extrabold">{title}</h3>
          <button onClick={onClose} className="text-xl text-slate-400 hover:text-slate-700">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function StatusBadge({ s }: { s: string }) {
  const m: Record<string, string> = {
    active: "bg-emerald-100 text-emerald-700",
    paid: "bg-emerald-100 text-emerald-700",
    completed: "bg-emerald-100 text-emerald-700",
    disabled: "bg-slate-200 text-slate-600",
    stopped: "bg-amber-100 text-amber-700",
    pending: "bg-amber-100 text-amber-700",
    failed: "bg-red-100 text-red-700",
    refunded: "bg-red-100 text-red-700",
    deleted: "bg-red-100 text-red-700",
    error: "bg-red-100 text-red-700",
    warn: "bg-amber-100 text-amber-700",
    info: "bg-sky-100 text-sky-700",
  };
  const l: Record<string, string> = { active: "Aktiv", paid: "Ödənilib", disabled: "Deaktiv", stopped: "Satış dayandırılıb", pending: "Gözləyir", failed: "Uğursuz", refunded: "Qaytarılıb", deleted: "Silinib", completed: "Tamamlanıb" };
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${m[s] ?? "bg-slate-100 text-slate-600"}`}>{l[s] ?? s}</span>;
}

export const fmtDate = (d: unknown) => (d ? new Date(d as string).toLocaleString("az-AZ") : "—");

export function DateRange({ v, set }: { v: { from: string; to: string }; set: (x: { from: string; to: string }) => void }) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <Field label="Başlanğıc tarix"><input type="date" className={inp} value={v.from} onChange={(e) => set({ ...v, from: e.target.value })} /></Field>
      <Field label="Son tarix"><input type="date" className={inp} value={v.to} onChange={(e) => set({ ...v, to: e.target.value })} /></Field>
    </div>
  );
}
