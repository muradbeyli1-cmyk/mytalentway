import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import PwaRegister from "@/components/PwaRegister";
import VisitTracker from "@/components/VisitTracker";

export const metadata: Metadata = {
  title: "MyTalentWay — Oyun əsaslı peşəyönümü testi",
  description: "8–11-ci sinif şagirdləri üçün mini oyunlar vasitəsilə maraq, bacarıq və dəyərlərə uyğun peşə istiqaməti.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="az">
      <body className="bg-slate-50 text-slate-900 antialiased">
        <PwaRegister />
        <VisitTracker />
        {children}
      </body>
    </html>
  );
}
