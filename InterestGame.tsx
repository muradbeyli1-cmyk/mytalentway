"use client";
import { useEffect, useRef, useState } from "react";
import { CARDS, REPEAT_IDS, cardsFor, GradeGroup } from "@/lib/games-data";
import { ProgressBar, shuffle } from "./shared";

type Result = { answers: Record<string, number>; times: number[]; repeats: Record<string, number> };

export default function InterestGame({ grade, onDone }: { grade: GradeGroup; onDone: (r: Result) => void }) {
  const [deck] = useState(() => {
    const base = shuffle(cardsFor(grade));
    const reps = shuffle(REPEAT_IDS.map((id) => CARDS.find((c) => c.id === id)!));
    return [...base.map((c) => ({ ...c, rep: false })), ...reps.map((c) => ({ ...c, rep: true }))];
  });
  const [i, setI] = useState(0);
  const [fly, setFly] = useState<"" | "left" | "right" | "up">("");
  const [streak, setStreak] = useState(0);
  const [xp, setXp] = useState(0);
  const res = useRef<Result>({ answers: {}, times: [], repeats: {} });
  const t0 = useRef(Date.now());
  const busy = useRef(false);

  const answer = (v: 0 | 1 | 2) => {
    if (busy.current) return;
    busy.current = true;
    const c = deck[i];
    res.current.times.push(Date.now() - t0.current);
    if (c.rep) res.current.repeats[c.id] = v;
    else res.current.answers[c.id] = v;
    setFly(v === 2 ? "right" : v === 0 ? "left" : "up");
    setStreak((s) => (v === 2 ? s + 1 : 0));
    setXp((x) => x + 5);
    setTimeout(() => {
      if (i + 1 >= deck.length) onDone(res.current);
      else {
        setI(i + 1);
        setFly("");
        t0.current = Date.now();
        busy.current = false;
      }
    }, 280);
  };

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") answer(2);
      if (e.key === "ArrowLeft") answer(0);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") answer(1);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });

  const c = deck[i];
  const anim = fly === "left" ? "-translate-x-80 -rotate-12 opacity-0" : fly === "right" ? "translate-x-80 rotate-12 opacity-0" : fly === "up" ? "-translate-y-64 opacity-0" : "";
  return (
    <div className="mx-auto max-w-md">
      <div className="mb-3 flex items-center justify-between text-sm font-semibold text-slate-600">
        <span>🃏 Kart {i + 1}/{deck.length}</span>
        <span>✨ {xp} XP {streak > 2 && <span className="text-pink-500">💖 x{streak}</span>}</span>
      </div>
      <ProgressBar value={i} max={deck.length} color="bg-gradient-to-r from-orange-500 to-pink-500" />
      <div className="relative mt-6 h-72">
        <div className="absolute inset-x-6 top-3 h-64 rounded-3xl bg-white/60 shadow" />
        <div className={`absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-white p-6 text-center shadow-2xl transition-all duration-300 ${anim}`}>
          <div className="text-7xl">{c.e}</div>
          <p className="mt-5 text-xl font-extrabold text-slate-900">{c.t}</p>
          <p className="mt-2 text-sm text-slate-500">Bunu etmək sənə nə qədər maraqlıdır?</p>
        </div>
      </div>
      <div className="mt-6 flex items-center justify-center gap-5">
        <button onClick={() => answer(0)} className="h-16 w-16 rounded-full bg-red-100 text-3xl shadow transition hover:scale-110 hover:bg-red-200" title="Maraqlı deyil">👎</button>
        <button onClick={() => answer(1)} className="h-14 w-14 rounded-full bg-amber-100 text-2xl shadow transition hover:scale-110 hover:bg-amber-200" title="Fərqi yoxdur">😐</button>
        <button onClick={() => answer(2)} className="h-16 w-16 rounded-full bg-emerald-100 text-3xl shadow transition hover:scale-110 hover:bg-emerald-200" title="Maraqlıdır">👍</button>
      </div>
      <p className="mt-3 text-center text-xs text-slate-400">Klaviatura: ← maraqlı deyil · ↓ fərqi yoxdur · → maraqlıdır</p>
    </div>
  );
}
