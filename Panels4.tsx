"use client";
import { useEffect, useState } from "react";
import { api, Btn, DateRange, Field, fmtDate, inp, Modal, Panel, StatusBadge, Table, useLoad } from "./ui";
import { SettingsForm } from "./Panels3";

type Faq = { id: number; question: string; answer: string; category: string | null };

export function SettingsPanel({ canEdit }: { canEdit: boolean }) {
  const { data } = useLoad<{ settings: Record<string, string> }>("settings.get");
  const [d, setD] = useState({ value: "0", unit: "minutes" });
  const [msg, setMsg] = useState("");
  const { data: fq, reload } = useLoad<{ rows: Faq[] }>("faqs.list");
  const [edit, setEdit] = useState<Partial<Faq> | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (data?.settings) setD({ value: data.settings.resultDelayValue, unit: data.settings.resultDelayUnit });
  }, [data]);
  return (
    <>
      <Panel title="⚙️ Ümumi sazlamalar">
        <div className="grid gap-3 md:grid-cols-3">
          <div className="md:col-span-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
            <b>Nəticənin hazır olma müddəti.</b> Test bitdikdən neçə müddət sonra nəticə istifadəçinin şəxsi kabinetində açılsın. E-mail göndərilmir.
          </div>
          <Field label="Müddət"><input type="number" min={0} disabled={!canEdit} className={inp} value={d.value} onChange={(e) => setD({ ...d, value: e.target.value })} /></Field>
          <Field label="Vahid">
            <select disabled={!canEdit} className={inp} value={d.unit} onChange={(e) => setD({ ...d, unit: e.target.value })}>
              <option value="minutes">Dəqiqə</option><option value="hours">Saat</option><option value="days">Gün</option>
            </select>
          </Field>
          {canEdit && (
            <div className="flex items-end gap-3">
              <Btn onClick={async () => { const r = await api("settings.save", { values: { resultDelayValue: d.value || "0", resultDelayUnit: d.unit } }); setMsg(r.error ?? "✔ Yadda saxlanıldı"); }}>Yadda saxla</Btn>
              <span className="text-sm font-semibold text-emerald-600">{msg}</span>
            </div>
          )}
        </div>
      </Panel>
      <Panel title="🏠 Ana səhifə" desc="Ana səhifənin başlığı, alt mətni, saytın adı və naviqasiya linklərinin adlarını idarə edin.">
        <SettingsForm canEdit={canEdit} keys={["siteName", "navHome", "navAbout", "navFaq", "navContact", "heroTitle", "heroSubtitle"]} />
      </Panel>
      <Panel title="📄 «Haqqımızda» səhifəsi" desc="Haqqımızda səhifəsindəki mətnləri buradan dəyişə bilərsiniz.">
        <SettingsForm canEdit={canEdit} keys={["aboutTitle", "aboutHero", "missionTitle", "missionText"]} />
      </Panel>
      <Panel title="📊 Statistika kartları" desc="Rəqəmlər olduğu kimi qalır; etiketlər mətn kimi göstərilir.">
        <SettingsForm canEdit={canEdit} keys={["stat1n", "stat1l", "stat2n", "stat2l", "stat3n", "stat3l", "stat4n", "stat4l"]} />
      </Panel>
      <Panel title="💎 Dəyər kartları" desc="Hər kart: başlıq + mətn.">
        <SettingsForm canEdit={canEdit} keys={["val1t", "val1x", "val2t", "val2x", "val3t", "val3x"]} />
      </Panel>
      <Panel title="👥 Komanda">
        <SettingsForm canEdit={canEdit} keys={["teamTitle", "teamText"]} />
      </Panel>
      <Panel title="❓ FAQ (Tez-tez verilən suallar)" desc="Sualları redaktə edin, silin və ya yeni sual əlavə edin. Dəyişikliklər ana səhifədəki FAQ bölməsində dərhal əks olunur." actions={canEdit && <Btn onClick={() => setEdit({ category: "Ümumi" })}>+ Yeni sual əlavə et</Btn>}>
        <Table
          rows={fq?.rows}
          cols={[
            { h: "Sual", r: (f) => <b>{f.question}</b> },
            { h: "Cavab", r: (f) => <span className="line-clamp-1 max-w-md">{f.answer}</span> },
            { h: "Kateqoriya", r: (f) => f.category },
            { h: "", r: (f) => canEdit && (<div className="flex gap-1"><Btn small kind="ghost" onClick={() => setEdit(f)}>Redaktə</Btn><Btn small kind="danger" onClick={async () => { if (confirm("Silinsin?")) { await api("faqs.delete", { id: f.id }); reload(); } }}>Sil</Btn></div>) },
          ]}
        />
        {edit && (
          <Modal title="FAQ" onClose={() => setEdit(null)}>
            <div className="space-y-3">
              <Field label="Sual"><input className={inp} value={edit.question ?? ""} onChange={(e) => setEdit({ ...edit, question: e.target.value })} /></Field>
              <Field label="Cavab"><textarea className={inp} rows={4} value={edit.answer ?? ""} onChange={(e) => setEdit({ ...edit, answer: e.target.value })} /></Field>
              <Field label="Kateqoriya"><input className={inp} value={edit.category ?? ""} onChange={(e) => setEdit({ ...edit, category: e.target.value })} /></Field>
              <div className="flex justify-end gap-2"><Btn kind="ghost" onClick={() => setEdit(null)}>Ləğv et</Btn><Btn onClick={async () => { const r = await api("faqs.save", edit as Record<string, unknown>); if (r.error) return alert(r.error); setEdit(null); reload(); }}>Yadda saxla</Btn></div>
            </div>
          </Modal>
        )}
      </Panel>
      <Panel title="🛡️ Məxfilik siyasəti"><SettingsForm canEdit={canEdit} keys={["privacyTitle", "privacyBody"]} /></Panel>
      <Panel title="📑 İstifadə şərtləri"><SettingsForm canEdit={canEdit} keys={["termsTitle", "termsBody"]} /></Panel>
      <Panel title="📋 Valideyn Razılıq və Məxfilik Bildirişi" desc="Qeydiyyatın son mərhələsində istifadəçiyə göstərilən razılaşma sənədi. Yer tutucular: {{company}}, {{voen}}, {{email}}, {{phone}}, {{address}} və imza tarixi üçün {{tarix}}.">
        <SettingsForm canEdit={canEdit} keys={["consentCompany", "consentVoen", "consentEmail", "consentPhone", "consentAddress", "consentTitle", "consentBody"]} />
      </Panel>
    </>
  );
}

