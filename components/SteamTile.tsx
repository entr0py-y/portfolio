"use client";

import { useEffect, useState } from "react";
import TransitionLink from "@/components/TransitionLink";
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

const hrs = (h: number) => `${h < 10 ? h.toFixed(1) : Math.round(h)}h`;

export default function SteamTile() {
  // Real data only: while loading or on failure, the stats simply stay hidden.
  const [data, setData] = useState<SteamData | null>(() => {
    const c = peekSteamData();
    return c?.ok ? (c.data as SteamData) : null;
  });

  const [coverFailed, setCoverFailed] = useState(false);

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
    <TransitionLink href="/play" className="tile tile-flat tile-st">
      <div className="st-head">
        <span className="st-live">
          {now ? "recent" : "steam"}
        </span>
        {data && (
          <span className="mono">
            {data.totalGames} games · {data.totalPlaytimeHours}h
          </span>
        )}
      </div>

      <div className="st-main">
        {now ? (
          <>
            <div className="st-cover">
              {!coverFailed ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={now.imageUrl} alt="" decoding="async" onError={() => setCoverFailed(true)} />
              ) : (
                <span className="st-cover-fallback">{now.name}</span>
              )}
            </div>
            <div className="st-name">{now.name}</div>
            <div className="st-meta mono">
              {now.playtimeThisWeek ? `${hrs(now.playtimeThisWeek)} this week · ` : ""}
              {hrs(now.playtimeTotal)} total
            </div>
            <ul className="st-rest">
              {rest.slice(0, 2).map((g) => (
                <li key={g.appid}>
                  <span>{g.name}</span>
                  <span className="mono">{hrs(g.playtimeTotal)}</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <div className="st-cover st-skeleton" />
        )}
      </div>

      <div className="tile-body">
        <div>
          <div className="tile-title">Steam</div>
          <div className="tile-jp">ゲーム</div>
        </div>
      </div>
    </TransitionLink>
  );
}
