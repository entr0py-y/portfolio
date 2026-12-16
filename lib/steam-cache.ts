// Session-wide cache for /api/steam so the preloader can fetch it on first
// visit and the /play page can render instantly from memory.

type SteamResult = { ok: true; data: unknown } | { ok: false };

let promise: Promise<SteamResult> | null = null;
let settled: SteamResult | null = null;

export function loadSteamData(): Promise<SteamResult> {
  if (!promise) {
    promise = fetch("/api/steam")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch Steam data");
        return res.json();
      })
      .then((data): SteamResult => ({ ok: true, data }))
      .catch((): SteamResult => ({ ok: false }))
      .then((result) => {
        if (result.ok) {
          settled = result;
        } else {
          // Do not keep a failure: the next caller retries the request.
          settled = null;
          promise = null;
        }
        return result;
      });
  }
  return promise;
}

/** Synchronously returns the cached result, or null if it hasn't arrived yet. */
export function peekSteamData(): SteamResult | null {
  return settled;
}
