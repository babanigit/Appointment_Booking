"use client";

import { useEffect, useSyncExternalStore } from "react";

function readTheme() {
  return localStorage.getItem("slotly-theme") === "dark" ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  window.addEventListener("slotly-theme-change", onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener("slotly-theme-change", onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "light");
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  const toggleTheme = () => {
    localStorage.setItem("slotly-theme", theme === "dark" ? "light" : "dark");
    window.dispatchEvent(new Event("slotly-theme-change"));
  };
  return { theme, toggleTheme };
}
