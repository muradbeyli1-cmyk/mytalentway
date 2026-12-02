export type GradeGroup = "8-9" | "10-11";

export const RIASEC = [
  { k: "R", name: "Praktik", full: "Realist (Praktik)", color: "#f97316", desc: "Əl işi, texnika, alətlər və açıq havada fəaliyyət" },
  { k: "I", name: "Tədqiqatçı", full: "Investigativ (Tədqiqatçı)", color: "#0ea5e9", desc: "Araşdırma, təhlil, elm və problem həlli" },
  { k: "A", name: "Yaradıcı", full: "Artistik (Yaradıcı)", color: "#d946ef", desc: "İncəsənət, dizayn, musiqi və öz ideyalarını ifadə" },
  { k: "S", name: "Sosial", full: "Sosial", color: "#22c55e", desc: "İnsanlara kömək, öyrətmə, qayğı və ünsiyyət" },
  { k: "E", name: "Təşəbbüskar", full: "Enterprising (Təşəbbüskar)", color: "#ef4444", desc: "Liderlik, təşəbbüs, təqdimat və biznes" },
  { k: "C", name: "Nizamlı", full: "Konvensional (Nizamlı)", color: "#6366f1", desc: "Nizam, dəqiqlik, planlaşdırma və sənədlər" },
] as const;

export const CARDS: { id: string; t: string; type: string; e: string }[] = [
  { id: "R1", type: "R", e: "🔧", t: "Velosiped və ya cihaz təmir etmək" },
  { id: "I1", type: "I", e: "🧪", t: "Elmi təcrübə aparmaq" },
  { id: "A1", type: "A", e: "🎨", t: "Rəsm çəkmək və ya dizayn etmək" },
  { id: "S1", type: "S", e: "🤝", t: "Yaşıdlarıma dərsdə kömək etmək" },
  { id: "E1", type: "E", e: "🚀", t: "Komandaya rəhbərlik etmək" },
  { id: "C1", type: "C", e: "🗂️", t: "Qeydləri və cədvəlləri nizamlamaq" },
  { id: "R2", type: "R", e: "🪚", t: "Taxta və ya metaldan nəsə düzəltmək" },
  { id: "I2", type: "I", e: "🔭", t: "Ulduzlar və kosmos haqqında oxumaq" },
  { id: "A2", type: "A", e: "🎵", t: "Musiqi bəstələmək və ya ifa etmək" },
  { id: "S2", type: "S", e: "🧸", t: "Kiçik uşaqlara nəsə öyrətmək" },
  { id: "E2", type: "E", e: "💡", t: "Yeni layihə və ya təşəbbüs başlatmaq" },
  { id: "C2", type: "C", e: "🧮", t: "Büdcə və xərcləri hesablamaq" },
  { id: "R3", type: "R", e: "🌱", t: "Bağda bitki becərmək" },
  { id: "I3", type: "I", e: "🧩", t: "Riyazi tapmacaları həll etmək" },
  { id: "A3", type: "A", e: "✍️", t: "Hekayə və ya şeir yazmaq" },
  { id: "S3", type: "S", e: "🙋", t: "Könüllü fəaliyyətdə iştirak etmək" },
  { id: "E3", type: "E", e: "🎤", t: "Debatda fikrimi müdafiə etmək" },
  { id: "C3", type: "C", e: "📁", t: "Sənədləri qaydaya salmaq" },
  { id: "R4", type: "R", e: "⚡", t: "Elektrik sxemi yığmaq" },
  { id: "I4", type: "I", e: "🔬", t: "Canlıları mikroskopla öyrənmək" },
  { id: "A4", type: "A", e: "🎬", t: "Video çəkib montaj etmək" },
  { id: "S4", type: "S", e: "👂", t: "Dostlarımın problemlərini dinləmək" },
  { id: "E4", type: "E", e: "💼", t: "Öz biznesimi qurmaq" },
  { id: "C4", type: "C", e: "📋", t: "Dəqiq təlimatlara əməl etmək" },
  { id: "R5", type: "R", e: "🚜", t: "Texnika və maşınlarla işləmək" },
  { id: "I5", type: "I", e: "📊", t: "Məlumatları təhlil edib nəticə çıxarmaq" },
  { id: "A5", type: "A", e: "🎭", t: "Səhnədə çıxış etmək" },
  { id: "S5", type: "S", e: "🩺", t: "Xəstələrə və ehtiyacı olanlara qayğı göstərmək" },
  { id: "E5", type: "E", e: "🎪", t: "Tədbir təşkil etmək" },
  { id: "C5", type: "C", e: "🗓️", t: "Planlaşdırma cədvəli hazırlamaq" },
  { id: "R6", type: "R", e: "🏕️", t: "Çöldə fiziki əl işi görmək" },
  { id: "I6", type: "I", e: "🧬", t: "Səbəb-nəticə əlaqələrini araşdırmaq" },
  { id: "A6", type: "A", e: "👗", t: "Geyim və ya otaq dizaynı düşünmək" },
  { id: "S6", type: "S", e: "⚖️", t: "İnsanlar arasında mübahisəni həll etmək" },
  { id: "E6", type: "E", e: "🛍️", t: "Məhsul satmaq və ya təqdim etmək" },
  { id: "C6", type: "C", e: "🧾", t: "Faylları və qovluqları sistemləşdirmək" },
];

