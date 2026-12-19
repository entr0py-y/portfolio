/**
 * One circle reveal for both page navigation and the theme toggle.
 *
 * The browser snapshots the old page, `update` changes the DOM (route or theme),
 * and once `update` resolves the new state is revealed inside a circle growing
 * from the tap point. On phones the circle is smooth with a thin ring. On laptops
 * and desktops it is pixelated: it is built from square cells, so its edge is a
 * staircase that grows one cell at a time. Each display frame the clips
 * are recomputed and handed to the snapshots through --vt-clip (new page) and
 * --vt-old-clip (old page), see globals.css. The border is the gap between the two,
 * where the colour behind the snapshots shows through: both clips live on the same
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
// CSS `ease`: a gentle start and a long, slow finish. The phone reveal in
// globals.css uses the same curve.
const ease = cubicBezier(0.25, 0.1, 0.25, 1);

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

/** A round disc of radius `r` around (cx, cy), as a path in snapshot pixels. */
function smoothDisc(cx: number, cy: number, r: number): string {
  if (r <= 0) return "M0 0Z";
  return `M${cx - r} ${cy}A${r} ${r} 0 1 0 ${cx + r} ${cy}A${r} ${r} 0 1 0 ${cx - r} ${cy}Z`;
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

  const startTransition = () =>
    doc.startViewTransition!(async () => {
      // Set here, after the old page was captured, so it costs no extra restyle
      // before the press is handled. Colour transitions on links and buttons would
      // otherwise play inside the new snapshot and look like a second, mismatched fade.
      root.classList.add("no-transitions");
      await update();
    });

  const done = (transition: { finished: Promise<void> }, cleanup: () => void) =>
    transition.finished
      .catch(() => undefined)
      .finally(() => {
        cleanup();
        running = false;
        root.classList.remove("no-transitions");
      });

  // Phones get a smooth circle with a thin ring on its edge; laptops and desktops
  // get the pixel circle with a tan border. Both work the same way: each frame the
  // new page is clipped to a disc and the old page to everything outside a slightly
  // larger disc. The gap between the two clips is the ring, and the colour behind
  // the snapshots shows through it (see globals.css). Both clips live on the same
  // snapshot, so the ring always sits exactly on the circle's edge.
  let disc: (r: number) => string;
  let border: number;
  let radius: number;
  if (phone) {
    // Thin ring: black in light mode, off-white in dark (html.vt-smooth).
    border = withRing ? 2 : 0;
    radius = Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(oy, h - oy))) + border + 2;
    disc = (r) => smoothDisc(x, oy, r);
    root.classList.add("vt-smooth");
  } else {
    // Cell size in CSS pixels, chosen so that one cell is a whole number of device
    // pixels. Cell edges then land exactly on the screen's pixel grid: no blurred
    // half-pixel edges, and the staircase stays crisp on any screen density.
    const dpr = window.devicePixelRatio || 1;
    const cell = Math.round(CELL_DESKTOP * dpr) / dpr;
    border = withRing ? cell : 0;
    // Reaches the farthest corner, plus a cell of margin.
    radius = Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(oy, h - oy))) + cell;
    disc = (r) => pixelDisc(x, oy, r, cell);
  }
  // A rectangle far bigger than any screen: with even-odd filling, this plus a disc
  // is "everything except the disc".
  const everywhere = "M-99999 -99999H99999V99999H-99999Z";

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
        // New page inside, old page outside, the ring in the gap between.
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
    root.classList.remove("vt-smooth");
  });
}
