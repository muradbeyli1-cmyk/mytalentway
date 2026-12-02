"use client";
import { useState } from "react";
import { api, Btn, DateRange, Field, fmtDate, inp, Modal, Panel, Stat, StatusBadge, Table, useLoad } from "./ui";

type TestRow = { id: number; name: string; gradeGroup: string; description: string | null; price: string; promoPrice: string | null; status: string; sortOrder: number };

export function Dashboard({ go }: { go: (s: string) => void }) {
  const [rg, setRg] = useState({ from: "", to: "" });
  const { data } = useLoad<{
    stats: Record<string, number>;
    byDay: { day: string; total: number; unique: number; fresh: number; returning: number }[];
    sales: { total: number; revenue: number; free: number; completed: number };
    tests: TestRow[];
  }>("dashboard.get", rg);
  const s = data?.stats;
  const days = ["Bazar", "Bazar ertəsi", "Çərşənbə axşamı", "Çərşənbə", "Cümə axşamı", "Cümə", "Şənbə"];
  return (
    <>
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-6">
        <Stat n={s?.visits ?? 0} label="Ümumi ziyarət" />
        <Stat n={s?.unique ?? 0} label="Unikal ziyarətçi" tone="sky" />
        <Stat n={s?.registrations ?? 0} label="Qeydiyyat" tone="emerald" />
        <Stat n={s?.tests ?? 0} label="Test" tone="amber" />
        <Stat n={s?.games ?? 0} label="Oyun modulu" tone="pink" />
        <Stat n={s?.banners ?? 0} label="Banner" tone="slate" />
      </div>
      <Panel title="👣 Ziyarətçi hesabatı" desc="Hər sutka üzrə ziyarət göstəriciləri. Yükləmək üçün tarix aralığı seçilməlidir.">
        <div className="mb-4"><DateRange v={rg} set={setRg} /></div>
        <Table
          csvName="ziyaretci-hesabati"
          rows={data?.byDay}
          empty="Hələ ziyarət məlumatı yoxdur"
          cols={[
            { h: "Tarix", r: (r) => r.day },
            { h: "Gün", r: (r) => days[new Date(r.day).getDay()] },
            { h: "Ümumi ziyarət", r: (r) => r.total },
            { h: "Unikal ziyarətçi", r: (r) => r.unique },
            { h: "Yeni ziyarətçi", r: (r) => r.fresh },
            { h: "Təkrar ziyarətçi", r: (r) => r.returning },
          ]}
        />
      </Panel>
      <Panel title="Sürətli keçid">
        <div className="flex flex-wrap gap-2">
          {[["tests", "🎯 Testlər"], ["reports", "📈 Hesabatlar"], ["users", "👥 İstifadəçilər"], ["inbox", "✉️ Mesaj qutusu"], ["settings", "⚙️ Sazlamalar"]].map(([k, l]) => (
            <Btn key={k} kind="ghost" onClick={() => go(k)}>{l}</Btn>
          ))}
        </div>
      </Panel>
      <Panel title="🎯 Mövcud testlər" desc="Deaktiv edilən testlər ana səhifədə görünmür. Satışı dayandırılan testlər görünür, amma alış mümkün olmur.">
        <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat n={data?.sales.total ?? 0} label="Ümumi satış" />
          <Stat n={`${(data?.sales.revenue ?? 0).toFixed(2)} ₼`} label="Ümumi gəlir" tone="emerald" />
          <Stat n={data?.sales.free ?? 0} label="Pulsuz dostup" tone="amber" />
          <Stat n={data?.sales.completed ?? 0} label="Tamamlanmış" tone="pink" />
        </div>
        <Table
          rows={data?.tests}
          cols={[
            { h: "Test", r: (t) => <b>{t.name}</b> },
            { h: "Qiymət", r: (t) => `${t.price} ₼` },
            { h: "Promo", r: (t) => (t.promoPrice ? `${t.promoPrice} ₼` : "—") },
            { h: "Status", r: (t) => <StatusBadge s={t.status} /> },
          ]}
        />
      </Panel>
    </>
  );
}

