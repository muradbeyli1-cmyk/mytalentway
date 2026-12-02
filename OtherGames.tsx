"use client";
import { useMemo, useRef, useState } from "react";
import { BLITZ, GradeGroup, SCENES, SUBJECTS, VALUES, valuePairs } from "@/lib/games-data";
import { GameIntro, ProgressBar, QuizItem, QuizRound, shuffle } from "./shared";

export function PersonaGame({ onDone }: { onDone: (r: { answers: Record<string, number>; picks: number[] }) => void }) {
  const [i, setI] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const res = useRef<{ answers: Record<string, number>; picks: number[] }>({ answers: {}, picks: [] });
  const sc = SCENES[i];

  const pick = (k: number) => {
    if (sel !== null) return;
    setSel(k);
    res.current.answers[sc.id] = sc.o[k][1];
    res.current.picks.push(k);
    setTimeout(() => {
      if (i + 1 >= SCENES.length) onDone(res.current);
      else {
        setI(i + 1);
        setSel(null);
      }
    }, 450);
  };

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-4 flex items-center justify-between gap-1 overflow-hidden">
        {SCENES.map((_, k) => (
          <div key={k} className="flex flex-1 items-center">
            <div className={`h-3.5 w-3.5 shrink-0 rounded-full ${k < i ? "bg-emerald-500" : k === i ? "scale-125 bg-teal-500 ring-4 ring-teal-200" : "bg-slate-300"}`} />
            {k < SCENES.length - 1 && <div className={`h-1 flex-1 ${k < i ? "bg-emerald-400" : "bg-slate-200"}`} />}
          </div>
        ))}
      </div>
      <div className="rounded-3xl bg-gradient-to-br from-teal-600 to-emerald-700 p-6 text-white shadow-xl">
        <div className="text-xs font-bold uppercase tracking-widest text-emerald-200">Səhnə {i + 1} / {SCENES.length}</div>
        <div className="mt-3 text-6xl">{sc.e}</div>
        <p className="mt-3 text-xl font-bold">{sc.story}</p>
        <p className="mt-1 text-sm text-emerald-100">Qəhrəman kimi sən nə edərdin?</p>
      </div>
      <div className="mt-4 grid gap-3">
        {sc.o.map((o, k) => (
          <button key={k} onClick={() => pick(k)} className={`rounded-2xl border-2 bg-white px-5 py-4 text-left font-semibold shadow transition hover:-translate-y-0.5 ${sel === k ? "border-teal-500 bg-teal-50" : "border-transparent hover:border-teal-300"}`}>
            {o[0]}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ValuesGame({ grade, onDone }: { grade: GradeGroup; onDone: (r: { picks: number[] }) => void }) {
  const pairs = useMemo(() => valuePairs(grade).map((p) => (Math.random() > 0.5 ? p : ([p[1], p[0]] as [number, number]))), [grade]);
  const [i, setI] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const picks = useRef<number[]>([]);

  const pick = (v: number) => {
    if (chosen !== null) return;
    setChosen(v);
    picks.current.push(v);
    setTimeout(() => {
      if (i + 1 >= pairs.length) onDone({ picks: picks.current });
      else {
        setI(i + 1);
        setChosen(null);
      }
    }, 450);
  };
  // picks index must align with valuePairs order (unswapped) -> pair identity is the same set, so fine
  const [a, b] = pairs[i];
  return (
    <div className="mx-auto max-w-2xl text-center">
      <div className="mb-3 text-sm font-semibold text-slate-600">🏆 Döyüş {i + 1}/{pairs.length}</div>
      <ProgressBar value={i} max={pairs.length} color="bg-gradient-to-r from-amber-500 to-red-500" />
      <p className="my-5 text-lg font-bold text-slate-800">Hansı sənin üçün daha vacibdir?</p>
      <div className="grid grid-cols-2 gap-4">
        {[a, b].map((v, idx) => (
          <button key={v} onClick={() => pick(v)} className={`rounded-3xl border-4 bg-white p-6 shadow-xl transition hover:-translate-y-1 ${chosen === v ? "scale-105 border-amber-500 bg-amber-50" : chosen !== null ? "opacity-40" : "border-transparent hover:border-amber-300"}`}>
            <div className="text-6xl">{VALUES[v].e}</div>
            <div className="mt-3 text-xl font-extrabold">{VALUES[v].name}</div>
            <div className="mt-1 text-sm text-slate-500">{VALUES[v].desc}</div>
            <div className="mt-3 text-xs font-bold text-slate-300">{idx === 0 ? "VS" : ""}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

export function SubjectsGame({ grade, onDone }: { grade: GradeGroup; onDone: (r: { coins: Record<string, number>; blitz: Record<string, number> }) => void }) {
  const [phase, setPhase] = useState<"coins" | "intro" | "blitz">("coins");
  const [coins, setCoins] = useState<Record<string, number>>(Object.fromEntries(SUBJECTS.map((s) => [s.k, 0])));
  const total = Object.values(coins).reduce((a, b) => a + b, 0);
  const left = 20 - total;
  const items: QuizItem[] = useMemo(
    () => shuffle(BLITZ).map((b) => ({ q: b.q, o: b.o, a: b.a, tag: b.s })),
    []
  );

  if (phase === "coins")
    return (
      <div className="mx-auto max-w-xl rounded-3xl bg-white p-6 shadow-xl">
        <h3 className="text-center text-xl font-extrabold">🎒 Fənn Bazarı — 20 sikkəni payla</h3>
        <p className="mb-4 text-center text-sm text-slate-500">Ən çox maraqlandığın fənlərə daha çox sikkə ver. Hamısını xərcləməlisən.</p>
        <div className="mb-4 rounded-2xl bg-amber-100 p-3 text-center text-lg font-extrabold text-amber-800">🪙 Qalan: {left}</div>
        <div className="grid gap-2">
          {SUBJECTS.map((s) => (
            <div key={s.k} className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
              <span className="text-2xl">{s.e}</span>
              <span className="flex-1 font-semibold">{s.name}</span>
              <div className="flex gap-0.5 text-sm">{Array.from({ length: Math.min(coins[s.k], 10) }).map((_, k) => <span key={k}>🪙</span>)}</div>
              <button onClick={() => setCoins({ ...coins, [s.k]: Math.max(0, coins[s.k] - 1) })} className="h-9 w-9 rounded-full bg-slate-200 text-lg font-bold">−</button>
              <span className="w-6 text-center font-extrabold">{coins[s.k]}</span>
              <button disabled={left <= 0} onClick={() => setCoins({ ...coins, [s.k]: coins[s.k] + 1 })} className="h-9 w-9 rounded-full bg-indigo-600 text-lg font-bold text-white disabled:opacity-30">+</button>
            </div>
          ))}
        </div>
        <button disabled={left !== 0} onClick={() => setPhase("intro")} className="mt-5 w-full rounded-full bg-indigo-600 py-3 font-bold text-white disabled:opacity-40">Davam et ▶</button>
      </div>
    );

  if (phase === "intro")
    return <GameIntro emoji="⚡" title="Fənn Blitz" text="16 sürətli tapşırıq: hər fəndən 2 sual. Doğru cavabı tez seç!" onStart={() => setPhase("blitz")} />;

  return (
    <QuizRound
      items={items}
      seconds={grade === "8-9" ? 14 : 10}
      title="Fənn Blitz"
      emoji="⚡"
      onDone={(r) => onDone({ coins, blitz: r.byTag })}
    />
  );
}