// Cards used for the consistency (reliability) check — shown a second time at the end.
export const REPEAT_IDS = ["I2", "S2", "E3"];

export function cardsFor(grade: GradeGroup) {
  const base = grade === "8-9" ? CARDS : CARDS.filter((c) => !c.id.endsWith("6"));
  return base;
}

export const THINK = [
  { k: "analytic", name: "Analitik", game: "Rəqəm Zənciri", e: "🔢" },
  { k: "logic", name: "Məntiqi", game: "Məntiq Qapıları", e: "🧠" },
  { k: "verbal", name: "Verbal", game: "Söz Ustası", e: "🔤" },
  { k: "spatial", name: "Məkan", game: "Yaddaş Şəbəkəsi", e: "🧭" },
  { k: "practical", name: "Praktik", game: "Addım-Addım", e: "🛠️" },
] as const;

export const SERIES = [
  { q: [2, 4, 8, 16], a: 32, o: [24, 30, 32, 36] },
  { q: [3, 6, 9, 12], a: 15, o: [14, 15, 18, 16] },
  { q: [1, 4, 9, 16], a: 25, o: [20, 24, 25, 36] },
  { q: [5, 10, 20, 40], a: 80, o: [50, 60, 80, 100] },
  { q: [2, 3, 5, 8, 12], a: 17, o: [15, 16, 17, 18] },
  { q: [100, 90, 81, 73, 66], a: 60, o: [58, 60, 61, 62] },
  { q: [21, 19, 16, 12, 7], a: 1, o: [0, 1, 2, 3] },
];

export const LOGIC = [
  { q: "A > B və B > C olarsa, ən kiçik hansıdır?", o: ["A", "B", "C", "Müəyyən etmək olmaz"], a: 2 },
  { q: "Ali Vüsaldan, Vüsal Nigardan, Nigar Aydandan hündürdür. Ən alçaq boylu kimdir?", o: ["Ali", "Vüsal", "Nigar", "Aydan"], a: 3 },
  { q: "Artıq olanı tap:", o: ["Alma", "Armud", "Kartof", "Gilas"], a: 2 },
  { q: "«Bütün kvadratların 4 bərabər tərəfi var». Bir fiqurun 4 bərabər tərəfi var. Mütləq kvadratdır?", o: ["Bəli", "Xeyr, romb da ola bilər", "Üçbucaqdır", "Dairədir"], a: 1 },
  { q: "Sabah cümədirsə, srağagün hansı gün idi?", o: ["Bazar ertəsi", "Çərşənbə axşamı", "Çərşənbə", "Cümə axşamı"], a: 1 },
  { q: "Qış : Soyuq = Yay : ?", o: ["Yağış", "Tətil", "İsti", "Dəniz"], a: 2 },
  { q: "Bütün A-lar B-dir, bütün B-lər C-dir. Onda:", o: ["Bütün A-lar C-dir", "Heç bir A C deyil", "Bütün C-lər A-dır", "Heç nə demək olmaz"], a: 0 },
];

