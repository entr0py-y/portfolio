/**
 * One circle reveal for both page navigation and the theme toggle.
 *
 * The browser snapshots the old page, `update` changes the DOM (route or theme),
 * and once `update` resolves the new state is revealed inside a circle growing
 * from the tap point. On phones the circle is smooth with a thin ring, animated in
 * CSS. On laptops and desktops it is pixelated: it is built from square cells, so its
 * edge is a staircase that grows one cell at a time. Each display frame the clips
 * are recomputed and handed to the snapshots through --vt-clip (new page) and
 * --vt-old-clip (old page), see globals.css. The border is the one-cell gap between
 * the two, where the tan background shows through: both clips live on the same
 * snapshot, so the border always sits exactly on the circle's edge.
 * Because the new snapshot is only taken after `update` resolves, the reveal never
 * shows a half-loaded page.
 */

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => Promise<void> | void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

const DURATION = 2000;
const CELL_DESKTOP = 14; // px per pixel of the reveal (laptops and desktops)

let running = false;

/** A CSS cubic-bezier timing curve, evaluated in JS. */
function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const bx = (s: number) => 3 * (1 - s) * (1 - s) * s * x1 + 3 * (1 - s) * s * s * x2 + s * s * s;
  const by = (s: number) => 3 * (1 - s) * (1 - s) * s * y1 + 3 * (1 - s) * s * s * y2 + s * s * s;
  return (t: number) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    let lo = 0;
    let hi = 1;
    for (let k = 0; k < 24; k++) {
      const mid = (lo + hi) / 2;
      if (bx(mid) < t) lo = mid;
      else hi = mid;
    }
    return by((lo + hi) / 2);
  };
}
// Moves from the very first frame (so the reveal answers the press at once) and
// still settles softly. The phone reveal in globals.css uses the same curve.
const ease = cubicBezier(0.2, 0.45, 0.3, 1);

/**
 * The outline of every cell whose centre lies inside a circle of radius `r` around
 * (cx, cy), as one closed staircase path in snapshot pixels. Cells sit on a grid
 * anchored at the top left of the snapshot, so the edge only moves when a cell
 * centre crosses it, one cell at a time.
 */
function pixelDisc(cx: number, cy: number, r: number, cell: number): string {
  if (r <= 0) return "M0 0Z"; // valid and empty: clips everything away
  const rows: [number, number, number][] = [];
  const jMin = Math.ceil((cy - r) / cell - 0.5);
  const jMax = Math.floor((cy + r) / cell - 0.5);
  for (let j = jMin; j <= jMax; j++) {
    const dy = (j + 0.5) * cell - cy;
    if (dy * dy > r * r) continue;
    const half = Math.sqrt(r * r - dy * dy);
    const iMin = Math.ceil((cx - half) / cell - 0.5);
    const iMax = Math.floor((cx + half) / cell - 0.5);
    if (iMin > iMax) continue;
    rows.push([j, iMin, iMax]);
  }
  if (!rows.length) return "M0 0Z";
  const right: string[] = [];
  const left: string[] = [];
  for (const [j, a, b] of rows) {
    const top = j * cell;
    const bottom = (j + 1) * cell;
    right.push(`${(b + 1) * cell} ${top}`, `${(b + 1) * cell} ${bottom}`);
    left.unshift(`${a * cell} ${bottom}`, `${a * cell} ${top}`);
  }
  return `M${right.join(" L")} L${left.join(" L")}Z`;
}

export function canAnimateCircle() {
  const doc = document as ViewTransitionDoc;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return !!doc.startViewTransition && !reduced && !running;
}

function isIOS() {
  return (
    /iP(hone|ad|od)/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  );
}

/**
 * On Chrome for Android the snapshot area starts at the top of the screen, under the
 * address bar, while taps are measured from below it. Shift the origin down by the
 * bar's height (large viewport minus visible viewport) so the circle grows from the
 * finger. iOS Safari keeps its bar at the bottom, so no shift there.
 */
function addressBarOffset() {
  if (!window.matchMedia("(pointer: coarse)").matches || isIOS()) return 0;
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;top:0;left:0;width:0;height:100lvh;visibility:hidden;pointer-events:none";
  document.body.appendChild(probe);
  const large = probe.offsetHeight;
  probe.remove();
  return large ? Math.max(0, large - window.innerHeight) : 0;
}

