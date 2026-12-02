"use client";
import { useState } from "react";
import { api, Btn, DateRange, Field, fmtDate, inp, Modal, Panel, Stat, StatusBadge, Table, useLoad } from "./ui";

type TestLite = { id: number; name: string };

export function Reports() {
  const [tab, setTab] = useState("results");
  const [rg, setRg] = useState({ from: "", to: "" });
  const [testId, setTestId] = useState("");
  const [method, setMethod] = useState("");
  const { data: tl } = useLoad<{ rows: TestLite[] }>("tests.list");
  const tabs = [["results", "🎯 Nəticələr / Yönəlmələr"], ["sales", "📈 Satış"], ["users", "👥 İstifadəçilər"], ["inbox", "📥 Gələn mesajlar"], ["outbox", "📤 Gedən mesajlar"]];
  return (
    <>
      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`rounded-full px-4 py-2 text-sm font-bold ${tab === k ? "bg-indigo-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>{l}</button>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap items-end gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
        <DateRange v={rg} set={setRg} />
        {(tab === "results" || tab === "sales") && (
          <Field label="Test növü">
            <select className={inp} value={testId} onChange={(e) => setTestId(e.target.value)}>
              <option value="">Hamısı</option>
              {tl?.rows.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>
          </Field>
        )}
        {tab === "sales" && (
          <Field label="Ödəniş növü">
            <select className={inp} value={method} onChange={(e) => setMethod(e.target.value)}>
              <option value="">Hamısı</option>
              <option value="card">Bank kartı</option>
              <option value="birbank">Birbank / ABB Pay</option>
              <option value="free">Pulsuz</option>
            </select>
          </Field>
        )}
      </div>
      {tab === "results" && <Results rg={rg} testId={testId} />}
      {tab === "sales" && <Sales rg={rg} testId={testId} method={method} />}
      {tab === "users" && <UsersReport rg={rg} />}
      {tab === "inbox" && <MsgReport box="inbox" rg={rg} />}
      {tab === "outbox" && <MsgReport box="outbox" rg={rg} />}
    </>
  );
}

function Results({ rg, testId }: { rg: { from: string; to: string }; testId: string }) {
  const { data } = useLoad<{ total: number; rows: { field: string; n: number; pct: number }[] }>("reports.results", { ...rg, testId });
  return (
    <Panel title="🎯 Nəticələr / Yönəlmələr hesabatı" desc="Testləri tamamlamış istifadəçilərin neçə faizinin hansı sahəyə yönəldiyini göstərir. Məqsəd: gələcəkdə yönəlmə meyllərini izləmək.">
      <div className="mb-4 grid grid-cols-3 gap-3">
        <Stat n={data?.total ?? 0} label="Tamamlanmış test" />
        <Stat n={data?.rows.length ?? 0} label="Fərqli sahə" tone="sky" />
        <Stat n={data?.rows[0]?.field ?? "—"} label="Ən populyar sahə" tone="emerald" />
      </div>
      <Table
        csvName="yonelmeler"
        rows={data?.rows}
        cols={[
          { h: "Sahə / Yönəlmə", r: (r) => <b>{r.field}</b> },
          { h: "Nəticə sayı", r: (r) => r.n },
          { h: "Faiz", r: (r) => (<div className="flex items-center gap-2"><div className="h-2 w-28 overflow-hidden rounded-full bg-slate-200"><div className="h-full bg-indigo-500" style={{ width: `${r.pct}%` }} /></div>{r.pct}%</div>), csv: (r) => r.pct },
        ]}
      />
    </Panel>
  );
}

type SaleRow = { id: number; uid: number; user: string; login: string; date: string; phone: string; birth: string; school: string; test: string; kind: string; amount: number; standard: number; promo: number | null; note: string; status: string; refund: string; account: string };

function Sales({ rg, testId, method }: { rg: { from: string; to: string }; testId: string; method: string }) {
  const { data } = useLoad<{ rows: SaleRow[] }>("reports.sales", { ...rg, testId, method });
  return (
    <Panel title="📈 Satış hesabatı">
      <Table
        csvName="satis-hesabati"
        rows={data?.rows}
        empty="Hələ satış yoxdur"
        cols={[
          { h: "İstifadəçi İD", r: (r) => r.uid },
          { h: "İstifadəçi", r: (r) => r.user },
          { h: "Login", r: (r) => r.login },
          { h: "Tarix", r: (r) => fmtDate(r.date) },
          { h: "Mobil", r: (r) => r.phone },
          { h: "Təvəllüd", r: (r) => r.birth },
          { h: "Məktəb", r: (r) => r.school },
          { h: "Test növü", r: (r) => r.test },
          { h: "Növ", r: (r) => r.kind },
          { h: "Alış məbləği", r: (r) => `${r.amount.toFixed(2)} ₼` },
          { h: "Standart satış qiyməti", r: (r) => `${r.standard.toFixed(2)} ₼` },
          { h: "Promo qiymət", r: (r) => (r.promo !== null ? `${r.promo.toFixed(2)} ₼` : "—") },
          { h: "Qeyd (pulsuz səbəb)", r: (r) => r.note },
          { h: "Status", r: (r) => <StatusBadge s={r.status} />, csv: (r) => r.status },
          { h: "Vozvrat", r: (r) => r.refund },
          { h: "Hesab statusu", r: (r) => <StatusBadge s={r.account} />, csv: (r) => r.account },
        ]}
      />
    </Panel>
  );
}

type UserRep = { id: number; name: string; email: string; phone: string; birth: string; school: string; buys: number; sum: number; date: string; status: string };

function UsersReport({ rg }: { rg: { from: string; to: string } }) {
  const { data } = useLoad<{ rows: UserRep[] }>("reports.users", rg);
  return (
    <Panel title="👥 İstifadəçilər hesabatı" desc="Qeydiyyatdan keçən bütün istifadəçilər — qeydiyyat məlumatları, alış sayı, ümumi məbləğ, qeydiyyat tarixi və status.">
      <Table
        csvName="istifadeciler"
        rows={data?.rows}
        empty="Hələ qeydiyyat yoxdur"
        cols={[
          { h: "İstifadəçi İD", r: (r) => r.id },
          { h: "Soyad Ad Ata adı", r: (r) => r.name },
          { h: "Login (E-mail)", r: (r) => r.email },
          { h: "Mobil", r: (r) => r.phone },
          { h: "Təvəllüd", r: (r) => r.birth },
          { h: "Məktəb", r: (r) => r.school },
          { h: "Alış sayı", r: (r) => r.buys },
          { h: "Cəm məbləğ", r: (r) => `${r.sum.toFixed(2)} ₼` },
          { h: "Qeydiyyat tarixi", r: (r) => fmtDate(r.date) },
          { h: "Status", r: (r) => <StatusBadge s={r.status} />, csv: (r) => r.status },
        ]}
      />
    </Panel>
  );
}

type Msg = { id: number; name: string; email: string; phone: string; topic: string; body: string; isRead: boolean; createdAt: string; replies: number; parentTopic: string };

function MsgReport({ box, rg }: { box: "inbox" | "outbox"; rg: { from: string; to: string } }) {
  const { data } = useLoad<{ rows: Msg[] }>(`reports.${box}`, rg);
  return box === "inbox" ? (
    <Panel title="📥 Gələn mesajlar hesabatı" desc="Daxil olan bütün müraciətlər — göndərən, əlaqə məlumatları, mövzu, tarix, oxunma statusu və alınan cavab sayı.">
      <Table
        csvName="gelen-mesajlar"
        rows={data?.rows}
        empty="Gələn mesaj yoxdur"
        cols={[
          { h: "Ad Soyad", r: (m) => m.name },
          { h: "E-mail", r: (m) => m.email },
          { h: "Mobil", r: (m) => m.phone },
          { h: "Mövzu", r: (m) => m.topic },
          { h: "Mesaj", r: (m) => <span className="line-clamp-2 max-w-xs whitespace-normal">{m.body}</span>, csv: (m) => m.body },
          { h: "Tarix", r: (m) => fmtDate(m.createdAt) },
          { h: "Status", r: (m) => (m.isRead ? "Oxunub" : "Yeni") },
          { h: "Cavab sayı", r: (m) => m.replies },
        ]}
      />
    </Panel>
  ) : (
    <Panel title="📤 Gedən mesajlar hesabatı" desc="Göndərilən bütün cavablar — alıcı, e-mail, cavabın mətni, cavab tarixi və aid olduğu müraciətin mövzusu.">
      <Table
        csvName="geden-mesajlar"
        rows={data?.rows}
        empty="Gedən mesaj yoxdur"
        cols={[
          { h: "Alıcı", r: (m) => m.name },
          { h: "E-mail", r: (m) => m.email },
          { h: "Cavab mətni", r: (m) => <span className="line-clamp-2 max-w-xs whitespace-normal">{m.body}</span>, csv: (m) => m.body },
          { h: "Aid mövzu", r: (m) => m.parentTopic || m.topic },
          { h: "Cavab tarixi", r: (m) => fmtDate(m.createdAt) },
        ]}
      />
    </Panel>
  );
}

type UserRow = { id: number; name: string; email: string; phone: string; birth: string; school: string; plan: string; status: string; date: string };

export function UsersPanel({ canEdit }: { canEdit: boolean }) {
  const [f, setF] = useState({ name: "", email: "", phone: "", from: "", to: "", birth: "" });
  const { data, reload } = useLoad<{ rows: UserRow[] }>("users.list", f);
  const { data: tl } = useLoad<{ rows: TestLite[] }>("tests.list");
  const [view, setView] = useState<number | null>(null);
  const [grant, setGrant] = useState<{ id: number; testId: string; reason: string } | null>(null);
  return (
    <Panel title="👥 Qeydiyyatdan keçmiş istifadəçilər">
      <div className="mb-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Field label="Ad / Soyad / Ata adı"><input className={inp} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="E-mail"><input className={inp} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <Field label="Telefon"><input className={inp} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
        <Field label="Qeydiyyat tarixi (dən)"><input type="date" className={inp} value={f.from} onChange={(e) => setF({ ...f, from: e.target.value })} /></Field>
        <Field label="Qeydiyyat tarixi (dək)"><input type="date" className={inp} value={f.to} onChange={(e) => setF({ ...f, to: e.target.value })} /></Field>
        <Field label="Təvəllüd"><input type="date" className={inp} value={f.birth} onChange={(e) => setF({ ...f, birth: e.target.value })} /></Field>
      </div>
      <Table
        csvName="qeydiyyat"
        rows={data?.rows}
        empty="Hələ qeydiyyat yoxdur"
        cols={[
          { h: "ID", r: (u) => u.id },
          { h: "Ad Soyad", r: (u) => <b>{u.name}</b> },
          { h: "E-mail", r: (u) => u.email },
          { h: "Telefon", r: (u) => u.phone },
          { h: "Təvəllüd", r: (u) => u.birth },
          { h: "Məktəb", r: (u) => u.school },
          { h: "Tarif", r: (u) => u.plan },
          { h: "Status", r: (u) => <StatusBadge s={u.status} />, csv: (u) => u.status },
          { h: "Tarix", r: (u) => fmtDate(u.date) },
          {
            h: "Əməliyyat",
            r: (u) => (
              <div className="flex gap-1">
                <Btn small kind="ghost" onClick={() => setView(u.id)}>Kabinetə bax</Btn>
                {canEdit && (
                  <>
                    <Btn small kind="ok" onClick={() => setGrant({ id: u.id, testId: String(tl?.rows[0]?.id ?? ""), reason: "" })}>Pulsuz test</Btn>
                    <Btn small kind="ghost" onClick={async () => { await api("users.setStatus", { id: u.id, status: u.status === "active" ? "disabled" : "active" }); reload(); }}>{u.status === "active" ? "Deaktiv et" : "Aktiv et"}</Btn>
                    <Btn small kind="danger" onClick={async () => { if (confirm("Hesab silinsin? (bərpa edilə bilər)")) { await api("users.delete", { id: u.id }); reload(); } }}>Sil</Btn>
                  </>
                )}
              </div>
            ),
          },
        ]}
      />
      {view && <UserView id={view} canEdit={canEdit} onClose={() => setView(null)} />}
      {grant && (
        <Modal title="Pulsuz dostup ver" onClose={() => setGrant(null)}>
          <div className="space-y-3">
            <Field label="Test">
              <select className={inp} value={grant.testId} onChange={(e) => setGrant({ ...grant, testId: e.target.value })}>
                {tl?.rows.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </Field>
            <Field label="Qeyd (pulsuz səbəb)"><input className={inp} value={grant.reason} onChange={(e) => setGrant({ ...grant, reason: e.target.value })} /></Field>
            <div className="flex justify-end gap-2"><Btn kind="ghost" onClick={() => setGrant(null)}>Ləğv et</Btn><Btn onClick={async () => { const r = await api("users.grantFree", grant); if (r.error) alert(r.error); setGrant(null); reload(); }}>Ver</Btn></div>
          </div>
        </Modal>
      )}
    </Panel>
  );
}

function UserView({ id, canEdit, onClose }: { id: number; canEdit: boolean; onClose: () => void }) {
  const { data, reload } = useLoad<{
    user: Record<string, string | number | null>;
    payments: { ref: string; test: string; amount: string; status: string; free: boolean }[];
    attempts: { id: number; status: string; field: string | null; code: string; reliability: string }[];
  }>("users.view", { id });
  return (
    <Modal title="Kabinet məlumatları" onClose={onClose}>
      {!data?.user ? "Yüklənir…" : (
        <div className="space-y-4 text-sm">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-4">
            <div><b>Ad:</b> {data.user.fullName} {data.user.fatherName}</div>
            <div><b>E-mail:</b> {data.user.email}</div>
            <div><b>Telefon:</b> {data.user.phone}</div>
            <div><b>Təvəllüd:</b> {data.user.birthDate}</div>
            <div><b>Sinif:</b> {data.user.grade}</div>
            <div><b>Məktəb:</b> {data.user.schoolName}</div>
          </div>
          <div>
            <h4 className="mb-1 font-bold">Ödənişlər</h4>
            <Table rows={data.payments} cols={[{ h: "Ref", r: (p) => p.ref }, { h: "Test", r: (p) => p.test }, { h: "Məbləğ", r: (p) => `${p.amount} ₼${p.free ? " (pulsuz)" : ""}` }, { h: "Status", r: (p) => <StatusBadge s={p.status} /> }]} />
          </div>
          <div>
            <h4 className="mb-1 font-bold">Testlər</h4>
            <Table rows={data.attempts} cols={[{ h: "Test №", r: (a) => a.id }, { h: "Status", r: (a) => <StatusBadge s={a.status === "in_progress" ? "pending" : a.status} /> }, { h: "Holland", r: (a) => a.code }, { h: "Sahə", r: (a) => a.field }, { h: "Etibarlılıq", r: (a) => a.reliability }, { h: "", r: (a) => canEdit && a.status !== "new" && <Btn small kind="danger" onClick={async () => { if (confirm("Test sıfırlansın və yenidən aktivləşdirilsin?")) { await api("users.reactivate", { attemptId: a.id }); reload(); } }}>Yenidən aktivləşdir</Btn> }]} />
          </div>
        </div>
      )}
    </Modal>
  );
}

export function Deleted({ canEdit }: { canEdit: boolean }) {
  const { data, reload } = useLoad<{ rows: { id: number; fullName: string; email: string; schoolName: string; deletedAt: string }[] }>("deleted.list");
  const [view, setView] = useState<number | null>(null);
  return (
    <Panel title="🗑 Silinmiş şəxsi hesablar" desc="Silinmiş istifadəçi hesabları burada saxlanılır. «Kabinetə bax» ilə hesabın məlumatlarına baxa, «Bərpa et» ilə hesabı geri qaytara bilərsiniz. Hesablar tam silinmir — satış tarixçəsi qorunur.">
      <Table
        rows={data?.rows}
        empty="Silinmiş hesab yoxdur"
        cols={[
          { h: "Ad Soyad", r: (u) => <b>{u.fullName}</b> },
          { h: "E-mail", r: (u) => u.email },
          { h: "Məktəb", r: (u) => u.schoolName },
          { h: "Silinmə tarixi", r: (u) => fmtDate(u.deletedAt) },
          { h: "Əməliyyat", r: (u) => (<div className="flex gap-1"><Btn small kind="ghost" onClick={() => setView(u.id)}>Kabinetə bax</Btn>{canEdit && <Btn small kind="ok" onClick={async () => { await api("deleted.restore", { id: u.id }); reload(); }}>Bərpa et</Btn>}</div>) },
        ]}
      />
      {view && <UserView id={view} canEdit={false} onClose={() => setView(null)} />}
    </Panel>
  );
}
