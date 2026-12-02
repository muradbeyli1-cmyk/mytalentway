import SiteShell from "@/components/SiteShell";
import { ContactForm } from "@/components/Forms";
import { getSettings } from "@/lib/server";

export const dynamic = "force-dynamic";

export default async function Contact() {
  const s = await getSettings();
  return (
    <SiteShell>
      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-14 md:grid-cols-5">
        <div className="md:col-span-2">
          <h1 className="text-4xl font-extrabold">Əlaqə</h1>
          <p className="mt-2 text-slate-600">Suallarınız üçün yazın — müraciətlərə 24 saat içində cavab veririk.</p>
          <div className="mt-6 space-y-3">
            {[["📞", s.contactPhone], ["✉️", s.contactEmail], ["📍", s.contactAddress], ["🕘", s.contactHours]].map(([e, t]) => (
              <div key={t} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow">
                <span className="text-2xl">{e}</span>
                <span className="font-semibold">{t}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-3xl bg-white p-8 shadow-xl md:col-span-3">
          <ContactForm />
        </div>
      </div>
    </SiteShell>
  );
}
