"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const STORAGE_KEY = "prvis-grc-theme";

export default function ThemeSwitch() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  useEffect(() => {
    let preference: "dark" | "light" = "dark";
    try {
      preference = localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark";
    } catch { /* Storage may be unavailable in a restricted browser. */ }
    document.documentElement.dataset.theme = preference;
    setTheme(preference);
  }, []);

  function select(next: "dark" | "light") {
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* Page still switches. */ }
  }

  return (
    <div className="prvis-theme-switch" role="group" aria-label="Appearance">
      <button type="button" aria-label="Dark theme" aria-pressed={theme === "dark"} className={theme === "dark" ? "active" : ""} onClick={() => select("dark")}><Moon size={14} /> <span>Dark</span></button>
      <button type="button" aria-label="Light theme" aria-pressed={theme === "light"} className={theme === "light" ? "active" : ""} onClick={() => select("light")}><Sun size={14} /> <span>Light</span></button>
    </div>
  );
}