type PageRow = { id: number; slug: string; title: string; icon: string | null; hero: string | null; subtitle: string | null; content: string | null; active: boolean };

export function PagesPanel({ canEdit }: { canEdit: boolean }) {
  const { data, reload } = useLoad<{ rows: PageRow[] }>("pages.list");
  const [edit, setEdit] = useState<Partial<PageRow> | null>(null);
  return (
    <Panel title="📄 Səhifələr" desc="Əlavə səhifələr yaradın — onlar menyuda görünür və /p/səhifə-adı ünvanında açılır. Məzmunda HTML dəstəklənir." actions={canEdit && <Btn onClick={() => setEdit({ active: true })}>+ Yeni səhifə</Btn>}>
      <Table
        rows={data?.rows}
        empty="Əlavə səhifə yoxdur"
        cols={[
          { h: "Səhifə adı (menyuda)", r: (p) => <b>{p.title}</b> },
          { h: "Ünvan", r: (p) => `/p/${p.slug}` },
          { h: "Status", r: (p) => <StatusBadge s={p.active ? "active" : "disabled"} /> },
          { h: "", r: (p) => canEdit && (<div className="flex gap-1"><Btn small kind="ghost" onClick={() => setEdit(p)}>Redaktə</Btn><Btn small kind="danger" onClick={async () => { if (confirm("Silinsin?")) { await api("pages.delete", { id: p.id }); reload(); } }}>Sil</Btn></div>) },
        ]}
      />
      {edit && (
        <Modal title="Səhifə" onClose={() => setEdit(null)}>
          <div className="space-y-3">
            <Field label="Səhifə adı (menyuda görünən)"><input className={inp} value={edit.title ?? ""} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></Field>
            <Field label="İkon (istəyə bağlı)"><input className={inp} value={edit.icon ?? ""} onChange={(e) => setEdit({ ...edit, icon: e.target.value })} /></Field>
            <Field label="Başlıq (hero)"><input className={inp} value={edit.hero ?? ""} onChange={(e) => setEdit({ ...edit, hero: e.target.value })} /></Field>
            <Field label="Qısa təsvir (hero alt mətni)"><input className={inp} value={edit.subtitle ?? ""} onChange={(e) => setEdit({ ...edit, subtitle: e.target.value })} /></Field>
            <Field label="Məzmun (HTML dəstəklənir)"><textarea className={inp} rows={8} value={edit.content ?? ""} onChange={(e) => setEdit({ ...edit, content: e.target.value })} /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={edit.active !== false} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} /> Aktiv</label>
            <div className="flex justify-end gap-2"><Btn kind="ghost" onClick={() => setEdit(null)}>Ləğv et</Btn><Btn onClick={async () => { const r = await api("pages.save", edit as Record<string, unknown>); if (r.error) return alert(r.error); setEdit(null); reload(); }}>Yadda saxla</Btn></div>
          </div>
        </Modal>
      )}
    </Panel>
  );
}

