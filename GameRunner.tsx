"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { GradeGroup, MODULES } from "@/lib/games-data";
import InterestGame from "./InterestGame";
import ThinkGames from "./ThinkGames";
import { PersonaGame, ValuesGame, SubjectsGame } from "./OtherGames";
import { GameIntro } from "./shared";

const INTRO: Record<string, string> = {
  interest: "Ekranda fəaliyyət kartları çıxacaq. Hər birinə münasibətini bildir: 👎 maraqlı deyil, 😐 fərqi yoxdur, 👍 maraqlıdır. Düzgün və ya səhv cavab yoxdur!",
  think: "5 mini oyun: rəqəm zənciri, məntiq qapıları, söz ustası, yaddaş şəbəkəsi və addım-addım. Bu modulda düzgün cavablar var.",
  persona: "Macəra yolunda 15 səhnə səni gözləyir. Hər səhnədə qəhrəman kimi öz seçimini et. Düzgün cavab yoxdur — özünsən!",
  values: "Dəyərlər turniri: iki dəyərdən sənin üçün daha vacib olanı seç. Qalib dəyər irəli keçir.",
  subjects: "20 sikkəni fənlər arasında payla, sonra fənn blitz-də biliyini yoxla.",
};

export default function GameRunner({
  attemptId,
  grade,
  testName,
  initialDone,
}: {
  attemptId: number;
  grade: GradeGroup;
  testName: string;
  initialDone: string[];
}) {
  const router = useRouter();
  const [done, setDone] = useState<string[]>(initialDone);
  const [active, setActive] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const save = async (module: string, data: unknown) => {
    setSaving(true);
    setErr("");
    try {
      const r = await fetch(`/api/attempts/${attemptId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ module, data }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Xəta");
      setDone((d) => [...d, module]);
      setActive(null);
      setPlaying(false);
      if (j.completed) router.push(`/cabinet/report/${attemptId}`);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const nextId = MODULES.find((m) => !done.includes(m.id))?.id;

  if (active) {
    const m = MODULES.find((x) => x.id === active)!;
    return (
      <div className="min-h-[70vh]">
        <div className="mb-5 text-center">
          <div className="text-xs font-bold uppercase tracking-widest text-slate-400">Modul {m.n} / 5</div>
          <h2 className="text-2xl font-extrabold">{m.e} {m.name}</h2>
        </div>
        {saving && <p className="mb-3 text-center text-sm font-semibold text-indigo-600">Yadda saxlanılır…</p>}
        {err && (
          <p className="mb-3 text-center text-sm font-semibold text-red-600">
            {err} <button className="underline" onClick={() => setActive(null)}>Geri</button>
          </p>
        )}
        {!playing ? (
          <GameIntro emoji={m.e} title={m.name} text={INTRO[m.id]} onStart={() => setPlaying(true)} />
        ) : active === "interest" ? (
          <InterestGame grade={grade} onDone={(r) => save("interest", r)} />
        ) : active === "think" ? (
          <ThinkGames grade={grade} onDone={(r) => save("think", r)} />
        ) : active === "persona" ? (
          <PersonaGame onDone={(r) => save("persona", r)} />
        ) : active === "values" ? (
          <ValuesGame grade={grade} onDone={(r) => save("values", r)} />
        ) : (
          <SubjectsGame grade={grade} onDone={(r) => save("subjects", r)} />
        )}
        {!playing && (
          <p className="mt-4 text-center">
            <button onClick={() => setActive(null)} className="text-sm text-slate-500 underline">← Xəritəyə qayıt</button>
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6 text-center">
        <h1 className="text-3xl font-extrabold">🎮 {testName}</h1>
        <p className="mt-1 text-slate-600">Oyun xəritəsi: {done.length}/5 modul tamamlanıb. Vaxt limiti yoxdur, istənilən vaxt davam edə bilərsən.</p>
      </div>
      <div className="grid gap-4">
        {MODULES.map((m) => {
          const isDone = done.includes(m.id);
          const locked = !isDone && m.id !== nextId;
          return (
            <button
              key={m.id}
              disabled={isDone || locked}
              onClick={() => setActive(m.id)}
              className={`flex items-center gap-4 rounded-3xl p-5 text-left text-white shadow-lg transition ${isDone ? "bg-emerald-500" : locked ? "bg-slate-300" : `bg-gradient-to-r ${m.color} hover:scale-[1.02]`}`}
            >
              <span className="text-5xl">{isDone ? "✅" : locked ? "🔒" : m.e}</span>
              <span className="flex-1">
                <span className="block text-xs font-bold uppercase tracking-widest opacity-80">Modul {m.n} · {m.sub}</span>
                <span className="block text-xl font-extrabold">{m.name}</span>
                <span className="block text-sm opacity-90">{m.method}</span>
              </span>
              {!isDone && !locked && <span className="rounded-full bg-white/25 px-4 py-2 text-sm font-bold">Oyna ▶</span>}
            </button>
          );
        })}
      </div>
      <p className="mt-6 text-center text-xs text-slate-500">Hər tapşırıq bir dəfə oynanılır, geriyə qayıtmaq olmur — bu, daha dürüst nəticə üçündür.</p>
    </div>
  );
}
