export type SettingField = {
  group: string;
  key: string;
  label: string;
  type: "text" | "textarea";
  def: string;
};

const F = (group: string, key: string, label: string, def: string, type: "text" | "textarea" = "text"): SettingField => ({
  group,
  key,
  label,
  def,
  type,
});

export const SETTING_FIELDS: SettingField[] = [
  F("🏠 Ana səhifə", "siteName", "Saytın adı (səhifədə görünən)", "MyTalentWay"),
  F("🏠 Ana səhifə", "navHome", "Naviqasiya: Ana səhifə", "Ana səhifə"),
  F("🏠 Ana səhifə", "navAbout", "Naviqasiya: Haqqımızda", "Haqqımızda"),
  F("🏠 Ana səhifə", "navFaq", "Naviqasiya: FAQ", "FAQ"),
  F("🏠 Ana səhifə", "navContact", "Naviqasiya: Əlaqə", "Əlaqə"),
  F("🏠 Ana səhifə", "heroTitle", "Ana səhifə başlığı", "8–11-ci sinif şagirdləri üçün oyun əsaslı peşəyönümü testi"),
  F(
    "🏠 Ana səhifə",
    "heroSubtitle",
    "Ana səhifə alt mətni",
    "MyTalentWay — 8–11-ci sinif şagirdlərinə maraq və bacarıqlarına uyğun peşə istiqamətlərini sual-cavabsız, əyləncəli mini oyunlarla müəyyənləşdirməyə kömək edən onlayn platformadır.",
    "textarea"
  ),
  F("📄 «Haqqımızda»", "aboutTitle", "Başlıq", "Haqqımızda"),
  F("📄 «Haqqımızda»", "aboutHero", "Qısa təsvir (hero)", "Gənclərin özünü kəşf etməsi üçün oyun əsaslı peşəyönümü platforması.", "textarea"),
  F("📄 «Haqqımızda»", "missionTitle", "Missiya başlığı", "Missiyamız"),
  F(
    "📄 «Haqqımızda»",
    "missionText",
    "Missiya mətni",
    "Hər şagirdin maraq, bacarıq və dəyərlərinə uyğun peşə istiqamətini erkən yaşda görməsinə kömək edirik. Test imtahan deyil — oyun vasitəsilə ailə söhbəti üçün bələdçidir.",
    "textarea"
  ),
  F("📊 Statistika kartları", "stat1n", "1. Rəqəm", "5"),
  F("📊 Statistika kartları", "stat1l", "1. Etiket", "oyun modulu"),
  F("📊 Statistika kartları", "stat2n", "2. Rəqəm", "15"),
  F("📊 Statistika kartları", "stat2l", "2. Etiket", "mini oyun"),
  F("📊 Statistika kartları", "stat3n", "3. Rəqəm", "15"),
  F("📊 Statistika kartları", "stat3l", "3. Etiket", "peşə nümunəsi"),
  F("📊 Statistika kartları", "stat4n", "4. Rəqəm", "8"),
  F("📊 Statistika kartları", "stat4l", "4. Etiket", "hesabat bölməsi"),
  F("💎 Dəyər kartları", "val1t", "1. Kart başlığı", "Dürüstlük"),
  F("💎 Dəyər kartları", "val1x", "1. Kart mətni", "Nəticələr real cavablara əsaslanır və etibarlılıq yoxlamasından keçir.", "textarea"),
  F("💎 Dəyər kartları", "val2t", "2. Kart başlığı", "Məxfilik"),
  F("💎 Dəyər kartları", "val2x", "2. Kart mətni", "Şagirdin məlumatları satılmır və üçüncü tərəflərə verilmir.", "textarea"),
  F("💎 Dəyər kartları", "val3t", "3. Kart başlığı", "Əyləncə"),
  F("💎 Dəyər kartları", "val3x", "3. Kart mətni", "Yeniyetmələr yorucu suallar əvəzinə oyun oynayır — nəticə daha səmimi olur.", "textarea"),
  F("👥 Komanda", "teamTitle", "Komanda bölməsinin başlığı", "Komandamız"),
  F("👥 Komanda", "teamText", "Komanda mətni", "Psixoloq, karyera məsləhətçisi, oyun dizayneri və proqramçılardan ibarət komanda.", "textarea"),
  F("🛡️ Məxfilik siyasəti", "privacyTitle", "Başlıq", "Məxfilik siyasəti"),
  F(
    "🛡️ Məxfilik siyasəti",
    "privacyBody",
    "Mətn",
    "Biz yalnız xidməti göstərmək üçün zəruri olan məlumatları toplayırıq: ad, e-mail, telefon, təvəllüd, məktəb və oyun nəticələri.\n\nMəlumatlar üçüncü tərəflərə verilmir və satılmır. Nəticələr yalnız istifadəçinin şəxsi kabinetində görünür. Əməkdaşlar ona yalnız texniki dəstək zamanı baxa bilər.\n\nHesabın silinməsi üçün bizimlə əlaqə saxlayın.",
    "textarea"
  ),
  F("📑 İstifadə şərtləri", "termsTitle", "Başlıq", "İstifadə şərtləri"),
  F(
    "📑 İstifadə şərtləri",
    "termsBody",
    "Mətn",
    "Platforma 8–11-ci sinif şagirdləri üçündür. Hesabat diaqnoz və ya qəti qərar deyil, ailə söhbəti üçün bələdçidir.\n\nHər ödənişə 1 test hüququ verilir. Test başlamayıbsa, ödəniş tam geri qaytarılır. Test başladıqdan sonra ödəniş qaytarılmır; texniki problem olduqda test yenidən aktivləşdirilir.\n\nOyunlarda geri qayıtmaq olmur — bu, daha dürüst nəticə üçün nəzərdə tutulub.",
    "textarea"
  ),
  F("📋 Valideyn razılığı", "consentCompany", "Şirkətin rəsmi adı", "MyTalentWay MMC"),
  F("📋 Valideyn razılığı", "consentVoen", "VÖEN (istəyə bağlı)", ""),
  F("📋 Valideyn razılığı", "consentEmail", "Əlaqə e-poçtu", "info@mytalentway.az"),
  F("📋 Valideyn razılığı", "consentPhone", "Telefon", "+994 50 000 00 00"),
  F("📋 Valideyn razılığı", "consentAddress", "Ünvan", "Bakı, Azərbaycan"),
  F("📋 Valideyn razılığı", "consentTitle", "Sənədin başlığı", "Valideyn Razılıq və Məxfilik Bildirişi"),
  F(
    "📋 Valideyn razılığı",
    "consentBody",
    "Sənədin mətni ({{company}}, {{voen}}, {{email}}, {{phone}}, {{address}}, {{tarix}})",
    "Mən, şagirdin valideyni / qanuni nümayəndəsi olaraq, övladımın {{company}} platformasında oyun əsaslı peşəyönümü testindən keçməsinə və məlumatlarının (ad, əlaqə, məktəb, oyun nəticələri) emalına razılıq verirəm.\n\nMəlumatlar yalnız xidmətin göstərilməsi üçün istifadə olunur, üçüncü tərəflərə verilmir. Əlaqə: {{email}}, {{phone}}, {{address}}.\n\nRazılıq tarixi: {{tarix}}",
    "textarea"
  ),
  F("📞 Əlaqə", "contactPhone", "Əlaqə telefonu", "+994 50 000 00 00"),
  F("📞 Əlaqə", "contactEmail", "Əlaqə e-poçtu", "info@mytalentway.az"),
  F("📞 Əlaqə", "contactAddress", "Ünvan", "Bakı, Azərbaycan"),
  F("📞 Əlaqə", "contactHours", "İş saatları", "Bazar ertəsi – Cümə, 09:00 – 18:00"),
];