export const WORDS = [
  { w: "KİTAB", hint: "Oxumaq üçün səhifələrdən ibarət əsər" },
  { w: "QƏLƏM", hint: "Yazmaq üçün alət" },
  { w: "İNSAN", hint: "Ağıllı canlı varlıq — biz" },
  { w: "DÜNYA", hint: "Yaşadığımız planet" },
  { w: "MƏKTƏB", hint: "Şagirdlərin dərs aldığı yer" },
  { w: "TƏBİƏT", hint: "Meşələr, dənizlər, dağlar bir yerdə" },
  { w: "KOMPYUTER", hint: "Proqramlarla işləyən elektron cihaz" },
];

export const STEPS = [
  { title: "Çay hazırlamaq", steps: ["Suyu qaynat", "Stəkana tök", "Çay paketini at", "3 dəqiqə gözlə", "İç"] },
  { title: "Bitki əkmək", steps: ["Torpağı hazırla", "Toxumu əl", "Torpaqla ört", "Suvar", "Gün işığı ver"] },
  { title: "Velosipedin təkərini dəyişmək", steps: ["Velosipedi çevir", "Köhnə təkəri çıxar", "Yeni təkəri yerləşdir", "Havası ilə doldur", "Yoxla"] },
  { title: "E-məktub göndərmək", steps: ["Poçtu aç", "«Yeni məktub» seç", "Ünvanı yaz", "Mətni yaz", "Göndər"] },
];

export const TRAITS = [
  { k: "E", name: "Ünsiyyətcillik", hi: "Çox ünsiyyətcil, enerjili", lo: "Sakit, daha çox təkbaşına işləməyi sevir" },
  { k: "A", name: "Əməkdaşlıq", hi: "Qayğıkeş, uzlaşmağa meylli", lo: "Müstəqil, açıq və birbaşa" },
  { k: "C", name: "Məsuliyyət", hi: "Planlı, nizamlı, öhdəliyə sadiq", lo: "Çevik, spontan, ani qərarlı" },
  { k: "S", name: "Təzyiqə münasibət", hi: "Stresdə sakit qalır", lo: "Həyəcanı daha dərin hiss edir" },
  { k: "O", name: "Yeniliyə münasibət", hi: "Yeniliklərə açıq, maraqlı", lo: "Tanış və sınanmış yolu üstün tutur" },
] as const;

