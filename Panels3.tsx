"use client";
import { useEffect, useState } from "react";
import { SETTING_FIELDS } from "@/lib/content";
import { api, Btn, Field, fmtDate, inp, Modal, Panel, Stat, StatusBadge, Table, useLoad } from "./ui";

export function SettingsForm({ keys, saveAction = "settings.save", canEdit, extra }: { keys: string[]; saveAction?: string; canEdit: boolean; extra?: Record<string, "text" | "textarea"> }) {
  const { data } = useLoad<{ settings: Record<string, string> }>("settings.get");
  const [v, setV] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (data?.settings) setV(data.settings);
  }, [data]);
  const fields = keys.map((k) => SETTING_FIELDS.find((f) => f.key === k)).filter(Boolean) as typeof SETTING_FIELDS;
  void extra;
  return (
    <div className="space-y-3">
      <div className="grid gap-3 md:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key} className={f.type === "textarea" ? "md:col-span-2" : ""}>
            <Field label={f.label}>
              {f.type === "textarea" ? (
                <textarea disabled={!canEdit} className={inp} rows={5} value={v[f.key] ?? ""} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />
              ) : (
                <input disabled={!canEdit} className={inp} value={v[f.key] ?? ""} onChange={(e) => setV({ ...v, [f.key]: e.target.value })} />
              )}
            </Field>
          </div>
        ))}
      </div>
      {canEdit && (
        <div className="flex items-center gap-3">
          <Btn
            onClick={async () => {
              const out: Record<string, string> = {};
              keys.forEach((k) => (out[k] = v[k] ?? ""));
              const r = await api(saveAction, { values: out });
              setMsg(r.error ? r.error : "✔ Yadda saxlanıldı");
            }}
          >
            Yadda saxla
          </Btn>
          <span className="text-sm font-semibold text-emerald-600">{msg}</span>
        </div>
      )}
    </div>
  );
}

type FieldRow = { id: number; key: string; label: string; type: string; visible: boolean; required: boolean; locked: boolean };

export function Fields({ canEdit }: { canEdit: boolean }) {
  const { data, reload } = useLoad<{ rows: FieldRow[] }>("fields.list");
  const [rows, setRows] = useState<FieldRow[]>([]);
  const [nw, setNw] = useState({ label: "", type: "text", required: false });
  const [msg, setMsg] = useState("");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (data?.rows) setRows(data.rows);
  }, [data]);
  const upd = (id: number, p: Partial<FieldRow>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...p } : r)));
  return (
    <>
      <Panel title="📝 Qeydiyyat sahələrinin idarəsi" desc="Hər sahə üçün görünmə və məcburilik tənzimlənir. E-mail və Parol sistem üçün vacibdir, dəyişdirilə bilməz. Dəyişiklikdən sonra «Yadda saxla» düyməsini basın.">
        <Table
          rows={rows}
          cols={[
            { h: "Sahə", r: (r) => <input disabled={!canEdit} className={inp} value={r.label} onChange={(e) => upd(r.id, { label: e.target.value })} /> },
            { h: "Tip", r: (r) => r.type },
            { h: "Görünür", r: (r) => <input type="checkbox" disabled={!canEdit || r.locked} checked={r.visible} onChange={(e) => upd(r.id, { visible: e.target.checked })} /> },
            { h: "Məcburi", r: (r) => <input type="checkbox" disabled={!canEdit || r.locked} checked={r.required} onChange={(e) => upd(r.id, { required: e.target.checked })} /> },
            { h: "", r: (r) => (r.locked ? <span className="text-xs text-slate-400">🔒 sistem</span> : canEdit && r.key.startsWith("x_") && <Btn small kind="danger" onClick={async () => { await api("fields.delete", { id: r.id }); reload(); }}>Sil</Btn>) },
          ]}
        />
        {canEdit && (
          <div className="mt-4 flex items-center gap-3">
            <Btn onClick={async () => { await api("fields.save", { rows }); setMsg("✔ Yadda saxlanıldı"); reload(); }}>Yadda saxla</Btn>
            <span className="text-sm font-semibold text-emerald-600">{msg}</span>
          </div>
        )}
      </Panel>
      {canEdit && (
        <Panel title="Yeni sahə əlavə et">
          <div className="grid items-end gap-3 sm:grid-cols-4">
            <Field label="Sahənin adı"><input className={inp} value={nw.label} onChange={(e) => setNw({ ...nw, label: e.target.value })} /></Field>
            <Field label="Sahənin tipi">
              <select className={inp} value={nw.type} onChange={(e) => setNw({ ...nw, type: e.target.value })}>
                <option value="text">Mətn</option><option value="number">Rəqəm</option><option value="date">Tarix</option><option value="tel">Telefon</option><option value="email">E-mail</option>
              </select>
            </Field>
            <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={nw.required} onChange={(e) => setNw({ ...nw, required: e.target.checked })} /> Məcburi sahə</label>
            <Btn onClick={async () => { const r = await api("fields.add", nw); if (r.error) return alert(r.error); setNw({ label: "", type: "text", required: false }); reload(); }}>Əlavə et</Btn>
          </div>
        </Panel>
      )}
    </>
  );
}

