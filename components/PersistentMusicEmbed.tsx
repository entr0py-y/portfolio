"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  MUSIC_EMBED_HEIGHT as EMBED_HEIGHT,
  MUSIC_EMBED_SLOT_ID,
  MUSIC_EMBED_SRC as EMBED_SRC,
} from "@/lib/music-embed";
import { whenIdle } from "@/lib/idle";

// Parked off-screen but still rendered, so the player keeps loading.
const PARKED: Partial<CSSStyleDeclaration> = {
  position: "fixed",
  top: "0px",
  left: "-10000px",
  width: "600px",
  zIndex: "",
  pointerEvents: "none",
};

/**
 * The Apple Music player lives here for the whole session instead of inside
 * /listen. Re-parenting an iframe reloads it, so instead we keep it mounted
 * in the root layout and position it over the slot on /listen. It starts
 * loading in the background right after the first page load, so by the time
 * someone opens /listen it is already fully rendered.
 */
export default function PersistentMusicEmbed() {
  const pathname = usePathname();
  const onListen = pathname === "/listen";
  const [idleReady, setIdleReady] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Start loading after the first page has fully loaded (or immediately on /listen).
  useEffect(() => whenIdle(() => setIdleReady(true)), []);
  const shouldLoad = idleReady || onListen;

  // Pin the player over the slot on /listen; park it everywhere else.
  // Styles are written straight to the DOM (no React state) so the position
  // is correct in the very same commit the /listen page appears in, which is
  // what the view-transition snapshot captures.
  useLayoutEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const slot = onListen ? document.getElementById(MUSIC_EMBED_SLOT_ID) : null;

    const setInteractive = (on: boolean) => {
      wrapper.setAttribute("aria-hidden", on ? "false" : "true");
      iframeRef.current?.setAttribute("tabindex", on ? "0" : "-1");
    };

    if (!slot) {
      Object.assign(wrapper.style, PARKED);
      setInteractive(false);
      return;
    }

    const place = () => {
      const s = slot.getBoundingClientRect();
      const b = document.body.getBoundingClientRect();
      Object.assign(wrapper.style, {
        position: "absolute",
        top: `${s.top - b.top}px`,
        left: `${s.left - b.left}px`,
        width: `${s.width}px`,
        zIndex: "2",
        pointerEvents: "auto",
      });
    };
    place();
    setInteractive(true);

    const ro = new ResizeObserver(place);
    ro.observe(slot);
    ro.observe(document.body);
    window.addEventListener("resize", place);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [onListen, shouldLoad]);

  if (!shouldLoad) return null;

  return (
    <div
      ref={wrapperRef}
      aria-hidden
      style={{ position: "fixed", top: 0, left: -10000, width: 600, height: EMBED_HEIGHT, pointerEvents: "none" }}
    >
      <iframe
        ref={iframeRef}
        title="Apple Music playlist: Plastic Airbag"
        allow="autoplay *; encrypted-media *; fullscreen *; clipboard-write"
        height={EMBED_HEIGHT}
        tabIndex={-1}
        sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation"
        src={EMBED_SRC}
        className="w-full rounded-xl border-0"
        style={{ maxWidth: "100%", overflow: "hidden", background: "transparent" }}
      />
    </div>
  );
}
