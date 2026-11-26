"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { gearCategories, sketches } from "@/lib/content";
import { whenIdle } from "@/lib/idle";
import { loadSteamData } from "@/lib/steam-cache";

const ROUTES = ["/", "/projects", "/work", "/sketch", "/play", "/gear", "/listen"];

const STATIC_IMAGES = [
  // Background characters swapped in per page
  "/character.png",
  "/listen.png",
  "/work.png",
  "/signature.png",
  // Gear
  "/gear/setup.jpg",
  ...gearCategories.flatMap((c) => c.items.map((i) => i.image)),
  // Sketches
  ...sketches.map((s) => s.src),
];

// Keep references so the browser doesn't drop the in-flight requests.
const held: HTMLImageElement[] = [];
let started = false;

function preloadImage(src: string) {
  const img = new Image();
  img.decoding = "async";
  img.fetchPriority = "low";
  img.src = src;
  held.push(img);
}

/**
 * Warms every page of the site in the background right after the first
 * page finishes loading: route code + data, every image, and the Steam
 * data for /play. (The Apple Music player is handled by PersistentMusicEmbed.)
 */
export default function Preloader() {
  const router = useRouter();

  useEffect(() => {
    if (started) return;
    return whenIdle(() => {
      if (started) return;
      started = true;

      // 1. Route code + RSC payloads.
      for (const route of ROUTES) {
        router.prefetch(route);
        // Prefetching is a no-op in `next dev`; request each page once so the
        // dev server compiles it now instead of on first click.
        if (process.env.NODE_ENV === "development") {
          fetch(route).catch(() => {});
        }
      }

      // 2. Steam data, then the game art the /play page shows first.
      loadSteamData().then((result) => {
        if (!result.ok) return;
        const d = result.data as {
          recentlyPlayed?: { imageUrl?: string }[];
          library?: { imageUrl?: string }[];
        };
        [...(d.recentlyPlayed ?? []).slice(0, 3), ...(d.library ?? []).slice(0, 10)]
          .map((g) => g.imageUrl)
          .filter((u): u is string => !!u)
          .forEach(preloadImage);
      });

      // 3. Every local image on the site.
      STATIC_IMAGES.forEach(preloadImage);
    });
  }, [router]);

  return null;
}
