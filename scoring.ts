import { BLITZ, CARDS, GradeGroup, REPEAT_IDS, RIASEC, SCENES, SUBJECTS, THINK, TRAITS, VALUES, cardsFor, valuePairs } from "@/lib/games-data";

export type Raw = {
  interest?: { answers: Record<string, number>; times: number[]; repeats: Record<string, number> };
  think?: Record<string, { correct?: number; total?: number; max?: number; errors?: number; ms?: number }>;
  persona?: { answers: Record<string, number>; picks: number[] };
  values?: { picks: number[] };
  subjects?: { coins: Record<string, number>; blitz: Record<string, number> };
};

export const FIELDS: Record<string, { title: string; text: string; subjects: string; paths: string[] }> = {
  tech: { title: "Texnologiya və İT", text: "Proqram, məlumat və rəqəmsal həllər sahəsi.", subjects: "Riyaziyyat, İnformatika, Fizika, İngilis dili", paths: ["Kompüter elmləri", "İnformasiya texnologiyaları", "Data elmi / Süni intellekt"] },
  eng: { title: "Mühəndislik və Memarlıq", text: "Qurmaq, layihələndirmək və texniki həllər sahəsi.", subjects: "Riyaziyyat, Fizika, Rəsm/Həndəsə", paths: ["Mexanika və elektrik mühəndisliyi", "Memarlıq və tikinti", "Neft-qaz mühəndisliyi"] },
  med: { title: "Tibb və Həyat elmləri", text: "İnsan sağlamlığı və bioloji sistemlər sahəsi.", subjects: "Biologiya, Kimya, Fizika", paths: ["Ümumi tibb", "Stomatologiya / Əczaçılıq", "Reabilitasiya və tibb bacısı"] },
  nat: { title: "Təbiət elmləri", text: "Elmi tədqiqat və laboratoriya sahəsi.", subjects: "Biologiya, Kimya, Riyaziyyat", paths: ["Biologiya", "Kimya", "Ekologiya və ətraf mühit"] },
  edu: { title: "Təhsil və Sosial elmlər", text: "İnsanlarla işləmək, öyrətmək və dəstək sahəsi.", subjects: "Azərbaycan dili, Psixologiya əsasları, Tarix", paths: ["Pedaqogika", "Psixologiya", "Sosial iş"] },
  law: { title: "Hüquq və Dövlət idarəçiliyi", text: "Qanun, ədalət və ictimai idarəetmə sahəsi.", subjects: "Azərbaycan dili, Tarix, İngilis dili", paths: ["Hüquqşünaslıq", "Beynəlxalq münasibətlər", "Dövlət idarəçiliyi"] },
  media: { title: "Yaradıcılıq və Media", text: "Dizayn, kontent və hekayə danışma sahəsi.", subjects: "Azərbaycan dili, İncəsənət, İnformatika, İngilis dili", paths: ["Jurnalistika", "Qrafik dizayn", "Film və media istehsalı"] },
  biz: { title: "Biznes və İdarəetmə", text: "Təşəbbüs, komanda rəhbərliyi və marketinq sahəsi.", subjects: "Riyaziyyat, İngilis dili, İqtisadiyyat əsasları", paths: ["Biznes idarəetməsi", "Marketinq", "Menecment"] },
  fin: { title: "Maliyyə və Uçot", text: "Pul, hesablama və iqtisadi təhlil sahəsi.", subjects: "Riyaziyyat, İnformatika, İngilis dili", paths: ["Maliyyə", "Mühasibat uçotu və audit", "İqtisadiyyat"] },
};

type Occ = { name: string; code: string; ab: string[]; field: keyof typeof FIELDS; vals: string[]; desc: string };

