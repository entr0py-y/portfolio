/**
 * One circle reveal for both page navigation and the theme toggle.
 *
 * The browser snapshots the old page, `update` changes the DOM (route or theme),
 * and once `update` resolves the new state is revealed inside a circle growing
 * from the tap point (see ::view-transition rules in globals.css). Because the
 * new snapshot is only taken after `update` resolves, the reveal never shows a
 * half-loaded page.
 */

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => Promise<void> | void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

let running = false;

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

  const oy = y + addressBarOffset();
  const w = window.innerWidth;
  const h = window.innerHeight + addressBarOffset();
  const radius = Math.ceil(Math.hypot(Math.max(x, w - x), Math.max(oy, h - oy))) + 2;

  root.style.setProperty("--vt-x", `${x}px`);
  root.style.setProperty("--vt-y", `${oy}px`);
  root.style.setProperty("--vt-r", `${radius}px`);
  // The ring layer is positioned like the page itself, so it uses the raw tap point.
  root.style.setProperty("--vt-ry", `${y}px`);

  running = true;
  // Colour transitions on links and buttons would otherwise play inside the new
  // snapshot and look like a second, mismatched fade.
  root.classList.add("no-transitions");

  // An empty full-screen element that exists only in the new state: it gives the
  // ring its own layer (::view-transition-new(vt-ring)) above the page.
  const ring = document.createElement("div");
  ring.setAttribute("aria-hidden", "true");
  ring.style.cssText =
    "position:fixed;inset:0;pointer-events:none;z-index:-1;view-transition-name:vt-ring";

  const transition = doc.startViewTransition!(async () => {
    await update();
    if (withRing) document.body.appendChild(ring);
  });

  return transition.finished
    .catch(() => undefined)
    .finally(() => {
      ring.remove();
      running = false;
      root.classList.remove("no-transitions");
    });
}
