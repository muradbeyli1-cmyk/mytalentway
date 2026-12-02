export const SECTIONS = [
  { id: "dashboard", icon: "📊", label: "Əsas" },
  { id: "tests", icon: "🎯", label: "Testlər" },
  { id: "reports", icon: "📈", label: "Hesabatlar" },
  { id: "banners", icon: "🖼", label: "Bannerlər" },
  { id: "users", icon: "👥", label: "İstifadəçilər" },
  { id: "fields", icon: "📝", label: "Qeydiyyat sahələri" },
  { id: "schools", icon: "🏫", label: "Məktəblər" },
  { id: "deleted", icon: "🗑", label: "Silinmiş hesablar" },
  { id: "contact", icon: "📞", label: "Əlaqə" },
  { id: "inbox", icon: "✉️", label: "Mesaj qutusu" },
  { id: "gateways", icon: "💳", label: "Ödəniş Şlüzləri" },
  { id: "settings", icon: "⚙️", label: "Sazlamalar" },
  { id: "pages", icon: "📄", label: "Səhifələr" },
  { id: "logs", icon: "📜", label: "Loqlar" },
  { id: "staff", icon: "🛡️", label: "İşçilər və rollar" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];
