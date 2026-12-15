"use client";

import { useState, useEffect } from "react";
import PageShell from "@/components/PageShell";
import { stopSwarm } from "@/components/swarm-rebuild";
import { sketches } from "@/lib/content";

export default function SketchingPage() {
  const [selectedSketch, setSelectedSketch] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const openSketch = (i: number) => {
    setSelectedSketch(i);
    stopSwarm(true);
  };

  // Close lightbox on Escape key
  useEffect(() => {
    if (selectedSketch === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedSketch(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedSketch]);

  return (
    <PageShell maxWidth="max-w-[1200px]">
      <div className="fade-in fade-in-delay-2" style={{ fontFamily: "var(--font-body)" }}>
        <p className="text-[13px] leading-[1.6] font-medium text-[var(--color-on-background)] mb-8">
          Random ideas, rough thoughts, unfinished things.
        </p>

        {/* Pinterest-style Masonry Grid */}
        <div className="columns-2 sm:columns-3 md:columns-4 gap-3.5 sm:gap-4 mb-12">
          {sketches.map((sketch, i) => (
            <div
              key={i}
              className="break-inside-avoid mb-3.5 sm:mb-4 cursor-pointer group"
              onClick={() => openSketch(i)}
            >
              <div className="relative rounded-2xl overflow-hidden bg-[var(--color-surface)] shadow-sm hover:shadow-md transition-all duration-300 ease-out">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={sketch.src}
                  alt={`Sketch ${i + 1}`}
                  width={sketch.width}
                  height={sketch.height}
                  style={{ aspectRatio: sketch.aspect }}
                  className="w-full h-auto block object-cover rounded-2xl transition-transform duration-300 ease-out group-hover:scale-[1.025]"
                  decoding="async"
                  loading="eager"
                />
                {/* Subtle Pinterest hover overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 dark:group-hover:bg-white/5 transition-colors duration-200 pointer-events-none rounded-2xl" />
              </div>
            </div>
          ))}
        </div>

        <p className="text-[12px] text-[var(--color-outline)] mt-6 italic">
          Consider following my{" "}
          <a
            href="https://www.instagram.com/sinofenvy0"
            target="_blank"
            rel="noopener noreferrer"
            className="interactive-word"
          >
            art page
          </a>
        </p>
      </div>

      {/* Maximized View Overlay */}
      {selectedSketch !== null && (
        <div
          className="fixed inset-0 z-[2147483648] bg-[var(--color-background)]/90 backdrop-blur-md flex flex-col items-center justify-center p-6 sm:p-10 sketch-lightbox cursor-zoom-out"
          style={{ fontFamily: "var(--font-body)" }}
          onClick={() => setSelectedSketch(null)}
        >
          {/* Back Button */}
          <button
            onClick={() => setSelectedSketch(null)}
            className="absolute top-6 right-6 sm:top-10 sm:right-10 flex items-center justify-center bg-transparent cursor-pointer text-[var(--color-on-background)] transition-opacity duration-200 hover:opacity-60 z-[2147483649]"
            aria-label="Back to sketches"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className="w-[18px] h-[18px]">
              <path d="M19 12H5" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </button>

          <div
            className="relative flex items-center justify-center cursor-default"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={sketches[selectedSketch].src}
              alt={`Sketch ${selectedSketch + 1}`}
              className="max-w-[92vw] max-h-[85vh] rounded-2xl border border-[var(--color-outline)]/20 shadow-2xl bg-[var(--color-surface)] object-contain"
            />
          </div>
        </div>
      )}
    </PageShell>
  );
}