export const SYSTEM_DEFAULTS: Record<string, string> = {
  resultDelayValue: "0",
  resultDelayUnit: "minutes",
  gwDefault: "payriff",
  gwMin: "1",
  gwMax: "500",
  gwVat: "0",
  gwVatIncluded: "1",
  gwAdminEmail: "",
  gwWebhookSecret: "",
  gwTestMode: "0",
  gwUsdRate: "1.70",
  gwEurRate: "1.85",
  gwActive: "payriff",
};

export const DEFAULT_SETTINGS: Record<string, string> = {
  ...SYSTEM_DEFAULTS,
  ...Object.fromEntries(SETTING_FIELDS.map((f) => [f.key, f.def])),
};

export const DEFAULT_FAQS = [
  ["Test nə qədər vaxt aparır?", "Vaxt limiti yoxdur. Test 5 oyun modulundan ibarətdir və təxminən 35–50 dəqiqə çəkir. Yarımçıq saxlayıb sonra davam etmək olar.", "Test"],
  ["Nəticəni kim görür?", "Nəticə sizin şəxsi kabinetinizdə açılır. MyTalentWay əməkdaşları ona yalnız texniki dəstək zamanı baxa bilər. Məlumatlar üçüncü tərəflərə verilmir və satılmır.", "Məxfilik"],
  ["Oyunda geri qayıtmaq olarmı?", "Xeyr. Hər tapşırıq bir dəfə oynanılır — bu, daha dürüst nəticə üçün nəzərdə tutulub. Modul bitdikdən sonra irəliləyiş yadda saxlanılır və sonra davam etmək olar.", "Test"],
  ["Hansı ödəniş üsulları var?", "Visa və Mastercard bank kartları və Birbank / ABB Pay.", "Ödəniş"],
  ["Pulu geri ala bilərəmmi?", "Test başladılmayıbsa tam geri qaytarma mümkündür. Test başladıqdan sonra ödəniş geri qaytarılmır; texniki problem halında test yenidən aktivləşdirilir.", "Ödəniş"],
  ["Bu, imtahandır?", "Xeyr. Oyunların böyük hissəsində düzgün və ya səhv cavab yoxdur — maraqlar, şəxsiyyət, dəyərlər və fənn meylləri ölçülür. Düzgün cavabı olan tapşırıqlar yalnız «Düşüncə bacarıqları» və fənn blitz oyunlarındadır. Nəticə qiymət deyil, ailə söhbəti üçün başlanğıc nöqtəsidir.", "Test"],
] as const;

