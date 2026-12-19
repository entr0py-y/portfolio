"use client";

import { useEffect, useRef, useState } from "react";
import { runCircleTransition } from "@/lib/circleTransition";

/**
 * The opening screen on a fresh visit to the home page: a thin loading bar that
 * fills as the page loads, then "moonshine / sunlight". The pick is revealed in a
 * circle growing from where the visitor tapped.
 *
 * It is shown only when the inline script in the layout put `gate` on <html>
 * (load of "/" with no pick yet this session), so it is in the first paint and the page never flashes.
 */

type Phase = "loading" | "choose" | "done";

const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function pageImagesReady(capMs: number) {
  const pending = Array.from(document.images)
    .filter((img) => !img.complete)
    .map(
      (img) =>
        new Promise<void>((resolve) => {
          img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        })
    );
  return Promise.race([Promise.all(pending).then(() => undefined), wait(capMs)]);
}

function windowLoaded() {
  if (document.readyState === "complete") return Promise.resolve();
  return new Promise<void>((resolve) => window.addEventListener("load", () => resolve(), { once: true }));
}

export default function ThemeGate() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [progress, setProgress] = useState(0);
  const picked = useRef(false);

  // Tells the layout's fallback the opener is working (if the app never starts, it drops the opener).
  useEffect(() => {
    (window as unknown as { __gateLive?: boolean }).__gateLive = true;
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    // Not a fresh home visit: CSS already hides the gate; nothing to run.
    if (!html.classList.contains("gate")) return;

    let cancelled = false;
    const started = performance.now();
    const step = (p: number) => !cancelled && setProgress((cur) => Math.max(cur, p));

    (async () => {
      step(30);
      await Promise.race([document.fonts?.ready ?? Promise.resolve(), wait(1500)]);
      step(60);
      await Promise.race([windowLoaded(), wait(2500)]);
      step(85);
      await pageImagesReady(1500);
      // Let the bar be seen even on a fast connection.
      const left = 700 - (performance.now() - started);
      if (left > 0) await wait(left);
      step(100);
      await wait(400);
      if (!cancelled) setPhase("choose");
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const pick = (dark: boolean, e: React.MouseEvent<HTMLButtonElement>) => {
    if (picked.current) return;
    picked.current = true;

    let x = e.clientX;
    let y = e.clientY;
    if (e.detail === 0) {
      const r = e.currentTarget.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }

    const html = document.documentElement;
    runCircleTransition(
      x,
      y,
      async () => {
        html.classList.toggle("dark-mode", dark);
        try {
          localStorage.setItem("theme", dark ? "dark" : "light");
          // Once per session: reloads and later visits in this tab skip the opener.
          sessionStorage.setItem("theme-picked", "1");
        } catch {
          // private mode: the choice just won't be remembered
        }
        html.classList.remove("gate");
        window.dispatchEvent(new Event("themechange"));
        // One tick for React to render the toggle icon for the new theme. The new
        // page stays live inside the circle, so nothing longer is needed.
        await wait(0);
      },
      { ring: false }
    ).finally(() => setPhase("done"));
  };

  if (phase === "done") return null;

  return (
    <div id="theme-gate" role="dialog" aria-modal="true" aria-label="Choose a theme">
      {phase === "loading" ? (
        <div className="tg-bar" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="tg-fill" style={{ width: `${progress}%` }} />
        </div>
      ) : (
        <div className="tg-choice">
          <div className="tg-row">
            <button type="button" className="tg-opt" onClick={(e) => pick(true, e)}>
              moonshine
            </button>
            <span className="tg-sep" aria-hidden="true">
              /
            </span>
            <button type="button" className="tg-opt" onClick={(e) => pick(false, e)}>
              sunlight
            </button>
          </div>
          <p className="tg-hint">don&apos;t worry, you can change it later</p>
        </div>
      )}
    </div>
  );
}
