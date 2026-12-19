/**
 * One circle reveal for both page navigation and the theme toggle.
 *
 * The browser snapshots the old page, `update` changes the DOM (route or theme),
 * and once `update` resolves the new state is revealed inside a circle growing
 * from the tap point. On phones the circle is smooth with a thin ring. On laptops
 * and desktops it is pixelated: it is built from square cells, so its edge is a
 * staircase that grows one cell at a time. The clips are animated on the two
 * snapshots directly (new page inside a disc, old page outside it); see globals.css
 * for the fallback through --vt-clip and --vt-old-clip. The border is the gap between the two,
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

/**
 * A round disc of radius `r` around (cx, cy), as a path in snapshot pixels. The
 * path has the same commands for every radius, zero included, so the browser can
 * interpolate between two of them: that is what lets the phone reveal run as one
 * declarative animation.
 */
function smoothDisc(cx: number, cy: number, r: number): string {
  const R = Math.max(0, r);
  return `M${cx - R} ${cy}A${R} ${R} 0 1 0 ${cx + R} ${cy}A${R} ${R} 0 1 0 ${cx - R} ${cy}Z`;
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

// How far below the top of the screen the page's viewport starts, from the last
// press (screenY - clientY). With Chrome's address bar at the top and showing, this
// includes the bar; with the bar at the bottom it is only the status bar.
let viewportTopOnScreen: number | null = null;
if (typeof document !== "undefined") {
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (e.pointerType === "touch") viewportTopOnScreen = e.screenY - e.clientY;
    },
    { passive: true, capture: true }
  );
}

let largeViewport = { width: 0, height: 0 };
/** 100lvh in px, measured once per screen width (it only changes on rotation). */
function largeViewportHeight() {
  if (largeViewport.width !== window.innerWidth) {
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;top:0;left:0;width:0;height:100lvh;visibility:hidden;pointer-events:none";
    document.body.appendChild(probe);
    largeViewport = { width: window.innerWidth, height: probe.offsetHeight };
    probe.remove();
  }
  return largeViewport.height;
}

/**
 * On Chrome for Android the snapshot area also covers the address bar, while taps
 * are measured from the top of the page. With the bar at the top and showing, the
 * snapshot starts above the page, so the origin moves down by the bar's height
 * (large viewport minus visible viewport). With the bar at the bottom (a Chrome
 * setting) or hidden, nothing moves. iOS Safari keeps its bar at the bottom.
 */