export function Schools({ canEdit }: { canEdit: boolean }) {
  const { data, reload } = useLoad<{ rows: { id: number; name: string }[] }>("schools.list");
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  const onFile = async (f: File | undefined) => {
    if (!f) return;
    const t = await f.text();
    setText(t);
  };
  return (
    <Panel title="🏫 Məktəblərin idarəsi" desc="Məktəb siyahısını CSV/TXT faylından yükləyin və ya mətn kimi yapışdırın. Fayl bir sütundan ibarət olmalıdır — hər sətirdə bir məktəb adı. Siyahı qeydiyyat formasında avtomatik aktivləşir.">
      {canEdit && (
        <div className="mb-5 space-y-3 rounded-xl bg-slate-50 p-4">
          <label className="inline-block cursor-pointer rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">
            📥 CSV faylı seç
            <input type="file" accept=".csv,.txt" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          <textarea className={inp} rows={5} placeholder="Hər sətirdə bir məktəb adı…" value={text} onChange={(e) => setText(e.target.value)} />
          <div className="flex items-center gap-3">
            <Btn
              onClick={async () => {
                const names = text.split(/\r?\n/).map((l) => l.split(/[;,\t]/)[0].replace(/^"|"$/g, "").trim()).filter(Boolean);
                const r = await api<{ count: number }>("schools.import", { names });
                setMsg(r.error ?? `✔ ${r.count} məktəb idxal edildi`);
                setText("");
                reload();
              }}
            >
              İdxal et
            </Btn>
            <Btn kind="danger" onClick={async () => { if (confirm("Bütün siyahı silinsin?")) { await api("schools.clear"); reload(); } }}>Siyahını təmizlə</Btn>
            <span className="text-sm font-semibold text-emerald-600">{msg}</span>
          </div>
        </div>
      )}
      <p className="mb-3 text-sm">Cəmi: <b>{data?.rows.length ?? 0}</b> məktəb</p>
      <div className="max-h-80 overflow-auto rounded-xl ring-1 ring-slate-200">
        <Table rows={data?.rows} empty="Məktəb siyahısı boşdur" cols={[{ h: "Məktəb", r: (r) => r.name }]} />
      </div>
    </Panel>
  );
}

export function Contact({ canEdit }: { canEdit: boolean }) {
  return (
    <Panel title="📞 Əlaqə məlumatları" desc="Saytın «Əlaqə» səhifəsində göstərilən məlumatlar.">
      <SettingsForm keys={["contactPhone", "contactEmail", "contactAddress", "contactHours"]} saveAction="contact.save" canEdit={canEdit} />
    </Panel>
  );
}

type Msg = { id: number; name: string; email: string; phone: string; topic: string; body: string; isRead: boolean; createdAt: string };