export function Tests({ canEdit }: { canEdit: boolean }) {
  const { data, reload } = useLoad<{ rows: TestRow[] }>("tests.list");
  const [edit, setEdit] = useState<Partial<TestRow> | null>(null);
  const [err, setErr] = useState("");
  const save = async () => {
    const r = await api("tests.save", edit as Record<string, unknown>);
    if (r.error) return setErr(r.error);
    setEdit(null);
    setErr("");
    reload();
  };
  return (
    <>
      <Panel
        title="🎯 Testlər kataloqu"
        desc="Server hər sifarişdə qiyməti kataloqdan özü hesablayır. Qiyməti dəyişəndə dərhal tətbiq olunur."
        actions={canEdit && <Btn onClick={() => setEdit({ gradeGroup: "8-9", status: "active", price: "29", sortOrder: 0 })}>+ Yeni test</Btn>}
      >
        <Table
          rows={data?.rows}
          cols={[
            { h: "Ad", r: (t) => <b>{t.name}</b> },
            { h: "Sinif qrupu", r: (t) => t.gradeGroup },
            { h: "Qiymət", r: (t) => `${t.price} ₼` },
            { h: "Promo", r: (t) => (t.promoPrice ? `${t.promoPrice} ₼` : "—") },
            { h: "Status", r: (t) => <StatusBadge s={t.status} /> },
            { h: "", r: (t) => canEdit && <Btn small kind="ghost" onClick={() => setEdit(t)}>Redaktə</Btn> },
          ]}
        />
      </Panel>
      <Panel title="🎮 Oyun modulları" desc="Hər testə daxil olan 5 oyun modulu (sual-cavab əvəzinə mini oyunlar).">
        <ul className="grid gap-2 text-sm md:grid-cols-2">
          {[
            "1. Maraq Kartları — Holland RIASEC (32–36 kart, kartı sürüşdür)",
            "2. Beyin Arenası — Rəqəm Zənciri, Məntiq Qapıları, Söz Ustası, Yaddaş Şəbəkəsi, Addım-Addım",
            "3. Macəra Yolu — Big Five (15 hekayə səhnəsi)",
            "4. Dəyər Turniri — 8 dəyər, 12–16 seçim cütü",
            "5. Fənn Bazarı — sikkə bölgüsü + Fənn Blitz",
          ].map((x) => (
            <li key={x} className="rounded-xl bg-slate-50 p-3">{x}</li>
          ))}
        </ul>
      </Panel>
      {edit && (
        <Modal title={edit.id ? "Testi redaktə et" : "Yeni test"} onClose={() => setEdit(null)}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Ad"><input className={inp} value={edit.name ?? ""} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            <Field label="Sinif qrupu">
              <select className={inp} value={edit.gradeGroup} onChange={(e) => setEdit({ ...edit, gradeGroup: e.target.value })}>
                <option value="8-9">8–9</option>
                <option value="10-11">10–11</option>
              </select>
            </Field>
            <Field label="Standart qiymət (₼)"><input className={inp} value={edit.price ?? ""} onChange={(e) => setEdit({ ...edit, price: e.target.value })} /></Field>
            <Field label="Promo qiymət (₼)"><input className={inp} value={edit.promoPrice ?? ""} onChange={(e) => setEdit({ ...edit, promoPrice: e.target.value })} /></Field>
            <Field label="Status">
              <select className={inp} value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}>
                <option value="active">Aktiv</option>
                <option value="stopped">Satış dayandırılıb</option>
                <option value="disabled">Deaktiv (gizli)</option>
              </select>
            </Field>
            <Field label="Sıra"><input type="number" className={inp} value={edit.sortOrder ?? 0} onChange={(e) => setEdit({ ...edit, sortOrder: Number(e.target.value) })} /></Field>
          </div>
          <div className="mt-3"><Field label="Təsvir"><textarea className={inp} rows={3} value={edit.description ?? ""} onChange={(e) => setEdit({ ...edit, description: e.target.value })} /></Field></div>
          {err && <p className="mt-2 text-sm text-red-600">{err}</p>}
          <div className="mt-4 flex justify-end gap-2"><Btn kind="ghost" onClick={() => setEdit(null)}>Ləğv et</Btn><Btn onClick={save}>Yadda saxla</Btn></div>
        </Modal>
      )}
    </>
  );
}

type BannerRow = { id: number; title: string; text: string | null; link: string | null; active: boolean; createdAt: string };

export function Banners({ canEdit }: { canEdit: boolean }) {
  const { data, reload } = useLoad<{ rows: BannerRow[] }>("banners.list");
  const [edit, setEdit] = useState<Partial<BannerRow> | null>(null);
  return (
    <Panel title="🖼 Bannerlər" desc="Aktiv bannerlər saytın yuxarı hissəsində göstərilir." actions={canEdit && <Btn onClick={() => setEdit({ active: true })}>+ Yeni banner</Btn>}>
      <Table
        rows={data?.rows}
        cols={[
          { h: "Başlıq", r: (b) => <b>{b.title}</b> },
          { h: "Mətn", r: (b) => b.text },
          { h: "Link", r: (b) => b.link },
          { h: "Status", r: (b) => <StatusBadge s={b.active ? "active" : "disabled"} /> },
          { h: "Tarix", r: (b) => fmtDate(b.createdAt) },
          {
            h: "",
            r: (b) =>
              canEdit && (
                <div className="flex gap-1">
                  <Btn small kind="ghost" onClick={() => setEdit(b)}>Redaktə</Btn>
                  <Btn small kind="danger" onClick={async () => { if (confirm("Silinsin?")) { await api("banners.delete", { id: b.id }); reload(); } }}>Sil</Btn>
                </div>
              ),
          },
        ]}
      />
      {edit && (
        <Modal title="Banner" onClose={() => setEdit(null)}>
          <div className="space-y-3">
            <Field label="Başlıq"><input className={inp} value={edit.title ?? ""} onChange={(e) => setEdit({ ...edit, title: e.target.value })} /></Field>
            <Field label="Mətn"><input className={inp} value={edit.text ?? ""} onChange={(e) => setEdit({ ...edit, text: e.target.value })} /></Field>
            <Field label="Link"><input className={inp} value={edit.link ?? ""} onChange={(e) => setEdit({ ...edit, link: e.target.value })} /></Field>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!edit.active} onChange={(e) => setEdit({ ...edit, active: e.target.checked })} /> Aktiv</label>
            <div className="flex justify-end gap-2"><Btn kind="ghost" onClick={() => setEdit(null)}>Ləğv et</Btn><Btn onClick={async () => { await api("banners.save", edit as Record<string, unknown>); setEdit(null); reload(); }}>Yadda saxla</Btn></div>
          </div>
        </Modal>
      )}
    </Panel>
  );
}