// each option: [text, score 0..2]
export const SCENES: { id: string; trait: string; e: string; story: string; o: [string, number][] }[] = [
  { id: "E1", trait: "E", e: "🏫", story: "Yeni məktəbdə ilk gün. Sinifdə heç kimi tanımırsan.", o: [["Əvvəlcə kənardan müşahidə edirəm", 0], ["Dərhal hamı ilə tanış olmağa başlayıram", 2], ["Yanımdakı bir-iki nəfərlə danışıram", 1]] },
  { id: "C1", trait: "C", e: "📚", story: "Layihə tapşırığı verildi, təhvil müddəti 2 həftədir.", o: [["Son günlərə saxlayıram — təzyiq məni ruhlandırır", 0], ["Dərhal plan qurub hissələrə bölürəm", 2], ["Bir neçə gün sonra başlayıram", 1]] },
  { id: "S1", trait: "S", e: "📝", story: "Böyük imtahan sabahdır.", o: [["Narahat olub gec yatıram", 0], ["Sakitəm, hazırlaşmışam", 2], ["Bir az həyəcanlıyam, amma idarə edirəm", 1]] },
  { id: "O1", trait: "O", e: "🍜", story: "Dostlar tanımadığınız ölkənin mətbəxinə getməyi təklif edir.", o: [["Maraqla yeni nəsə sınayıram", 2], ["Bildiyim, sevdiyim yeməyi seçirəm", 0], ["Bir az dadıb baxıram", 1]] },
  { id: "A1", trait: "A", e: "👥", story: "Komanda yoldaşın tapşırığı səhv etdi.", o: [["Səhvi birbaşa üzünə deyirəm", 0], ["Anlayışla yanaşıb düzəltməyə kömək edirəm", 2], ["Onun yerinə özüm edirəm", 1]] },
  { id: "E2", trait: "E", e: "🎉", story: "Məktəb tədbirində aparıcı axtarılır.", o: [["Evdə qalıram, iştirak etmirəm", 0], ["Köməkçi kimi arxa planda kömək edirəm", 1], ["Aparıcı olmağı təklif edirəm", 2]] },
  { id: "C2", trait: "C", e: "🎒", story: "Səhər məktəbə hazırlaşırsan.", o: [["Hər şey əvvəlcədən yığılıb", 2], ["Tələsik əlimə keçəni götürürəm", 0], ["Əsas şeyləri yoxlayıram", 1]] },
  { id: "S2", trait: "S", e: "⚽", story: "Komanda oyununu uduzdunuz, səndən səhv oldu.", o: [["Bir neçə gün özümü pis hiss edirəm", 0], ["Nəticə çıxarıb növbəti oyuna hazırlaşıram", 2], ["Bir az qəmləniram, sonra keçir", 1]] },
  { id: "O2", trait: "O", e: "🧑‍🏫", story: "Müəllim dərsi tamam yeni, qeyri-adi üsulla keçir.", o: [["Adi qaydaya qayıtmaq istəyirəm", 0], ["Həvəslə iştirak edirəm", 2], ["Baxıb görürəm", 1]] },
  { id: "A2", trait: "A", e: "💬", story: "Dostun problemini danışır, amma sabah imtahanın var.", o: [["Sonra danışarıq deyirəm", 0], ["Dayanıb ona vaxt ayırıram", 2], ["Qısa dinləyib hazırlığa qayıdıram", 1]] },
  { id: "E3", trait: "E", e: "🍽️", story: "Fasilədə nə etməyi üstün tutursan?", o: [["Kitab oxuyuram və ya tək dincəlirəm", 0], ["Bir yaxın dostumla söhbət edirəm", 1], ["Böyük dəstə ilə əylənirəm", 2]] },
  { id: "C3", trait: "C", e: "🏠", story: "Ev tapşırığı var, amma çox yorğunsan.", o: [["Sabaha saxlayıram", 0], ["Mütləq bitirib yatıram", 2], ["Ən vacib hissəni edirəm", 1]] },
  { id: "S3", trait: "S", e: "🗣️", story: "Kimsə səni sinif qarşısında tənqid etdi.", o: [["Çox narahat olub günü boyu fikirləşirəm", 0], ["Faydalı olanı götürüb davam edirəm", 2], ["Bir az incisəm də keçir", 1]] },
  { id: "O3", trait: "O", e: "✈️", story: "Tətildə hara getmək istəyirsən?", o: [["Hər dəfə getdiyim tanış yerə", 0], ["Heç görmədiyim yeni məkana", 2], ["Yarı tanış, yarı yeni yerə", 1]] },
  { id: "A3", trait: "A", e: "⚖️", story: "Komandada fikir ayrılığı yarandı.", o: [["Öz fikrimdə israr edirəm", 0], ["Hər iki tərəfə uyğun ortaq həll axtarıram", 2], ["Susuram, gedişata baxıram", 1]] },
];

export const VALUES = [
  { k: "independence", name: "Müstəqillik", e: "🦅", desc: "Öz qərarlarımı özüm verirəm" },
  { k: "security", name: "Sabitlik", e: "🛡️", desc: "Əmin, təhlükəsiz gələcək" },
  { k: "creativity", name: "Yaradıcılıq", e: "🎨", desc: "Yeni şeylər yaratmaq" },
  { k: "service", name: "Xidmət", e: "🤲", desc: "İnsanlara fayda vermək" },
  { k: "status", name: "Nüfuz", e: "🏆", desc: "Hörmət və yüksək mövqe" },
  { k: "income", name: "Qazanc", e: "💰", desc: "Yüksək gəlir" },
  { k: "growth", name: "İnkişaf", e: "📈", desc: "Daim öyrənmək və böyümək" },
  { k: "balance", name: "Balans", e: "⚖️", desc: "İş və şəxsi həyat tarazlığı" },
] as const;

export function valuePairs(grade: GradeGroup): [number, number][] {
  const p: [number, number][] = [];
  for (let i = 0; i < 8; i++) p.push([i, (i + 1) % 8]);
  if (grade === "8-9") for (let i = 0; i < 8; i++) p.push([i, (i + 3) % 8]);
  else for (let i = 0; i < 4; i++) p.push([i, i + 4]);
  // interleave for variety
  return p.sort((a, b) => ((a[0] * 5 + a[1] * 3) % 7) - ((b[0] * 5 + b[1] * 3) % 7));
}

