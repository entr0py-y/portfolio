/**
 * Touch-device circle transition.
 *
 * On phones, view-transition snapshots cover the area under the browser's
 * address bar, so a clip-path circle at the tap's clientX/clientY appears
 * shifted upward, and animating clip-path on a full-page snapshot is janky.
 * This instead grows a solid, position: fixed circle (same coordinate space
 * as the tap) using a GPU-only transform.
 */

export function isTouchDevice() {
  return window.matchMedia("(pointer: coarse)").matches;
}

export function growCircle(x: number, y: number, color: string, duration = 650) {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const radius = Math.hypot(Math.max(x, w - x), Math.max(y, h - y));
  const overlay = document.createElement("div");
  Object.assign(overlay.style, {
    position: "fixed",
    left: `${x - radius}px`,
    top: `${y - radius}px`,
    width: `${radius * 2}px`,
    height: `${radius * 2}px`,
    borderRadius: "50%",
    background: color,
    pointerEvents: "none",
    zIndex: "2147483647",
    transform: "scale(0)",
    willChange: "transform, opacity",
  });
  document.body.appendChild(overlay);

  const animation = overlay.animate(
    [{ transform: "scale(0)" }, { transform: "scale(1)" }],
    { duration, easing: "cubic-bezier(0.65, 0, 0.35, 1)", fill: "forwards" }
  );

  return { overlay, finished: animation.finished.then(() => undefined) };
}

/** Wait two frames so the DOM change underneath is painted, then fade out and remove. */
export function fadeOutCircle(overlay: HTMLElement, duration = 300): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        overlay
          .animate([{ opacity: 1 }, { opacity: 0 }], { duration, easing: "ease-out", fill: "forwards" })
          .finished.then(() => {
            overlay.remove();
            resolve();
          });
      });
    });
  });
}
