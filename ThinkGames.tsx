"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { GradeGroup, LOGIC, SERIES, STEPS, THINK, WORDS } from "@/lib/games-data";
import { GameIntro, QuizItem, QuizRound, shuffle } from "./shared";

type R = Record<string, { correct?: number; total?: number; max?: number; errors?: number; ms?: number }>;

const INTROS: Record<string, string> = {
  analytic: "Rəqəm sırasındakı qanunauyğunluğu tap və növbəti rəqəmi seç. Hər tapşırığa məhdud vaxtın var!",
  logic: "Məntiq qapılarını aç: düzgün nəticəni seç. Tələsmə, amma vaxta da bax!",
  verbal: "Qarışıq hərflərdən sözü yığ. İpucu sənə kömək edəcək.",
  spatial: "Şəbəkədə hansı xanaların yandığını yadda saxla və eyni ardıcıllıqla bas.",
  practical: "Gündəlik işlərin addımlarını düzgün ardıcıllıqla sırala.",
};

function WordGame({ grade, onDone }: { grade: GradeGroup; onDone: (r: { correct: number; total: number }) => void }) {
  const words = useMemo(() => (grade === "8-9" ? WORDS.slice(0, 5) : WORDS.slice(2)), [grade]);
  const [i, setI] = useState(0);
  const [letters, setLetters] = useState<{ ch: string; used: boolean; id: number }[]>([]);
  const [typed, setTyped] = useState<number[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [shake, setShake] = useState(false);
  const [ok, setOk] = useState(false);
  const correct = useRef(0);

  useEffect(() => {
    const w = words[i].w;
    let s = shuffle(w.split(""));
    if (s.join("") === w) s = shuffle(s);
    setLetters(s.map((ch, id) => ({ ch, used: false, id })));
    setTyped([]);
    setAttempts(0);
    setOk(false);
  }, [i, words]);

  const next = (good: boolean) => {
    if (good) correct.current += 1;
    setTimeout(() => {
      if (i + 1 >= words.length) onDone({ correct: correct.current, total: words.length });
      else setI(i + 1);
    }, 700);
  };

  const press = (id: number) => {
    if (ok) return;
    const nt = [...typed, id];
    setTyped(nt);
    if (nt.length === words[i].w.length) {
      const word = nt.map((x) => letters.find((l) => l.id === x)!.ch).join("");
      if (word === words[i].w) {
        setOk(true);
        next(attempts < 2);
      } else {
        const a = attempts + 1;
        setAttempts(a);
        setShake(true);
        setTimeout(() => {
          setShake(false);
          setTyped([]);
        }, 450);
        if (a >= 2) {
          setOk(true);
          next(false);
        }
      }
    }
  };

  return (
    <div className="mx-auto max-w-xl rounded-3xl bg-white p-6 text-center shadow-xl">
      <div className="mb-2 text-sm font-semibold text-slate-500">🔤 Söz {i + 1}/{words.length}</div>
      <p className="text-slate-600">💡 {words[i].hint}</p>
      <div className={`my-6 flex min-h-[64px] flex-wrap justify-center gap-2 ${shake ? "animate-pulse" : ""}`}>
        {words[i].w.split("").map((_, k) => {
          const id = typed[k];
          const ch = id !== undefined ? letters.find((l) => l.id === id)!.ch : "";
          return (
            <div key={k} className={`flex h-14 w-12 items-center justify-center rounded-xl border-2 text-2xl font-extrabold ${ok ? "border-emerald-500 bg-emerald-100 text-emerald-700" : shake ? "border-red-400 bg-red-50" : "border-slate-300 bg-slate-50"}`}>
              {ch}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {letters.map((l) => (
          <button key={l.id} disabled={typed.includes(l.id) || ok} onClick={() => press(l.id)} className="h-14 w-12 rounded-xl bg-indigo-600 text-2xl font-extrabold text-white shadow transition hover:scale-105 disabled:opacity-25">
            {l.ch}
          </button>
        ))}
      </div>
      <button onClick={() => setTyped((t) => t.slice(0, -1))} className="mt-4 text-sm font-semibold text-slate-500 underline">⌫ Son hərfi sil</button>
      <div className="mt-2 text-xs text-slate-400">Cəhd: {attempts}/2</div>
    </div>
  );
}

function SpatialGame({ grade, onDone }: { grade: GradeGroup; onDone: (r: { max: number }) => void }) {
  const flash = grade === "8-9" ? 650 : 480;
  const [seq, setSeq] = useState<number[]>([]);
  const [phase, setPhase] = useState<"watch" | "play" | "wrong">("watch");
  const [active, setActive] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [len, setLen] = useState(2);
  const maxRef = useRef(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const s: number[] = [];
    for (let k = 0; k < len; k++) {
      let n = Math.floor(Math.random() * 9);
      if (k > 0 && n === s[k - 1]) n = (n + 1) % 9;
      s.push(n);
    }
    setSeq(s);
    setPhase("watch");
    setStep(0);
    timers.current.forEach(clearTimeout);
    timers.current = [];
    s.forEach((cell, k) => {
      timers.current.push(setTimeout(() => setActive(cell), 800 + k * (flash + 250)));
      timers.current.push(setTimeout(() => setActive(null), 800 + k * (flash + 250) + flash));
    });
    timers.current.push(setTimeout(() => setPhase("play"), 800 + s.length * (flash + 250)));
    return () => timers.current.forEach(clearTimeout);
  }, [len, flash]);

  const tap = (c: number) => {
    if (phase !== "play") return;
    setActive(c);
    setTimeout(() => setActive(null), 150);
    if (c !== seq[step]) {
      setPhase("wrong");
      setTimeout(() => onDone({ max: maxRef.current }), 1100);
      return;
    }
    if (step + 1 === seq.length) {
      maxRef.current = seq.length;
      if (seq.length >= 8) {
        setTimeout(() => onDone({ max: 8 }), 500);
      } else setTimeout(() => setLen(seq.length + 1), 600);
    } else setStep(step + 1);
  };

  return (
    <div className="mx-auto max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
      <div className="mb-1 text-sm font-semibold text-slate-500">🧭 Səviyyə {len - 1} · Ardıcıllıq uzunluğu {len}</div>
      <p className="mb-4 font-bold text-slate-800">{phase === "watch" ? "👀 Diqqətlə bax..." : phase === "play" ? "👆 İndi sən təkrarla!" : "❌ Səhv! Oyun bitdi"}</p>
      <div className="mx-auto grid w-64 grid-cols-3 gap-3">
        {Array.from({ length: 9 }).map((_, c) => (
          <button key={c} onClick={() => tap(c)} className={`h-20 rounded-2xl transition ${active === c ? "scale-95 bg-amber-400 shadow-[0_0_25px_rgba(251,191,36,.9)]" : "bg-slate-200 hover:bg-slate-300"}`} />
        ))}
      </div>
    </div>
  );
}

function StepsGame({ grade, onDone }: { grade: GradeGroup; onDone: (r: { total: number; errors: number }) => void }) {
  const scen = useMemo(() => STEPS.slice(0, grade === "8-9" ? 3 : 4), [grade]);
  const [i, setI] = useState(0);
  const [order, setOrder] = useState<string[]>([]);
  const [done, setDone] = useState<string[]>([]);
  const [bad, setBad] = useState<string | null>(null);
  const errors = useRef(0);

  useEffect(() => {
    setOrder(shuffle(scen[i].steps));
    setDone([]);
  }, [i, scen]);

  const tap = (s: string) => {
    if (done.includes(s)) return;
    const expected = scen[i].steps[done.length];
    if (s === expected) {
      const nd = [...done, s];
      setDone(nd);
      if (nd.length === scen[i].steps.length) {
        setTimeout(() => {
          if (i + 1 >= scen.length) onDone({ total: scen.length, errors: errors.current });
          else setI(i + 1);
        }, 600);
      }
    } else {
      errors.current += 1;
      setBad(s);
      setTimeout(() => setBad(null), 400);
    }
  };

  return (
    <div className="mx-auto max-w-lg rounded-3xl bg-white p-6 text-center shadow-xl">
      <div className="mb-1 text-sm font-semibold text-slate-500">🛠️ Tapşırıq {i + 1}/{scen.length}</div>
      <h4 className="text-xl font-extrabold text-slate-900">{scen[i].title}</h4>
      <p className="mb-4 text-sm text-slate-500">Addımları düzgün ardıcıllıqla bas: {done.length}/{scen[i].steps.length}</p>
      <div className="grid gap-2">
        {order.map((s) => {
          const idx = done.indexOf(s);
          return (
            <button key={s} onClick={() => tap(s)} className={`rounded-2xl border-2 px-4 py-3 text-left font-semibold transition ${idx >= 0 ? "border-emerald-500 bg-emerald-100 text-emerald-800" : bad === s ? "border-red-400 bg-red-100" : "border-slate-200 bg-slate-50 hover:border-indigo-400"}`}>
              {idx >= 0 ? `✅ ${idx + 1}. ` : ""}
              {s}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function ThinkGames({ grade, onDone }: { grade: GradeGroup; onDone: (r: R) => void }) {
  const [gi, setGi] = useState(0);
  const [started, setStarted] = useState(false);
  const acc = useRef<R>({});

  const finish = (key: string, r: R[string]) => {
    acc.current[key] = r;
    if (gi + 1 >= THINK.length) onDone(acc.current);
    else {
      setGi(gi + 1);
      setStarted(false);
    }
  };

  const t = THINK[gi];
  const sec = grade === "8-9" ? 22 : 16;
  const header = (
    <div className="mb-5 flex justify-center gap-2">
      {THINK.map((x, k) => (
        <div key={x.k} className={`flex h-10 w-10 items-center justify-center rounded-full text-lg ${k < gi ? "bg-emerald-500 text-white" : k === gi ? "bg-indigo-600 text-white ring-4 ring-indigo-200" : "bg-slate-200"}`}>
          {k < gi ? "✓" : x.e}
        </div>
      ))}
    </div>
  );

  if (!started)
    return (
      <>
        {header}
        <GameIntro emoji={t.e} title={`${gi + 1}/5 · ${t.game}`} text={`${t.name} düşüncə. ${INTROS[t.k]}`} onStart={() => setStarted(true)} />
      </>
    );

  let body;
  if (t.k === "analytic") {
    const items: QuizItem[] = SERIES.slice(0, grade === "8-9" ? 5 : 7).map((s) => ({
      q: (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {s.q.map((n, k) => (
            <span key={k} className="rounded-xl bg-sky-100 px-3 py-2 text-2xl text-sky-800">{n}</span>
          ))}
          <span className="rounded-xl bg-amber-100 px-3 py-2 text-2xl text-amber-700">?</span>
        </div>
      ),
      o: s.o.map(String),
      a: s.o.indexOf(s.a),
    }));
    body = <QuizRound key="a" items={items} seconds={sec} title={t.game} emoji={t.e} onDone={(r) => finish(t.k, { correct: r.correct, total: r.total, ms: r.ms })} />;
  } else if (t.k === "logic") {
    const items: QuizItem[] = LOGIC.slice(0, grade === "8-9" ? 5 : 7).map((l) => ({ q: l.q, o: l.o, a: l.a }));
    body = <QuizRound key="l" items={items} seconds={sec + 8} title={t.game} emoji={t.e} onDone={(r) => finish(t.k, { correct: r.correct, total: r.total, ms: r.ms })} />;
  } else if (t.k === "verbal") body = <WordGame key="v" grade={grade} onDone={(r) => finish(t.k, r)} />;
  else if (t.k === "spatial") body = <SpatialGame key="s" grade={grade} onDone={(r) => finish(t.k, r)} />;
  else body = <StepsGame key="p" grade={grade} onDone={(r) => finish(t.k, r)} />;

  return (
    <>
      {header}
      {body}
    </>
  );
}