export const SUBJECTS = [
  { k: "math", name: "Riyaziyyat", e: "➗" },
  { k: "lang", name: "Azərbaycan dili", e: "📖" },
  { k: "eng", name: "İngilis dili", e: "🌍" },
  { k: "phys", name: "Fizika", e: "⚛️" },
  { k: "chem", name: "Kimya", e: "⚗️" },
  { k: "bio", name: "Biologiya", e: "🧬" },
  { k: "hist", name: "Tarix və Coğrafiya", e: "🗺️" },
  { k: "inf", name: "İnformatika", e: "💻" },
] as const;

export const BLITZ: { s: string; q: string; o: string[]; a: number }[] = [
  { s: "math", q: "200-ün 15%-i neçədir?", o: ["20", "25", "30", "35"], a: 2 },
  { s: "math", q: "x + 7 = 19 olarsa x = ?", o: ["10", "11", "12", "13"], a: 2 },
  { s: "lang", q: "Hansı söz isimdir?", o: ["Qaçmaq", "Gözəl", "Dəftər", "Tez"], a: 2 },
  { s: "lang", q: "«Kitab» sözünün cəm forması:", o: ["Kitabçı", "Kitablar", "Kitabın", "Kitabda"], a: 1 },
  { s: "eng", q: "«I ___ a student.»", o: ["is", "are", "am", "be"], a: 2 },
  { s: "eng", q: "«Door» sözünün tərcüməsi:", o: ["Pəncərə", "Stol", "Qapı", "Divar"], a: 2 },
  { s: "phys", q: "Qüvvə hansı vahidlə ölçülür?", o: ["Kiloqram", "Nyuton", "Metr", "Saniyə"], a: 1 },
  { s: "phys", q: "Suyun normal təzyiqdə qaynama temperaturu:", o: ["50°C", "90°C", "100°C", "120°C"], a: 2 },
  { s: "chem", q: "Suyun kimyəvi formulu:", o: ["CO₂", "H₂O", "O₂", "NaCl"], a: 1 },
  { s: "chem", q: "Mətbəx duzunun əsas tərkibi:", o: ["NaCl", "H₂SO₄", "CaCO₃", "CH₄"], a: 0 },
  { s: "bio", q: "Bitkilər fotosintezdə hansı qazı udur?", o: ["Oksigen", "Azot", "Karbon qazı", "Hidrogen"], a: 2 },
  { s: "bio", q: "İnsan ürəyi neçə kameradan ibarətdir?", o: ["2", "3", "4", "5"], a: 2 },
  { s: "hist", q: "Azərbaycan Xalq Cümhuriyyəti neçənci ildə yaradıldı?", o: ["1905", "1918", "1920", "1991"], a: 1 },
  { s: "hist", q: "Ən böyük okean hansıdır?", o: ["Atlantik", "Hind", "Şimal Buzlu", "Sakit"], a: 3 },
  { s: "inf", q: "İkilik (binar) sistemdə hansı rəqəmlər işlənir?", o: ["0 və 1", "1 və 2", "0–9", "A və B"], a: 0 },
  { s: "inf", q: "Kompüterin «beyni» hansıdır?", o: ["Monitor", "Prosessor", "Klaviatura", "Mouse"], a: 1 },
];

export const MODULES = [
  { id: "interest", n: 1, name: "Maraq Kartları", sub: "Maraq profili", e: "🃏", method: "Holland (RIASEC)", color: "from-orange-500 to-pink-500" },
  { id: "think", n: 2, name: "Beyin Arenası", sub: "Düşüncə bacarıqları", e: "🧠", method: "5 mini oyun", color: "from-sky-500 to-indigo-500" },
  { id: "persona", n: 3, name: "Macəra Yolu", sub: "Şəxsiyyət profili", e: "🧭", method: "Big Five", color: "from-emerald-500 to-teal-500" },
  { id: "values", n: 4, name: "Dəyər Turniri", sub: "Dəyərlər", e: "🏆", method: "Seçim cütləri", color: "from-amber-500 to-red-500" },
  { id: "subjects", n: 5, name: "Fənn Bazarı", sub: "Fənn mənzərəsi", e: "🎒", method: "Maraq + blitz", color: "from-fuchsia-500 to-violet-500" },
] as const;