export function Inbox({ canEdit }: { canEdit: boolean }) {
  const [box, setBox] = useState<"inbox" | "outbox">("inbox");
  const { data, reload } = useLoad<{ rows: Msg[] }>("inbox.list", { box });
  const [open, setOpen] = useState<Msg | null>(null);
  const [reply, setReply] = useState("");
  return (
    <Panel
      title="✉️ Mesaj qutusu"
      actions={
        <div className="flex gap-2">
          <Btn kind={box === "inbox" ? "primary" : "ghost"} onClick={() => setBox("inbox")}>📥 Gələn (Inbox)</Btn>
          <Btn kind={box === "outbox" ? "primary" : "ghost"} onClick={() => setBox("outbox")}>📤 Göndərilən (Outbox)</Btn>
        </div>
      }
    >
      <Table
        rows={data?.rows}
        empty={box === "inbox" ? "Gələn mesaj yoxdur" : "Gedən mesaj yoxdur"}
        cols={[
          { h: "Ad", r: (m) => <span className={m.isRead || box === "outbox" ? "" : "font-extrabold"}>{m.name}</span> },
          { h: "E-mail", r: (m) => m.email },
          { h: "Mobil", r: (m) => m.phone },
          { h: "Mövzu", r: (m) => m.topic },
          { h: "Mesaj", r: (m) => <span className="line-clamp-1 max-w-xs">{m.body}</span> },
          { h: "Tarix", r: (m) => fmtDate(m.createdAt) },
          { h: "Status", r: (m) => (box === "inbox" ? <StatusBadge s={m.isRead ? "completed" : "pending"} /> : "Göndərilib") },
          {
            h: "",
            r: (m) => (
              <div className="flex gap-1">
                <Btn small kind="ghost" onClick={async () => { setOpen(m); setReply(""); if (box === "inbox" && !m.isRead) { await api("inbox.read", { id: m.id }); reload(); } }}>Aç</Btn>
                {canEdit && <Btn small kind="danger" onClick={async () => { if (confirm("Silinsin?")) { await api("inbox.delete", { id: m.id }); reload(); } }}>Sil</Btn>}
              </div>
            ),
          },
        ]}
      />
      {open && (
        <Modal title={`${open.name} — ${open.topic}`} onClose={() => setOpen(null)}>
          <div className="space-y-3 text-sm">
            <div className="text-slate-500">{open.email} · {open.phone} · {fmtDate(open.createdAt)}</div>
            <div className="whitespace-pre-line rounded-xl bg-slate-50 p-4">{open.body}</div>
            {box === "inbox" && canEdit && (
              <>
                <Field label="Cavab"><textarea className={inp} rows={4} value={reply} onChange={(e) => setReply(e.target.value)} /></Field>
                <div className="flex justify-end"><Btn onClick={async () => { const r = await api("inbox.reply", { id: open.id, body: reply }); if (r.error) return alert(r.error); setOpen(null); reload(); }}>Cavabı göndər</Btn></div>
              </>
            )}
          </div>
        </Modal>
      )}
    </Panel>
  );
}