export const OCCS: Occ[] = [
  { name: "Proqram mühəndisi", code: "IRC", ab: ["analytic", "logic"], field: "tech", vals: ["growth", "income"], desc: "Tətbiq və sistemlər yazır, texniki problemləri həll edir." },
  { name: "Data analitik", code: "ICE", ab: ["analytic", "logic"], field: "tech", vals: ["growth", "security"], desc: "Məlumatları təhlil edib biznes qərarlarına çevirir." },
  { name: "Mexanika mühəndisi", code: "RIC", ab: ["spatial", "practical", "analytic"], field: "eng", vals: ["security", "growth"], desc: "Maşın və mexanizmləri layihələndirir, sınaqdan keçirir." },
  { name: "Memar", code: "AIR", ab: ["spatial", "practical"], field: "eng", vals: ["creativity", "status"], desc: "Binaların və məkanların dizaynını və planını hazırlayır." },
  { name: "Elektrik / Texnik mütəxəssis", code: "RCI", ab: ["practical", "spatial"], field: "eng", vals: ["security", "independence"], desc: "Elektrik və texniki sistemləri quraşdırır, təmir edir." },
  { name: "Həkim", code: "ISR", ab: ["analytic", "verbal", "practical"], field: "med", vals: ["service", "status"], desc: "Xəstələrin diaqnozunu qoyur və müalicəsini aparır." },
  { name: "Fizioterapevt / Tibb bacısı", code: "SRI", ab: ["practical", "verbal"], field: "med", vals: ["service", "security"], desc: "İnsanların sağalmasına birbaşa dəstək olur." },
  { name: "Bioloq / Tədqiqatçı", code: "IRA", ab: ["analytic", "logic"], field: "nat", vals: ["growth", "independence"], desc: "Canlı sistemləri və təbiəti elmi üsullarla araşdırır." },
  { name: "Kimyaçı / Əczaçı", code: "ICR", ab: ["analytic", "practical"], field: "nat", vals: ["security", "growth"], desc: "Maddələri analiz edir, dərman və materiallar hazırlayır." },
  { name: "Müəllim", code: "SAE", ab: ["verbal", "logic"], field: "edu", vals: ["service", "balance"], desc: "Biliyi ötürür və gənclərin inkişafına yol göstərir." },
  { name: "Psixoloq", code: "SIA", ab: ["verbal", "analytic"], field: "edu", vals: ["service", "growth"], desc: "İnsanların davranışını anlayır, emosional dəstək verir." },
  { name: "Sosial işçi", code: "SEC", ab: ["verbal"], field: "edu", vals: ["service", "security"], desc: "Ehtiyacı olan ailə və fərdlərə dəstək proqramları təşkil edir." },
  { name: "Hüquqşünas", code: "ESC", ab: ["verbal", "logic"], field: "law", vals: ["status", "income"], desc: "Qanunlar çərçivəsində insanları və şirkətləri təmsil edir." },
  { name: "Jurnalist", code: "AES", ab: ["verbal"], field: "media", vals: ["independence", "creativity"], desc: "Hadisələri araşdırır və auditoriyaya çatdırır." },
  { name: "Qrafik dizayner", code: "ARI", ab: ["spatial", "practical"], field: "media", vals: ["creativity", "independence"], desc: "Vizual identiklik, plakat və rəqəmsal dizayn yaradır." },
  { name: "Media prodüser", code: "AER", ab: ["spatial", "verbal"], field: "media", vals: ["creativity", "growth"], desc: "Video, podkast və kontent layihələrini idarə edir." },
  { name: "Sahibkar / Marketoloq", code: "ECS", ab: ["verbal", "logic"], field: "biz", vals: ["independence", "income"], desc: "Məhsul və xidmətləri bazara çıxarır, biznes qurur." },
  { name: "Layihə meneceri", code: "ECI", ab: ["logic", "practical", "verbal"], field: "biz", vals: ["status", "growth"], desc: "Komandanı idarə edir, layihəni vaxtında çatdırır." },
  { name: "Mühasib / Auditor", code: "CEI", ab: ["analytic", "logic"], field: "fin", vals: ["security", "balance"], desc: "Maliyyə sənədlərini və hesabatları dəqiq aparır." },
  { name: "İqtisadçı / Bank analitiki", code: "CIE", ab: ["analytic", "logic"], field: "fin", vals: ["income", "security"], desc: "Maliyyə bazarlarını və risklərini təhlil edir." },
];

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export function computeReport(raw: Raw, grade: GradeGroup) {
  // --- Interest
  const rawI = raw.interest;
  const cards = cardsFor(grade);
  const sums: Record<string, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const counts: Record<string, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  for (const c of cards) {
    const v = rawI?.answers?.[c.id];
    if (v === undefined) continue;
    sums[c.type] += v;
    counts[c.type] += 1;
  }
  const riasec: Record<string, number> = {};
  for (const r of RIASEC) riasec[r.k] = counts[r.k] ? clamp((sums[r.k] / (counts[r.k] * 2)) * 100) : 0;
  const ranked = Object.entries(riasec).sort((a, b) => b[1] - a[1]);
  const code = ranked.slice(0, 3).map((x) => x[0]).join("");

  // --- Thinking
  const think: Record<string, number> = {};
  for (const t of THINK) {
    const d = raw.think?.[t.k];
    if (!d) {
      think[t.k] = 0;
      continue;
    }
    if (t.k === "spatial") think[t.k] = clamp(((d.max ?? 0) / 8) * 100);
    else if (t.k === "practical") {
      const total = d.total || 1;
      think[t.k] = clamp(100 - ((d.errors ?? 0) / total) * 40);
    } else think[t.k] = clamp(((d.correct ?? 0) / (d.total || 1)) * 100);
  }

  // --- Personality
  const persona: Record<string, number> = {};
  for (const tr of TRAITS) {
    const scenes = SCENES.filter((s) => s.trait === tr.k);
    let sum = 0;
    for (const s of scenes) sum += raw.persona?.answers?.[s.id] ?? 1;
    persona[tr.k] = clamp((sum / (scenes.length * 2)) * 100);
  }

  // --- Values
  const wins = new Array(8).fill(0);
  const apps = new Array(8).fill(0);
  const pairs = valuePairs(grade);
  (raw.values?.picks ?? []).forEach((p, i) => {
    const pr = pairs[i];
    if (!pr) return;
    apps[pr[0]]++;
    apps[pr[1]]++;
    if (p === pr[0] || p === pr[1]) wins[p]++;
  });
  const values = VALUES.map((v, i) => ({ k: v.k, name: v.name, e: v.e, pct: apps[i] ? clamp((wins[i] / apps[i]) * 100) : 0 }));

  // --- Subjects
  const coins = raw.subjects?.coins ?? {};
  const maxCoin = Math.max(1, ...Object.values(coins));
  const subjects = SUBJECTS.map((s) => {
    const qs = BLITZ.filter((b) => b.s === s.k).length;
    return {
      k: s.k,
      name: s.name,
      e: s.e,
      interest: clamp(((coins[s.k] ?? 0) / maxCoin) * 100),
      skill: clamp(((raw.subjects?.blitz?.[s.k] ?? 0) / qs) * 100),
    };
  });

  // --- Reliability
  const notes: string[] = [];
  let score = 100;
  const ans = rawI?.answers ?? {};
  const rep = rawI?.repeats ?? {};
  let diff = 0;
  let n = 0;
  for (const id of REPEAT_IDS) {
    if (ans[id] !== undefined && rep[id] !== undefined) {
      diff += Math.abs(ans[id] - rep[id]) / 2;
      n++;
    }
  }
  if (n) {
    const cons = 1 - diff / n;
    score -= Math.round((1 - cons) * 40);
    notes.push(`Təkrarlanan maraq kartlarında ardıcıllıq: ${Math.round(cons * 100)}%`);
  }
  const times = rawI?.times ?? [];
  if (times.length) {
    const fast = times.filter((t) => t < 350).length / times.length;
    if (fast > 0.3) {
      score -= Math.round(fast * 30);
      notes.push("Maraq kartlarına çox tələsik cavab verilib");
    } else notes.push("Cavab tempi normaldır");
  }
  const vals = Object.values(ans);
  if (vals.length > 10) {
    const mx = Math.max(...[0, 1, 2].map((x) => vals.filter((v) => v === x).length)) / vals.length;
    if (mx > 0.85) {
      score -= 20;
      notes.push("Kartların böyük hissəsinə eyni cavab verilib");
    }
  }
  const picks = raw.persona?.picks ?? [];
  if (picks.length > 6) {
    const mx = Math.max(...[0, 1, 2].map((x) => picks.filter((v) => v === x).length)) / picks.length;
    if (mx > 0.85) {
      score -= 15;
      notes.push("Macəra seçimlərində eyni mövqe təkrarlanıb");
    }
  }
  score = clamp(score);
  const reliability = {
    score,
    label: score >= 80 ? "Yüksək" : score >= 60 ? "Orta" : "Aşağı",
    notes,
  };

  // --- Occupations
  const letterW = [3, 2, 1];
  const occs = OCCS.map((o) => {
    let r = 0;
    o.code.split("").forEach((l, i) => (r += (letterW[i] * (riasec[l] ?? 0)) / 100));
    r = r / 6;
    const a = o.ab.reduce((s, k) => s + (think[k] ?? 0), 0) / o.ab.length / 100;
    const vv = o.vals.reduce((s, k) => s + (values.find((x) => x.k === k)?.pct ?? 0), 0) / o.vals.length / 100;
    const fit = clamp((0.55 * r + 0.3 * a + 0.15 * vv) * 100);
    return { name: o.name, code: o.code, field: o.field as string, fieldTitle: FIELDS[o.field].title, desc: o.desc, fit };
  })
    .sort((a, b) => b.fit - a.fit)
    .slice(0, 15);

  // --- Fields
  const fieldScore: Record<string, number[]> = {};
  occs.forEach((o) => {
    (fieldScore[o.field] ??= []).push(o.fit);
  });
  const fields = Object.entries(fieldScore)
    .map(([k, arr]) => ({ k, title: FIELDS[k].title, score: Math.round(Math.max(...arr) * 0.7 + (arr.reduce((a, b) => a + b, 0) / arr.length) * 0.3) }))
    .sort((a, b) => b.score - a.score);

  const topThink = THINK.map((t) => ({ ...t, v: think[t.k] })).sort((a, b) => b.v - a.v);
  const topSubjects = [...subjects].sort((a, b) => b.interest + b.skill - (a.interest + a.skill));

  return {
    grade,
    code,
    riasec,
    think,
    persona,
    values,
    subjects,
    reliability,
    occupations: occs,
    fields,
    topField: fields[0]?.title ?? "—",
    summary: {
      topInterests: ranked.slice(0, 3).map((x) => RIASEC.find((r) => r.k === x[0])!.name),
      topThink: topThink.slice(0, 2).map((t) => t.name),
      topValues: [...values].sort((a, b) => b.pct - a.pct).slice(0, 3).map((v) => v.name),
      topSubjects: topSubjects.slice(0, 3).map((s) => s.name),
    },
  };
}

export type Report = ReturnType<typeof computeReport>;
export const CARD_COUNT = (g: GradeGroup) => cardsFor(g).length;
export const ALL_CARD_IDS = CARDS.map((c) => c.id);
