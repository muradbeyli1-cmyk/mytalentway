"use client";
import { useState } from "react";
import { SECTIONS } from "@/lib/sections";
import { LogoutButton } from "@/components/ClientBits";
import { Banners, Dashboard, Tests } from "./Panels1";
import { Deleted, Reports, UsersPanel } from "./Panels2";
import { Contact, Fields, Gateways, Inbox, Schools } from "./Panels3";
import { Logs, PagesPanel, SettingsPanel, StaffPanel } from "./Panels4";

export default function AdminApp({ name, role, perms }: { name: string; role: string; perms: Record<string, "view" | "edit"> }) {
  const allowed = SECTIONS.filter((s) => perms[s.id]);
  const [sec, setSec] = useState<string>(allowed[0]?.id ?? "");
  const [open, setOpen] = useState(false);
  const can = (id: string) => perms[id] === "edit";
  const cur = SECTIONS.find((s) => s.id === sec);
  return (
    <div className="flex min-h-screen bg-slate-100">
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-slate-900 text-slate-200 transition md:static md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="border-b border-slate-700 p-5">
          <div className="text-lg font-extrabold text-white">🎮 MyTalentWay</div>
          <div className="text-xs text-slate-400">Admin panel</div>
        </div>
        <nav className="p-3">
          {allowed.map((s) => (
            <button key={s.id} onClick={() => { setSec(s.id); setOpen(false); }} className={`mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition ${sec === s.id ? "bg-indigo-600 text-white" : "hover:bg-slate-800"}`}>
              <span>{s.icon}</span> {s.label}
            </button>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3">
          <div className="flex items-center gap-3">
            <button className="md:hidden" onClick={() => setOpen(!open)}>☰</button>
            <h1 className="text-lg font-extrabold">{cur?.icon} {cur?.label}</h1>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-slate-500 sm:inline">{name} · {role}</span>
            <a href="/" target="_blank" className="font-semibold text-indigo-600">Saytı aç ↗</a>
            <LogoutButton admin />
          </div>
        </header>
        <main className="p-5">
          {!cur && <p>Heç bir bölməyə icazəniz yoxdur.</p>}
          {sec === "dashboard" && <Dashboard go={setSec} />}
          {sec === "tests" && <Tests canEdit={can("tests")} />}
          {sec === "reports" && <Reports />}
          {sec === "banners" && <Banners canEdit={can("banners")} />}
          {sec === "users" && <UsersPanel canEdit={can("users")} />}
          {sec === "fields" && <Fields canEdit={can("fields")} />}
          {sec === "schools" && <Schools canEdit={can("schools")} />}
          {sec === "deleted" && <Deleted canEdit={can("deleted")} />}
          {sec === "contact" && <Contact canEdit={can("contact")} />}
          {sec === "inbox" && <Inbox canEdit={can("inbox")} />}
          {sec === "gateways" && <Gateways canEdit={can("gateways")} />}
          {sec === "settings" && <SettingsPanel canEdit={can("settings")} />}
          {sec === "pages" && <PagesPanel canEdit={can("pages")} />}
          {sec === "logs" && <Logs />}
          {sec === "staff" && <StaffPanel canEdit={can("staff")} />}
        </main>
      </div>
    </div>
  );
}