export function Gateways({ canEdit }: { canEdit: boolean }) {
  const [tab, setTab] = useState("gw");
  const { data } = useLoad<{ settings: Record<string, string>; stats: { operations: number; paid: number; revenue: number }; recent: { id: number; createdAt: string; message: string; level: string }[] }>("gateways.get");
  const [v, setV] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (data?.settings) setV(data.settings);
  }, [data]);
  const set = (k: string, val: string) => setV({ ...v, [k]: val });
  const save = async (keys: string[]) => {
    const out: Record<string, string> = {};
    keys.forEach((k) => (out[k] = v[k] ?? ""));
    const r = await api("gateways.save", { values: out });
    setMsg(r.error ?? "✔ Yadda saxlanıldı");
  };
  const Save = ({ keys }: { keys: string[] }) => canEdit ? (<div className="mt-4 flex items-center gap-3"><Btn onClick={() => save(keys)}>Yadda saxla</Btn><span className="text-sm font-semibold text-emerald-600">{msg}</span></div>) : null;
  const tabs = [["gw", "🔌 Şlüzlər"], ["gen", "⚙️ Ümumi"], ["cur", "💱 Valyuta"], ["hook", "📡 Webhook"], ["test", "🧪 Test Rejimi"]];
  const testMode = v.gwTestMode === "1";
  return (
    <>
      <Panel title="Vəziyyət" desc={`● Payriff aktiv — ${testMode ? "demo / sınaq rejimi" : "real rejim"}`}>
        <table className="w-full text-sm">
          <tbody>
            {[
              ["Şlüz", "Payriff (V3) · Merçant «MyTalentWay»"],
              ["Rejim", testMode ? "Sınaq — ödənişlər simulyasiya edilir" : "Demo — real kart tələb olunmur (simulyator)"],
              ["Valyuta / komissiya", "AZN · müştəri komissiyası 0,00 ₼"],
              ["Qəbul olunan kartlar", "Visa, Mastercard, Apple Pay, Google Pay, Birbank / ABB Pay"],
              ["Müştərinin gördüyü təsvir", "«MyTalentWay - {test adı}» (məs. «MyTalentWay - 8–9-cu siniflər»)"],
              ["Qiymət mənbəyi", "Testlər bölməsi — server hər sifarişdə qiyməti kataloqdan özü hesablayır"],
              ["Gizli açar", "Bu paneldə saxlanılmır → server mühit dəyişənləri (env)"],
            ].map(([a, b]) => (
              <tr key={a} className="border-t border-slate-100"><td className="w-56 py-2 font-bold text-slate-600">{a}</td><td>{b}</td></tr>
            ))}
          </tbody>
        </table>
        <h4 className="mb-1 mt-5 font-bold">Necə işləyir</h4>
        <ol className="list-inside list-decimal text-sm text-slate-600">
          <li>Müştəri «Davam et» → server sifariş açır (<code>payments</code>: <code>pending</code>)</li>
          <li>Ödəniş səhifəsi → kart məlumatı</li>
          <li>Bank təsdiqi → server statusu <code>paid</code> edir</li>
          <li>Sayta qayıdış → test avtomatik yaranır (1 ödəniş = 1 test)</li>
        </ol>
        <h4 className="mb-1 mt-4 font-bold">Problem halında</h4>
        <ul className="list-inside list-disc text-sm text-slate-600">
          <li>«Ödədim, test yoxdur» → Hesabatlar → Satış: status <code>paid</code>-dirsə istifadəçi kabinetə yenidən daxil olsun; <code>pending</code>: bank təsdiqləməyib; <code>failed</code>: imtina.</li>
          <li>Pulsuz dostup — İstifadəçilər bölməsindən «Pulsuz test» düyməsi ilə verilir.</li>
        </ul>
      </Panel>
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat n={1} label="Qoşulmuş" /><Stat n={1} label="Aktiv" tone="emerald" /><Stat n={data?.stats.operations ?? 0} label="Əməliyyat" tone="sky" /><Stat n={`${(data?.stats.revenue ?? 0).toFixed(2)} ₼`} label="Gəlir" tone="amber" />
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map(([k, l]) => (<button key={k} onClick={() => { setTab(k); setMsg(""); }} className={`rounded-full px-4 py-2 text-sm font-bold ${tab === k ? "bg-indigo-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>{l}</button>))}
      </div>
      {tab === "gw" && (
        <Panel title="Mövcud Ödəniş Şlüzləri" desc="Toggle ilə aktiv edin, məlumatları doldurun, saxlayın">
          <div className="grid gap-3 md:grid-cols-2">
            {[["payriff", "Payriff", "Visa / Mastercard / Apple Pay / Google Pay"], ["birbank", "Birbank / ABB Pay", "business.abb-bank.az"], ["kapital", "Kapital Bank", "ecommerce.kapitalbank.az"], ["stripe", "Stripe", "dashboard.stripe.com"]].map(([k, n, d]) => {
              const on = (v.gwActive ?? "").split(",").includes(k);
              return (
                <div key={k} className="flex items-center justify-between rounded-xl border border-slate-200 p-4">
                  <div><div className="font-bold">{n}</div><div className="text-xs text-slate-500">{d}</div></div>
                  <label className="flex items-center gap-2 text-sm font-semibold">
                    <input type="checkbox" disabled={!canEdit} checked={on} onChange={(e) => { const cur = (v.gwActive ?? "").split(",").filter(Boolean); set("gwActive", (e.target.checked ? [...cur, k] : cur.filter((x) => x !== k)).join(",")); }} /> {on ? "Aktiv" : "Deaktiv"}
                  </label>
                </div>
              );
            })}
          </div>
          <Save keys={["gwActive"]} />
        </Panel>
      )}
      {tab === "gen" && (
        <Panel title="Əsas Ödəniş Sazlamaları">
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Default şlüz" hint="İstifadəçi bu şlüzü görəcək"><select disabled={!canEdit} className={inp} value={v.gwDefault ?? ""} onChange={(e) => set("gwDefault", e.target.value)}><option value="payriff">Payriff</option><option value="birbank">Birbank / ABB Pay</option></select></Field>
            <Field label="Min ödəniş (₼)"><input disabled={!canEdit} className={inp} value={v.gwMin ?? ""} onChange={(e) => set("gwMin", e.target.value)} /></Field>
            <Field label="Max ödəniş (₼)"><input disabled={!canEdit} className={inp} value={v.gwMax ?? ""} onChange={(e) => set("gwMax", e.target.value)} /></Field>
            <Field label="ƏDV (%)"><input disabled={!canEdit} className={inp} value={v.gwVat ?? ""} onChange={(e) => set("gwVat", e.target.value)} /></Field>
            <Field label="Vergi qiymətə daxildir?"><select disabled={!canEdit} className={inp} value={v.gwVatIncluded ?? "1"} onChange={(e) => set("gwVatIncluded", e.target.value)}><option value="1">Bəli</option><option value="0">Xeyr</option></select></Field>
            <Field label="Admin bildiriş e-maili"><input disabled={!canEdit} className={inp} value={v.gwAdminEmail ?? ""} onChange={(e) => set("gwAdminEmail", e.target.value)} /></Field>
          </div>
          <Save keys={["gwDefault", "gwMin", "gwMax", "gwVat", "gwVatIncluded", "gwAdminEmail"]} />
        </Panel>
      )}
      {tab === "cur" && (
        <Panel title="Məzənnə">
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="1 USD = ? AZN"><input disabled={!canEdit} className={inp} value={v.gwUsdRate ?? ""} onChange={(e) => set("gwUsdRate", e.target.value)} /></Field>
            <Field label="1 EUR = ? AZN"><input disabled={!canEdit} className={inp} value={v.gwEurRate ?? ""} onChange={(e) => set("gwEurRate", e.target.value)} /></Field>
          </div>
          <Save keys={["gwUsdRate", "gwEurRate"]} />
        </Panel>
      )}
      {tab === "hook" && (
        <Panel title="Webhook Sazlamaları">
          <div className="grid gap-3">
            <Field label="Webhook URL" hint="Bu URL-i ödəniş şlüzünün panelindəki Webhook bölməsinə daxil edin"><input readOnly className={inp} value={typeof window !== "undefined" ? `${window.location.origin}/api/checkout/webhook` : ""} /></Field>
            <Field label="Webhook Secret"><input disabled={!canEdit} className={inp} value={v.gwWebhookSecret ?? ""} onChange={(e) => set("gwWebhookSecret", e.target.value)} /></Field>
          </div>
          <Save keys={["gwWebhookSecret"]} />
          <h4 className="mb-2 mt-5 font-bold">Canlı Jurnal</h4>
          <div className="max-h-60 overflow-auto rounded-xl bg-slate-900 p-3 font-mono text-xs text-emerald-300">
            {data?.recent.length ? data.recent.map((l) => <div key={l.id}>[{fmtDate(l.createdAt)}] {l.message}</div>) : "— Jurnal boşdur —"}
          </div>
        </Panel>
      )}
      {tab === "test" && (
        <Panel title="⚠️ Sandbox / Test Rejimi" desc="Test rejimi aktiv olduqda heç bir real ödəniş qəbul edilmir. Bütün əməliyyatlar simulyasiya edilir.">
          <label className="mb-4 flex items-center gap-2 font-bold"><input type="checkbox" disabled={!canEdit} checked={testMode} onChange={(e) => set("gwTestMode", e.target.checked ? "1" : "0")} /> 🔧 Test rejimi {testMode ? "AKTİV" : "söndürülüb"}</label>
          <p className="mb-3 text-sm text-slate-600">Test kart nömrəsi: <code>4111 1111 1111 1111</code> · Son tarix: 12/30 · CVV: 123 · Ad: TEST USER</p>
          <h4 className="mb-2 font-bold">Ssenari Testləri</h4>
          <div className="grid gap-2 sm:grid-cols-3">
            {[["✅ Uğurlu ödəniş", "Normal axış"], ["❌ Rədd edilmiş kart", "Ödəniş icra edilə bilmədi"], ["🔄 Geri qaytarma", "Refund axışı"]].map(([a, b]) => (
              <div key={a} className="rounded-xl bg-slate-50 p-3 text-sm"><div className="font-bold">{a}</div><div className="text-slate-500">{b}</div></div>
            ))}
          </div>
          <Save keys={["gwTestMode"]} />
        </Panel>
      )}
    </>
  );
}
