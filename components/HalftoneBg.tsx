"use client";

import { useEffect, useRef } from "react";

/**
 * A pixel halftone behind every page: a straight grid of rounded squares whose size follows a
 * soft field, heaviest down the right side (top-right corner and behind the
 * background character, who is masked out so she stands in front of it), fading
 * to nothing where the text sits. Drawn once (and again only when the
 * screen size changes), so it costs nothing while scrolling or animating.
 * Squares use the site's highlight tan at a random strength per cell, the same
 * levels as the GitHub tile's grid. The randomness is seeded by position, so the
 * pattern is the same on every visit and on resize. CSS sets how strong the whole
 * layer is; the tan is read from the theme and redrawn when the theme switches.
 */

const SPACING = 13; // px between square centres (phones only; hidden on laptops)
// Same strengths as the GitHub tile (GH_LEVELS in app/page.tsx); 0 = empty cell.
const LEVELS = [0, 0.18, 0.36, 0.6, 0.95];

/** Stable pseudo-random number in [0, 1) for a grid cell. */
function rand(i: number, j: number) {
  let h = (i * 374761393 + j * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

const smooth = (t: number) => {
  const c = Math.min(1, Math.max(0, t));
  return c * c * (3 - 2 * c);
};

function field(x: number, y: number, w: number, h: number) {
  const span = Math.max(w, h);
  // Big bloom from the top-right corner.
  const a = 1 - Math.hypot(w - x, y) / (span * 0.62);
  // Another from the bottom-right, behind the background character.
  const b = (1 - Math.hypot(w - x, h - y) / (span * 0.5)) * 0.9;
  // Slow ripple so the edge of each bloom isn't a perfect circle.
  const ripple = 0.07 * Math.sin(x / 90 + y / 140) + 0.05 * Math.sin(y / 70 - x / 210);
  return smooth(Math.max(a, b) + ripple);
}

function draw(canvas: HTMLCanvasElement) {
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  // Laptops get no squares: skip the work entirely there.
  if (!w || !h || w > 768) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const maxSize = SPACING - 3; // leave at least a 3px gutter at full size
  const paths = LEVELS.map(() => new Path2D());
  // Rounded corners need Safari 16+; older iPhones get plain squares.
  const rounded = typeof Path2D.prototype.roundRect === "function";

  for (let j = 0, y = SPACING / 2; y < h + SPACING; j++, y += SPACING) {
    for (let i = 0, x = SPACING / 2; x < w + SPACING; i++, x += SPACING) {
      // Whole-pixel sizes keep the squares crisp, like pixels on a screen.
      const size = Math.round(maxSize * field(x, y, w, h));
      if (size < 2) continue;
      const left = Math.round(x - size / 2);
      const top = Math.round(y - size / 2);
      const level = Math.floor(rand(i, j) * LEVELS.length);
      if (level === 0) continue;
      if (rounded) paths[level].roundRect(left, top, size, size, Math.max(0.5, size * 0.28));
      else paths[level].rect(left, top, size, size);
    }
  }
  ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--color-highlight").trim() || "#aa8970";
  paths.forEach((path, k) => {
    if (!k) return;
    ctx.globalAlpha = LEVELS[k];
    ctx.fill(path);
  });
  ctx.globalAlpha = 1;
}

export default function HalftoneBg() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let size = "";
    let timer = 0;
    const redraw = () => {
      const dark = document.documentElement.classList.contains("dark-mode");
      const next = `${canvas.clientWidth}x${canvas.clientHeight}:${dark}`;
      if (next === size) return; // e.g. a phone's address bar moving: same canvas
      size = next;
      draw(canvas);
    };
    redraw();
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(redraw, 150);
    };
    window.addEventListener("resize", onResize);
    // Theme switch: redraw right away (before the circle reveal snapshots the page).
    const themeObserver = new MutationObserver(redraw);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      themeObserver.disconnect();
      window.removeEventListener("resize", onResize);
      window.clearTimeout(timer);
    };
  }, []);

  return <canvas ref={ref} className="halftone-bg" aria-hidden="true" />;
}
