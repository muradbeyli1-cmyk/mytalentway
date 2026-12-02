"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function VisitTracker() {
  const path = usePathname();
  useEffect(() => {
    if (path.startsWith("/admin")) return;
    let id = localStorage.getItem("tw_vid");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("tw_vid", id);
    }
    fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitorId: id, path }),
    }).catch(() => {});
  }, [path]);
  return null;
}