export function Logs() {
  const [f, setF] = useState({ from: "", to: "", category: "", level: "", q: "" });
  const { data } = useLoad<{ rows: { id: number; createdAt: string; category: string; level: string; message: string }[] }>("logs.list", f);
  return (
    <Panel title="📜 Sayt loqları (jurnal)" desc="Saytda baş verən hadisələr (qeydiyyat, giriş, ödəniş, test, admin əməliyyatları və s.) burada qeydə alınır. Ən yeni hadisə yuxarıdadır.">
      <div className="mb-4 grid gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Field label="Kateqoriya">
          <select className={inp} value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
            <option value="">Hamısı</option>
            {["auth", "register", "payment", "test", "contact", "admin"].map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Səviyyə">
          <select className={inp} value={f.level} onChange={(e) => setF({ ...f, level: e.target.value })}>
            <option value="">Hamısı</option><option>info</option><option>warn</option><option>error</option>
          </select>
        </Field>
        <Field label="Axtarış"><input className={inp} value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} /></Field>
        <DateRange v={{ from: f.from, to: f.to }} set={(x) => setF({ ...f, ...x })} />
      </div>
      <Table
        csvName="loglar"
        rows={data?.rows}
        empty="Jurnal boşdur"
        cols={[
          { h: "Tarix / Vaxt", r: (l) => fmtDate(l.createdAt) },
          { h: "Kateqoriya", r: (l) => l.category },
          { h: "Səviyyə", r: (l) => <StatusBadge s={l.level} /> , csv: (l) => l.level },
          { h: "Hadisə", r: (l) => l.message },
        ]}
      />
    </Panel>
  );
}

type StaffRow = { id: number; name: string; login: string; roleId: number; status: string; schoolIds: number[]; isSuper: boolean };
type RoleRow = { id: number; name: string; permissions: Record<string, "view" | "edit">; isSuper: boolean };

