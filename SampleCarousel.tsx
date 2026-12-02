"use client";
import { ReactNode, useState } from "react";

export default function SampleCarousel({ pages }: { pages: ReactNode[] }) {
  const [i, setI] = useState(0);
  const [big, setBig] = useState(false);
  return (
    <div>
      <div className="mb-4 flex items-center justify-center gap-4">
        <button onClick={() => setI((i + pages.length - 1) % pages.length)} className="h-10 w-10 rounded-full bg-white text-xl shadow hover:bg-indigo-50">‹</button>
        <span className="font-bold text-slate-600">{i + 1} / {pages.length}</span>
        <button onClick={() => setI((i + 1) % pages.length)} className="h-10 w-10 rounded-full bg-white text-xl shadow hover:bg-indigo-50">›</button>
      </div>
      <div className="mx-auto max-w-3xl cursor-zoom-in" onClick={() => setBig(true)}>
        <div className="max-h-[560px] overflow-hidden rounded-3xl ring-1 ring-slate-200 [mask-image:linear-gradient(to_bottom,black_80%,transparent)]">{pages[i]}</div>
      </div>
      <div className="mt-4 flex justify-center gap-2">
        {pages.map((_, k) => (
          <button key={k} onClick={() => setI(k)} className={`h-2.5 rounded-full transition-all ${k === i ? "w-8 bg-indigo-600" : "w-2.5 bg-slate-300"}`} />
        ))}
      </div>
      {big && (
        <div className="fixed inset-0 z-50 overflow-auto bg-black/70 p-4" onClick={() => setBig(false)}>
          <div className="mx-auto max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setBig(false)} className="mb-2 ml-auto block rounded-full bg-white px-4 py-1 font-bold">✕ Bağla</button>
            {pages[i]}
          </div>
        </div>
      )}
    </div>
  );
}