export function runCircleTransition(
  x: number,
  y: number,
  update: () => Promise<void> | void,
  { ring: withRing = true }: { ring?: boolean } = {}
): Promise<void> {
  const doc = document as ViewTransitionDoc;
  const root = document.documentElement;

  if (!canAnimateCircle()) {
    return Promise.resolve(update());
  }

  const bar = addressBarOffset();
  const oy = y + bar;
  const w = window.innerWidth;
  const h = window.innerHeight + bar;
  const phone = w <= 768;

  running = true;

  const startTransition = (before?: () => void) =>
    doc.startViewTransition!(async () => {
      // Set here, after the old page was captured, so it costs no extra restyle
      // before the press is handled. Colour transitions on links and buttons would
      // otherwise play inside the new snapshot and look like a second, mismatched fade.
      root.classList.add("no-transitions");
      await update();
      before?.();
    });

  const done = (transition: { finished: Promise<void> }, cleanup: () => void) =>
    transition.finished
      .catch(() => undefined)
      .finally(() => {
        cleanup();
        running = false;
        root.classList.remove("no-transitions");
      });

  // Phones: a smooth circle with a thin ring at its edge (black in light mode,
  // off-white in dark), animated in CSS (see `html.vt-smooth` in globals.css).
  if (phone) {
    const radius = Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(oy, h - oy))) + 2;
    root.style.setProperty("--vt-x", `${x}px`);
    root.style.setProperty("--vt-y", `${oy}px`);
    root.style.setProperty("--vt-r", `${radius}px`);
    // The ring layer is positioned like the page itself, so it uses the raw tap point.
    root.style.setProperty("--vt-ry", `${y}px`);
    root.classList.add("vt-smooth");

    // An empty full-screen element that exists only in the new state: it gives the
    // ring its own layer (::view-transition-new(vt-ring)) above the page.
    const ring = document.createElement("div");
    ring.setAttribute("aria-hidden", "true");
    ring.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:-1;view-transition-name:vt-ring";

    const transition = startTransition(() => {
      if (withRing) document.body.appendChild(ring);
    });
    return done(transition, () => {
      ring.remove();
      root.classList.remove("vt-smooth");
    });
  }

  // Laptops and desktops: the pixel circle with a tan border.
  // Cell size in CSS pixels, chosen so that one cell is a whole number of device
  // pixels. Cell edges then land exactly on the screen's pixel grid: no blurred
  // half-pixel edges, and the staircase stays crisp on any screen density.
  const dpr = window.devicePixelRatio || 1;
  const cell = Math.round(CELL_DESKTOP * dpr) / dpr;
  // Reaches the farthest corner, plus a cell of margin.
  const radius = Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(oy, h - oy))) + cell;

  const disc = (r: number) => pixelDisc(x, oy, r, cell);
  // A rectangle far bigger than any screen: with even-odd filling, this plus a disc
  // is "everything except the disc".
  const everywhere = "M-99999 -99999H99999V99999H-99999Z";
  const border = withRing ? cell : 0;

  const transition = startTransition();

  let raf = 0;
  transition.ready
    .then(() => {
      const t0 = performance.now();
      // requestAnimationFrame runs again once the transition's animation phase has
      // started, so each step lands on a real display frame (60 or 120 Hz).
      const frame = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - t0) / DURATION));
        if (t >= 1) {
          root.style.setProperty("--vt-clip", "inset(0)");
          root.style.setProperty("--vt-old-clip", "inset(0)");
          return;
        }
        const r = radius * ease(t);
        // New page inside, old page outside, a one-cell gap between (the border).
        root.style.setProperty("--vt-clip", `path("${disc(r - border)}")`);
        if (border) root.style.setProperty("--vt-old-clip", `path(evenodd, "${everywhere} ${disc(r)}")`);
        raf = requestAnimationFrame(frame);
      };
      frame(performance.now());
    })
    .catch(() => undefined);

  return done(transition, () => {
    cancelAnimationFrame(raf);
    root.style.removeProperty("--vt-clip");
    root.style.removeProperty("--vt-old-clip");
  });
}