export const DEFAULT_REG_FIELDS = [
  { key: "fullName", label: "Soyad Ad", type: "text", visible: true, required: true, locked: false },
  { key: "fatherName", label: "Ata adı", type: "text", visible: true, required: false, locked: false },
  { key: "email", label: "E-mail", type: "email", visible: true, required: true, locked: true },
  { key: "password", label: "Parol", type: "password", visible: true, required: true, locked: true },
  { key: "phone", label: "Mobil nömrə", type: "tel", visible: true, required: true, locked: false },
  { key: "birthDate", label: "Təvəllüd", type: "date", visible: true, required: true, locked: false },
  { key: "grade", label: "Sinif", type: "number", visible: true, required: true, locked: false },
  { key: "school", label: "Məktəb", type: "school", visible: true, required: true, locked: false },
] as const;

export const DEFAULT_TESTS = [
  {
    slug: "8-9",
    name: "8–9-cu siniflər",
    gradeGroup: "8-9",
    description: "5 modul · 36 maraq kartı, 5 düşüncə oyunu, macəra, dəyər turniri, fənn bazarı.",
    price: "29.00",
    promoPrice: "19.00",
    sortOrder: 1,
  },
  {
    slug: "10-11",
    name: "10–11-ci siniflər",
    gradeGroup: "10-11",
    description: "5 modul · daha çətin tapşırıqlar, daha qısa vaxt, universitet istiqamətləri.",
    price: "39.00",
    promoPrice: "29.00",
    sortOrder: 2,
  },
];

export const ALL_FIELDS_LABELS = Object.fromEntries(SETTING_FIELDS.map((f) => [f.key, f.label]));
