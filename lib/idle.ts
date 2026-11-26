// Runs `cb` once the initial page has fully loaded and the browser is idle,
// so background preloading never competes with the first paint.
export function whenIdle(cb: () => void): () => void {
  let cancelled = false;
  const fire = () => {
    if (!cancelled) cb();
  };
  const schedule = () => {
    const ric = (window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    }).requestIdleCallback;
    if (ric) ric(fire, { timeout: 2000 });
    else setTimeout(fire, 200);
  };
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
  return () => {
    cancelled = true;
    window.removeEventListener("load", schedule);
  };
}
