import { CARDS, SCENES, REPEAT_IDS, valuePairs } from "@/lib/games-data";
import { computeReport, Raw } from "@/lib/scoring";

export function sampleReport() {
  const pref: Record<string, number> = { R: 1, I: 2, A: 1, S: 0, E: 1, C: 2 };
  const answers: Record<string, number> = {};
  CARDS.forEach((c, i) => {
    const base = pref[c.type];
    answers[c.id] = i % 5 === 0 ? Math.min(2, base + 1) : base;
  });
  const repeats: Record<string, number> = {};
  REPEAT_IDS.forEach((id) => (repeats[id] = answers[id]));
  const persona: Record<string, number> = {};
  SCENES.forEach((s, i) => (persona[s.id] = (i + s.trait.charCodeAt(0)) % 3));
  const picks = valuePairs("8-9").map((p) => (p[0] === 6 || p[0] === 1 ? p[0] : p[1] === 6 || p[1] === 1 ? p[1] : p[0]));
  const raw: Raw = {
    interest: { answers, repeats, times: CARDS.map(() => 1200) },
    think: {
      analytic: { correct: 4, total: 5 },
      logic: { correct: 5, total: 5 },
      verbal: { correct: 3, total: 5 },
      spatial: { max: 5 },
      practical: { errors: 1, total: 3 },
    },
    persona: { answers: persona, picks: SCENES.map((_, i) => i % 3) },
    values: { picks },
    subjects: {
      coins: { math: 5, lang: 1, eng: 2, phys: 3, chem: 1, bio: 1, hist: 1, inf: 6 },
      blitz: { math: 2, lang: 1, eng: 2, phys: 1, chem: 1, bio: 1, hist: 1, inf: 2 },
    },
  };
  return computeReport(raw, "8-9");
}
