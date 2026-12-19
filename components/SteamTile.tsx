"use client";

import { useEffect, useState } from "react";
import TransitionLink from "@/components/TransitionLink";
import { CellFoot, CellGo } from "@/components/BentoParts";
import { loadSteamData, peekSteamData } from "@/lib/steam-cache";

interface Game {
  appid: number;
  name: string;
  imageUrl: string;
  playtimeThisWeek?: number;
  playtimeTotal: number;
}
interface SteamData {
  totalGames: number;
  totalPlaytimeHours: number;
  recentlyPlayed: Game[];
}

// Steam's tall library art, for the tall desktop cell; the wide capsule is the fallback
const poster = (appid: number) =>
  `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appid}/library_600x900.jpg`;

const hrs = (h: number) => `${h < 10 ? h.toFixed(1) : Math.round(h)}h`;

export default function SteamTile() {
  // Real data only: while loading or on failure, the stats simply stay hidden.
  const [data, setData] = useState<SteamData | null>(() => {
    const c = peekSteamData();
    return c?.ok ? (c.data as SteamData) : null;
  });

  const [coverFailed, setCoverFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);

  useEffect(() => {
    if (data) return;
    let off = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const attempt = (n: number) => {
      loadSteamData().then((r) => {
        if (off) return;
        if (r.ok) {
          setData(r.data as SteamData);
        } else if (n < 4) {
          // Retry with a short backoff (about 1s, 2s, 4s) instead of staying empty
          timer = setTimeout(() => attempt(n + 1), 1000 * 2 ** n);
        }
      });
    };
    attempt(0);
    return () => {
      off = true;
      if (timer) clearTimeout(timer);
    };
  }, [data]);

  // Hidden from this tile on purpose
  const visible = (data?.recentlyPlayed ?? []).filter((g) => !/anima\s*engine/i.test(g.name));
  const [now, ...rest] = visible;

  return (
    <TransitionLink href="/play" className="cell cell-st">
      <div className="cell-face">
        <div className={`st-cover${now ? "" : " st-skeleton"}`}>
          {now &&
            (!coverFailed ? (
              <picture>
                {!posterFailed && <source media="(min-width: 641px)" srcSet={poster(now.appid)} />}
                <img
                  src={now.imageUrl}
                  alt=""
                  decoding="async"
                  onError={(e) =>
                    // The poster failed: fall back to the wide capsule. The capsule failed: show the name.
                    !posterFailed && e.currentTarget.currentSrc.includes("library_600x900")
                      ? setPosterFailed(true)
                      : setCoverFailed(true)
                  }
                />
              </picture>
            ) : (
              <span className="st-cover-fallback">{now.name}</span>
            ))}
          <span className="st-chip mono">{now ? "recent" : "steam"}</span>
          {now && (
            <div className="st-now">
              <div className="st-name">{now.name}</div>
              <div className="st-meta mono">
                {now.playtimeThisWeek ? `${hrs(now.playtimeThisWeek)} this week · ` : ""}
                {hrs(now.playtimeTotal)} total
              </div>
            </div>
          )}
        </div>

        {rest.length > 0 && (
          <ul className="st-rest">
            {rest.slice(0, 2).map((g) => (
              <li key={g.appid}>
                <span>{g.name}</span>
                <span className="mono">{hrs(g.playtimeTotal)}</span>
              </li>
            ))}
          </ul>
        )}

        <CellFoot
          title="Steam"
          jp="ゲーム"
          aside={
            data && (
              <>
                {data.totalGames} games
                <br />
                {data.totalPlaytimeHours}h played
              </>
            )
          }
        />
      </div>
      <CellGo />
    </TransitionLink>
  );
}
