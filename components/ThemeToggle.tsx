"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { flushSync } from "react-dom";
import { runCircleTransition } from "@/lib/circleTransition";

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  const busy = useRef(false);

  useEffect(() => {
    const syncTheme = () => {
      // The class on <html> is the single source of truth.
      setIsDark(document.documentElement.classList.contains("dark-mode"));
    };

    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    window.addEventListener("themechange", syncTheme);
    window.addEventListener("storage", syncTheme);

    return () => {
      observer.disconnect();
      window.removeEventListener("themechange", syncTheme);
      window.removeEventListener("storage", syncTheme);
    };
  }, []);

  const toggle = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    if (busy.current) return;
    busy.current = true;

    // Keyboard activation reports 0,0: grow from the button's centre instead.
    let x = e.clientX;
    let y = e.clientY;
    if (!x && !y) {
      const r = e.currentTarget.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }

    const root = document.documentElement;
    const next = !root.classList.contains("dark-mode");

    runCircleTransition(x, y, () => {
      root.classList.toggle("dark-mode", next);
      localStorage.setItem("theme", next ? "dark" : "light");
      // Render the new icon now so it is part of the revealed snapshot.
      flushSync(() => setIsDark(next));
      window.dispatchEvent(new Event("themechange"));
    }, { ring: false }).finally(() => {
      busy.current = false;
    });
  }, []);

  return (
    <button
      onClick={toggle}
      className="flex items-center gap-2 bg-transparent cursor-pointer text-[var(--color-on-background)] transition-opacity duration-200 hover:opacity-60"
      aria-label="Toggle theme"
    >
      {isDark ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className="w-[17px] h-[17px]">
          <circle cx="12" cy="12" r="4" />
          <line x1="12" y1="2" x2="12" y2="4" />
          <line x1="12" y1="20" x2="12" y2="22" />
          <line x1="4.93" y1="4.93" x2="6.34" y2="6.34" />
          <line x1="17.66" y1="17.66" x2="19.07" y2="19.07" />
          <line x1="2" y1="12" x2="4" y2="12" />
          <line x1="20" y1="12" x2="22" y2="12" />
          <line x1="4.93" y1="19.07" x2="6.34" y2="17.66" />
          <line x1="17.66" y1="6.34" x2="19.07" y2="4.93" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className="w-[17px] h-[17px]">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      )}
    </button>
  );
}
