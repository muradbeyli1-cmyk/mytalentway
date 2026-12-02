"use client";
import { ReactNode, useEffect, useRef, useState } from "react";

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function ProgressBar({ value, max, color = "bg-indigo-500" }: { value: number; max: number; color?: string }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
      <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${Math.min(100, (value / max) * 100)}%` }} />
    </div>
  );
}

export function GameIntro({ emoji, title, text, onStart, btn = "Oyuna başla" }: { emoji: string; title: string; text: string; onStart: () => void; btn?: string }) {
  return (
    <div className="mx-auto max-w-md rounded-3xl bg-white p-8 text-center shadow-xl">
      <div className="mb-3 text-6xl">{emoji}</div>
      <h3 className="text-2xl font-extrabold text-slate-900">{title}</h3>
      <p className="mt-2 text-slate-600">{text}</p>
      <button onClick={onStart} className="mt-6 rounded-full bg-indigo-600 px-8 py-3 font-bold text-white shadow-lg transition hover:scale-105 hover:bg-indigo-700">
        {btn} ▶
      </button>
    </div>
  );
}

export type QuizItem = { q: ReactNode; o: string[]; a: number; tag?: string };

export function QuizRound({
  items,
  seconds,
  title,
  emoji,
  onDone,
}: {
  items: QuizItem[];
  seconds: number;
  title: string;
  emoji: string;
  onDone: (r: { correct: number; total: number; ms: number; byTag: Record<string, number> }) => void;
}) {
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(seconds);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const correctRef = useRef(0);
  const tagRef = useRef<Record<string, number>>({});
  const startRef = useRef(Date.now());
  const totalMs = useRef(0);
  const doneRef = useRef(false);

  useEffect(() => {
    if (picked !== null) return;
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, [i, picked]);

  const advance = (choice: number) => {
    if (doneRef.current) return;
    const it = items[i];
    const ok = choice === it.a;
    totalMs.current += Date.now() - startRef.current;
    if (ok) {
      correctRef.current += 1;
      if (it.tag) tagRef.current[it.tag] = (tagRef.current[it.tag] ?? 0) + 1;
      setScore((s) => s + 10 + Math.max(0, left));
      setStreak((s) => s + 1);
    } else setStreak(0);
    setPicked(choice);
    setTimeout(() => {
      if (i + 1 >= items.length) {
        doneRef.current = true;
        onDone({ correct: correctRef.current, total: items.length, ms: totalMs.current, byTag: tagRef.current });
      } else {
        setI(i + 1);
        setPicked(null);
        setLeft(seconds);
        startRef.current = Date.now();
      }
    }, 650);
  };

  useEffect(() => {
    if (left <= 0 && picked === null) advance(-1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  const it = items[i];
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-3 flex items-center justify-between text-sm font-semibold text-slate-600">
        <span>
          {emoji} {title} · {i + 1}/{items.length}
        </span>
        <span>
          ⭐ {score} {streak > 1 && <span className="text-orange-500">🔥 x{streak}</span>}
        </span>
      </div>
      <ProgressBar value={left} max={seconds} color={left <= 4 ? "bg-red-500" : "bg-emerald-500"} />
      <div className="mt-4 rounded-3xl bg-white p-6 text-center shadow-xl">
        <div className="mb-1 text-xs font-bold uppercase tracking-widest text-slate-400">⏱ {Math.max(left, 0)} san</div>
        <div className="min-h-[90px] py-4 text-xl font-bold text-slate-900">{it.q}</div>
        <div className="grid gap-3 sm:grid-cols-2">
          {it.o.map((o, k) => {
            let cls = "border-slate-200 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50";
            if (picked !== null) {
              if (k === it.a) cls = "border-emerald-500 bg-emerald-100 text-emerald-800";
              else if (k === picked) cls = "border-red-400 bg-red-100 text-red-700";
              else cls = "border-slate-200 bg-slate-50 opacity-50";
            }
            return (
              <button key={k} disabled={picked !== null} onClick={() => advance(k)} className={`rounded-2xl border-2 px-4 py-3 text-lg font-semibold transition ${cls}`}>
                {o}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