function addressBarOffset() {
  if (!window.matchMedia("(pointer: coarse)").matches || isIOS()) return 0;
  const large = largeViewportHeight();
  const bar = large ? Math.max(0, large - window.innerHeight) : 0;
  if (!bar) return 0;
  // Bar at the top: the viewport starts at least a bar's height down the screen.
  // At the bottom it starts right under the status bar, which is shorter than the
  // bar. Browsers that report no screen position keep the top-bar default.
  if (viewportTopOnScreen && viewportTopOnScreen > 0 && viewportTopOnScreen < bar) return 0;
  return bar;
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

  const NEW = "::view-transition-new(root)";
  const OLD = "::view-transition-old(root)";
  const EASE = "cubic-bezier(0.25, 0.1, 0.25, 1)"; // same curve as `ease` above
  // A rectangle far bigger than any screen: with even-odd filling, this plus a disc
  // is "everything except the disc".
  const everywhere = "M-99999 -99999H99999V99999H-99999Z";

  // The clips are animated on the snapshots themselves (Web Animations with a
  // pseudoElement), never through a style on <html>: a style change on <html>
  // makes the browser restyle the whole page every frame, which is what made
  // phones drop frames. This touches only the two snapshots.
  const animations: Animation[] = [];
  const clipAnimation = (pseudoElement: string, from: string, to: string, easing: string) => {
    const animation = root.animate([{ clipPath: from }, { clipPath: to }], {
      duration: DURATION,
      easing,
      fill: "forwards",
      pseudoElement,
    });
    animations.push(animation);
    return animation;
  };
  const supportsPseudoAnimation = (() => {
    try {
      return typeof root.animate === "function" && "pseudoElement" in KeyframeEffect.prototype;
    } catch {
      return false;
    }
  })();

  let radius: number;
  let raf = 0;
  let onReady: () => void;
  if (phone) {
    // Phones: a smooth circle with a thin ring on its edge, black in light mode and
    // off-white in dark (html.vt-smooth). New page inside a disc, old page outside a
    // disc `border` wider, so the ring is the gap between them and always sits exactly
    // on the edge. The paths interpolate, so the whole reveal is two declarative
    // animations that need no script while they run.
    const border = withRing ? 2 : 0;
    radius = Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(oy, h - oy))) + border + 2;
    root.classList.add("vt-smooth");
    const inner = (r: number) => `path("${smoothDisc(x, oy, r)}")`;
    const outer = (r: number) => `path(evenodd, "${everywhere} ${smoothDisc(x, oy, r)}")`;
    onReady = () => {
      if (supportsPseudoAnimation) {
        clipAnimation(NEW, inner(0), inner(radius - border), EASE);
        if (border) clipAnimation(OLD, outer(border), outer(radius), EASE);
        return;
      }
      // Older engines: the same reveal, stepped once per frame.
      const t0 = performance.now();
      const frame = (now: number) => {
        const e = ease(Math.min(1, (now - t0) / DURATION));
        const r = (radius - border) * e;
        root.style.setProperty("--vt-clip", inner(r));
        if (border) root.style.setProperty("--vt-old-clip", outer(r + border));
        if (e < 1) raf = requestAnimationFrame(frame);
      };
      frame(t0);
    };
  } else {
    // Laptops and desktops: the pixel circle with a tan border, one cell wide. Its
    // edge is a staircase whose shape changes as it grows, so it is recomputed each
    // display frame and handed to the snapshots' animations.
    // Cell size in CSS pixels, chosen so that one cell is a whole number of device
    // pixels. Cell edges then land exactly on the screen's pixel grid: no blurred
    // half-pixel edges, and the staircase stays crisp on any screen density.
    const dpr = window.devicePixelRatio || 1;
    const cell = Math.round(CELL_DESKTOP * dpr) / dpr;
    const border = withRing ? cell : 0;
    // Reaches the farthest corner, plus a cell of margin.
    radius = Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(oy, h - oy))) + cell;
    const disc = (r: number) => pixelDisc(x, oy, r, cell);
    onReady = () => {
      let setNew: (v: string) => void;
      let setOld: (v: string) => void;
      if (supportsPseudoAnimation) {
        const hold = (pseudo: string, v: string) => {
          const effect = clipAnimation(pseudo, v, v, "linear").effect as KeyframeEffect;
          return (next: string) => effect.setKeyframes([{ clipPath: next }, { clipPath: next }]);
        };
        setNew = hold(NEW, "inset(100%)");
        setOld = hold(OLD, "none");
      } else {
        setNew = (v) => root.style.setProperty("--vt-clip", v);
        setOld = (v) => root.style.setProperty("--vt-old-clip", v);
      }
      const t0 = performance.now();
      // requestAnimationFrame runs again once the transition's animation phase has
      // started, so each step lands on a real display frame (60 or 120 Hz).
      let last = "";
      const frame = (now: number) => {
        const t = Math.min(1, Math.max(0, (now - t0) / DURATION));
        if (t >= 1) {
          setNew("inset(0)");
          setOld("inset(0)");
          return;
        }
        const r = radius * ease(t);
        const next = disc(r - border);
        // The staircase only changes when a cell centre crosses the edge.
        if (next !== last) {
          last = next;
          // New page inside, old page outside, the border in the gap between.
          setNew(`path("${next}")`);
          if (border) setOld(`path(evenodd, "${everywhere} ${disc(r)}")`);
        }
        raf = requestAnimationFrame(frame);
      };
      frame(t0);
    };
  }

  const transition = startTransition();
  transition.ready.then(() => onReady()).catch(() => undefined);

  return done(transition, () => {
    cancelAnimationFrame(raf);
    animations.forEach((animation) => animation.cancel());
    root.style.removeProperty("--vt-clip");
    root.style.removeProperty("--vt-old-clip");
    root.classList.remove("vt-smooth");
  });
}