export function StaffPanel({ canEdit }: { canEdit: boolean }) {
  const { data, reload } = useLoad<{ staff: StaffRow[]; roles: RoleRow[]; schools: { id: number; name: string }[]; sections: { id: string; label: string; icon: string }[] }>("staff.list");
  const [s, setS] = useState<(Partial<StaffRow> & { password?: string }) | null>(null);
  const [r, setR] = useState<Partial<RoleRow> | null>(null);
  const [pw, setPw] = useState({ current: "", newPassword: "", again: "" });
  const [pwMsg, setPwMsg] = useState("");
  const roleName = (id: number) => data?.roles.find((x) => x.id === id)?.name ?? "";
  return (
    <>
      <Panel title="👤 İşçilər" desc="İşçilər öz login və parolu ilə admin panelə daxil olur. Hər işçinin rolu onun görə/redaktə edə biləcəyi bölmələri müəyyən edir. Super admin silinə və ya məhdudlaşdırıla bilməz." actions={canEdit && <Btn onClick={() => setS({ status: "active", roleId: data?.roles[1]?.id, schoolIds: [] })}>+ Yeni işçi</Btn>}>
        <Table
          rows={data?.staff}
          cols={[
            { h: "Ad", r: (x) => <b>{x.name}</b> },
            { h: "Login", r: (x) => x.login },
            { h: "Rol", r: (x) => roleName(x.roleId) },
            { h: "Status", r: (x) => <StatusBadge s={x.status} /> },
            { h: "Əməliyyat", r: (x) => canEdit && !x.isSuper && (<div className="flex gap-1"><Btn small kind="ghost" onClick={() => setS(x)}>Redaktə</Btn><Btn small kind="danger" onClick={async () => { if (confirm("Silinsin?")) { const q = await api("staff.delete", { id: x.id }); if (q.error) alert(q.error); reload(); } }}>Sil</Btn></div>) },
          ]}
        />
      </Panel>
      <Panel title="🎭 Rollar" desc="Hər rol üçün hansı bölmələri görə (👁) və redaktə edə (✏️) biləcəyini tənzimləyin." actions={canEdit && <Btn onClick={() => setR({ permissions: {} })}>+ Yeni rol</Btn>}>
        <Table
          rows={data?.roles}
          cols={[
            { h: "Rol adı", r: (x) => <b>{x.name}</b> },
            { h: "Bölmə icazələri", r: (x) => (x.isSuper ? "Hamısı (👁 + ✏️)" : Object.entries(x.permissions).map(([k, v]) => `${v === "edit" ? "✏️" : "👁"} ${data?.sections.find((q) => q.id === k)?.label ?? k}`).join(" · ")) },
            { h: "", r: (x) => canEdit && !x.isSuper && (<div className="flex gap-1"><Btn small kind="ghost" onClick={() => setR(x)}>Redaktə</Btn><Btn small kind="danger" onClick={async () => { if (confirm("Silinsin?")) { const q = await api("roles.delete", { id: x.id }); if (q.error) alert(q.error); reload(); } }}>Sil</Btn></div>) },
          ]}
        />
      </Panel>
      <Panel title="🔑 Öz parolunuzu dəyişin" desc="Ən azı 8, ən çox 20 simvol. Növbəti girişdə yeni parolu istifadə edin. Cari sessiyanız bağlanmır.">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Cari parol"><input type="password" className={inp} value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></Field>
          <Field label="Yeni parol"><input type="password" className={inp} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></Field>
          <Field label="Parolu təkrar yazın"><input type="password" className={inp} value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} /></Field>
        </div>
        <div className="mt-3 flex items-center gap-3">
          <Btn onClick={async () => { if (pw.newPassword !== pw.again) return setPwMsg("Parollar uyğun gəlmir"); const q = await api("me.password", pw); setPwMsg(q.error ?? "✔ Parol dəyişdirildi"); }}>Parolu dəyiş</Btn>
          <span className="text-sm font-semibold text-slate-600">{pwMsg}</span>
        </div>
      </Panel>
      {s && (
        <Modal title={s.id ? "İşçini redaktə et" : "Yeni işçi"} onClose={() => setS(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Ad Soyad"><input className={inp} value={s.name ?? ""} onChange={(e) => setS({ ...s, name: e.target.value })} /></Field>
            <Field label="Login (istifadəçi adı)"><input className={inp} value={s.login ?? ""} onChange={(e) => setS({ ...s, login: e.target.value })} /></Field>
            <Field label="Parol" hint={s.id ? "Boş buraxsanız dəyişməz" : "8–20 simvol"}><input type="password" className={inp} value={s.password ?? ""} onChange={(e) => setS({ ...s, password: e.target.value })} /></Field>
            <Field label="Rol"><select className={inp} value={s.roleId} onChange={(e) => setS({ ...s, roleId: Number(e.target.value) })}>{data?.roles.filter((x) => !x.isSuper).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></Field>
            <Field label="Status"><select className={inp} value={s.status} onChange={(e) => setS({ ...s, status: e.target.value })}><option value="active">Aktiv</option><option value="disabled">Deaktiv</option></select></Field>
            <Field label="Məktəb əhatəsi (direktor üçün)" hint="Boş buraxsanız — işçi bütün məktəbləri görür. Məktəb seçsəniz — yalnız həmin məktəb(lər)in hesabatını görür.">
              <select multiple className={`${inp} h-28`} value={(s.schoolIds ?? []).map(String)} onChange={(e) => setS({ ...s, schoolIds: Array.from(e.target.selectedOptions).map((o) => Number(o.value)) })}>
                {data?.schools.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            </Field>
          </div>
          <div className="mt-4 flex justify-end gap-2"><Btn kind="ghost" onClick={() => setS(null)}>Ləğv et</Btn><Btn onClick={async () => { const q = await api("staff.save", s as Record<string, unknown>); if (q.error) return alert(q.error); setS(null); reload(); }}>Yadda saxla</Btn></div>
        </Modal>
      )}
      {r && (
        <Modal title={r.id ? "Rolu redaktə et" : "Yeni rol"} onClose={() => setR(null)}>
          <Field label="Rol adı"><input className={inp} value={r.name ?? ""} onChange={(e) => setR({ ...r, name: e.target.value })} /></Field>
          <h4 className="mb-2 mt-4 text-sm font-bold">Bölmə icazələri</h4>
          <div className="grid gap-1">
            {data?.sections.map((sec) => {
              const cur = r.permissions?.[sec.id] ?? "";
              return (
                <div key={sec.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-sm">
                  <span>{sec.icon} {sec.label}</span>
                  <select className="rounded border border-slate-300 px-2 py-1 text-xs" value={cur} onChange={(e) => { const p = { ...(r.permissions ?? {}) }; if (!e.target.value) delete p[sec.id]; else p[sec.id] = e.target.value as "view" | "edit"; setR({ ...r, permissions: p }); }}>
                    <option value="">—</option><option value="view">👁 Görə bilər</option><option value="edit">✏️ Redaktə edə bilər</option>
                  </select>
                </div>
              );
            })}
          </div>
          <div className="mt-4 flex justify-end gap-2"><Btn kind="ghost" onClick={() => setR(null)}>Ləğv et</Btn><Btn onClick={async () => { const q = await api("roles.save", r as Record<string, unknown>); if (q.error) return alert(q.error); setR(null); reload(); }}>Yadda saxla</Btn></div>
        </Modal>
      )}
    </>
  );
}
