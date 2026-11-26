"use client";

import { useEffect, useState, useCallback } from "react";
import { growCircle, fadeOutCircle, isTouchDevice } from "@/lib/circleOverlay";

export default function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const syncTheme = () => {
      const dark =
        document.documentElement.classList.contains("dark-mode") ||
        localStorage.getItem("theme") === "dark";
      setIsDark(dark);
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
    if (isAnimating) return;
    setIsAnimating(true);

    // Keyboard activation reports 0,0 — fall back to the button's center.
    let x = e.clientX;
    let y = e.clientY;
    if (!x && !y) {
      const r = e.currentTarget.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }

    // Set the click coordinates as CSS custom properties so the
    // CSS @keyframes vt-reveal animation uses the correct origin.
    document.documentElement.style.setProperty("--vt-x", `${x}px`);
    document.documentElement.style.setProperty("--vt-y", `${y}px`);

    const next = !isDark;

    const applyTheme = () => {
      setIsDark(next);
      if (next) {
        document.documentElement.classList.add("dark-mode");
        localStorage.setItem("theme", "dark");
      } else {
        document.documentElement.classList.remove("dark-mode");
        localStorage.setItem("theme", "light");
      }
    };

    const doc = document as unknown as {
      startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> };
    };

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouch = isTouchDevice();

    if (reducedMotion) {
      applyTheme();
      setIsAnimating(false);
      return;
    }

    if (isTouch) {
      // Mobile: view-transition snapshots include the area under the browser's
      // address bar, which shifts the circle origin upward, and animating
      // clip-path on a full-page snapshot is janky on phones. Instead, expand a
      // solid circle overlay (same coordinate space as the tap, GPU-only
      // transform), swap the theme while it covers the screen, then fade it out.
      const { overlay, finished } = growCircle(x, y, next ? "#121212" : "#fdfdfb");
      finished.then(() => {
        const root = document.documentElement;
        root.classList.add("no-transitions");
        applyTheme();
        fadeOutCircle(overlay).then(() => setIsAnimating(false));
        requestAnimationFrame(() => {
          requestAnimationFrame(() => root.classList.remove("no-transitions"));
        });
      });
      return;
    }

    if (doc.startViewTransition) {
      const transition = doc.startViewTransition(() => {
        applyTheme();
      });

      transition.finished.then(() => {
        setIsAnimating(false);
      });
    } else {
      applyTheme();
      setIsAnimating(false);
    }
  }, [isDark, isAnimating]);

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
