"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const inp = "w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

async function post(url: string, body: unknown) {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, j };
}

export function LoginForm({ admin = false }: { admin?: boolean }) {
  const router = useRouter();
  const [v, setV] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setErr("");
        const { ok, j } = await post("/api/auth", admin ? { action: "admin-login", login: v.email, password: v.password } : { action: "login", ...v });
        setBusy(false);
        if (!ok) return setErr(j.error || "Xəta");
        router.push(admin ? "/admin" : "/cabinet");
        router.refresh();
      }}
    >
      <div>
        <label className="mb-1 block text-sm font-semibold">{admin ? "Login" : "E-mail"}</label>
        <input className={inp} type={admin ? "text" : "email"} required value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} />
      </div>
      <div>
        <label className="mb-1 block text-sm font-semibold">Parol</label>
        <input className={inp} type="password" required value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} />
      </div>
      {err && <p className="text-sm font-semibold text-red-600">{err}</p>}
      <button disabled={busy} className="w-full rounded-full bg-indigo-600 py-3 font-bold text-white hover:bg-indigo-700 disabled:opacity-60">
        {busy ? "Gözləyin…" : "Daxil ol"}
      </button>
    </form>
  );
}

export type RegField = { key: string; label: string; type: string; required: boolean };

export function RegisterForm({ fields, schools, consentTitle, consentText }: { fields: RegField[]; schools: string[]; consentTitle: string; consentText: string }) {
  const router = useRouter();
  const [v, setV] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [showConsent, setShowConsent] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setErr("");
        const { ok, j } = await post("/api/auth", { action: "register", values: v, consent });
        setBusy(false);
        if (!ok) return setErr(j.error || "Xəta");
        router.push("/cabinet");
        router.refresh();
      }}
    >
      {fields.map((f) => (
        <div key={f.key}>
          <label className="mb-1 block text-sm font-semibold">
            {f.label} {f.required && <span className="text-red-500">*</span>}
          </label>
          {f.type === "school" ? (
            <>
              <input className={inp} list="schools" value={v[f.key] ?? ""} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} placeholder={schools.length ? "Siyahıdan seçin və ya yazın" : "Məktəbin adı"} />
              <datalist id="schools">
                {schools.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </>
          ) : f.type === "number" && f.key === "grade" ? (
            <select className={inp} value={v[f.key] ?? ""} onChange={(e) => setV({ ...v, [f.key]: e.target.value })}>
              <option value="">Seçin</option>
              {[8, 9, 10, 11].map((n) => (
                <option key={n} value={n}>{n}-ci sinif</option>
              ))}
            </select>
          ) : (
            <input className={inp} type={f.type} value={v[f.key] ?? ""} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />
          )}
        </div>
      ))}
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" className="mt-1" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        <span>
          <button type="button" className="font-bold text-indigo-600 underline" onClick={() => setShowConsent(!showConsent)}>
            {consentTitle}
          </button>{" "}
          ilə tanış oldum və razıyam.
        </span>
      </label>
      {showConsent && <div className="max-h-48 overflow-auto whitespace-pre-line rounded-xl bg-slate-50 p-4 text-sm text-slate-700">{consentText}</div>}
      {err && <p className="text-sm font-semibold text-red-600">{err}</p>}
      <button disabled={busy} className="w-full rounded-full bg-indigo-600 py-3 font-bold text-white hover:bg-indigo-700 disabled:opacity-60">
        {busy ? "Gözləyin…" : "Qeydiyyatdan keç"}
      </button>
    </form>
  );
}

export function ContactForm() {
  const [v, setV] = useState({ name: "", email: "", phone: "", topic: "Ümumi sual", body: "" });
  const [state, setState] = useState<"" | "ok" | "err">("");
  const [msg, setMsg] = useState("");
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const { ok, j } = await post("/api/contact", v);
        if (ok) {
          setState("ok");
          setV({ name: "", email: "", phone: "", topic: "Ümumi sual", body: "" });
        } else {
          setState("err");
          setMsg(j.error || "Xəta");
        }
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <input className={inp} placeholder="Ad / Soyad" required value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} />
        <input className={inp} type="email" placeholder="E-mail" required value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} />
        <input className={inp} placeholder="Mobil nömrə" value={v.phone} onChange={(e) => setV({ ...v, phone: e.target.value })} />
        <select className={inp} value={v.topic} onChange={(e) => setV({ ...v, topic: e.target.value })}>
          {["Ümumi sual", "Ödəniş", "Texniki problem", "Geri qaytarma", "Əməkdaşlıq"].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <textarea className={inp} rows={5} placeholder="Mesajınız" required value={v.body} onChange={(e) => setV({ ...v, body: e.target.value })} />
      {state === "ok" && <p className="font-semibold text-emerald-600">✔ Mesajınız göndərildi. 24 saat içində cavab veriləcək.</p>}
      {state === "err" && <p className="font-semibold text-red-600">{msg}</p>}
      <button className="rounded-full bg-indigo-600 px-8 py-3 font-bold text-white hover:bg-indigo-700">Göndər</button>
    </form>
  );
}

export function CheckoutForm({ refCode, amount, name }: { refCode: string; amount: string; name: string }) {
  const router = useRouter();
  const [method, setMethod] = useState<"card" | "birbank">("card");
  const [card, setCard] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const pay = async (outcome: "success" | "fail") => {
    setBusy(true);
    setErr("");
    const { ok, j } = await post("/api/checkout", { action: "pay", ref: refCode, method, card, outcome });
    setBusy(false);
    if (!ok) return setErr(j.error || "Xəta");
    router.push("/cabinet?paid=1");
    router.refresh();
  };
  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-indigo-50 p-4">
        <div className="text-sm text-slate-600">MyTalentWay - {name}</div>
        <div className="text-3xl font-extrabold text-indigo-700">{amount} ₼</div>
        <div className="text-xs text-slate-500">Sifariş: {refCode}</div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {([["card", "💳 Bank kartı"], ["birbank", "📱 Birbank / ABB Pay"]] as const).map(([k, l]) => (
          <button key={k} type="button" onClick={() => setMethod(k)} className={`rounded-2xl border-2 p-3 font-bold ${method === k ? "border-indigo-600 bg-indigo-50" : "border-slate-200"}`}>{l}</button>
        ))}
      </div>
      {method === "card" && (
        <div className="space-y-3">
          <input className={inp} placeholder="Kart nömrəsi (16 rəqəm)" inputMode="numeric" value={card} onChange={(e) => setCard(e.target.value.replace(/[^\d ]/g, "").slice(0, 19))} />
          <div className="grid grid-cols-2 gap-3">
            <input className={inp} placeholder="AA/İİ" />
            <input className={inp} placeholder="CVV" />
          </div>
        </div>
      )}
      {err && <p className="text-sm font-semibold text-red-600">{err}</p>}
      <button disabled={busy} onClick={() => pay("success")} className="w-full rounded-full bg-emerald-600 py-3 font-bold text-white hover:bg-emerald-700 disabled:opacity-60">
        {busy ? "Gözləyin…" : `${amount} ₼ ödə`}
      </button>
      <button disabled={busy} onClick={() => pay("fail")} className="w-full text-sm text-slate-500 underline">Demo: ödənişi rədd et</button>
      <p className="text-center text-xs text-slate-400">🔒 Demo ödəniş şlüzü — real kart məlumatı tələb olunmur. İstənilən 16 rəqəm daxil edin.</p>
    </div>
  );
}
