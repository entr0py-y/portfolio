"use client";

import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import PageShell from "@/components/PageShell";
import { sketches } from "@/lib/content";

export default function SketchingPage() {
  const [selectedSketch, setSelectedSketch] = useState<number | null>(null);
  const openSketch = (i: number) => {
    setSelectedSketch(i);
  };

  // Close lightbox on Escape key
  useEffect(() => {
    if (selectedSketch === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedSketch(null);
      if (e.key === "ArrowRight") setSelectedSketch((i) => (i === null ? i : (i + 1) % sketches.length));
      if (e.key === "ArrowLeft") setSelectedSketch((i) => (i === null ? i : (i - 1 + sketches.length) % sketches.length));
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedSketch]);

  return (
    <PageShell page="/sketch" maxWidth="max-w-[1200px]">
      <div className="fade-in fade-in-delay-2" style={{ fontFamily: "var(--font-body)" }}>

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

      {selectedSketch !== null &&
        createPortal(
          <Lightbox
            index={selectedSketch}
            onClose={() => setSelectedSketch(null)}
            onStep={(d) => setSelectedSketch((i) => (i === null ? i : (i + d + sketches.length) % sketches.length))}
          />,
          document.body
        )}
    </PageShell>
  );
}

function Lightbox({ index, onClose, onStep }: { index: number; onClose: () => void; onStep: (d: number) => void }) {
  const touch = useRef<{ x: number; y: number } | null>(null);

  // Lock the page behind while open; pad for the scrollbar so nothing shifts.
  useEffect(() => {
    const { body, documentElement: html } = document;
    const gap = window.innerWidth - html.clientWidth;
    const prev = { overflow: body.style.overflow, pad: body.style.paddingRight, html: html.style.overflow };
    body.style.overflow = "hidden";
    html.style.overflow = "hidden";
    if (gap > 0) body.style.paddingRight = `${gap}px`;
    return () => {
      body.style.overflow = prev.overflow;
      body.style.paddingRight = prev.pad;
      html.style.overflow = prev.html;
    };
  }, []);

  const sketch = sketches[index];

  return (
    <div
      className="sketch-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Sketch ${index + 1} of ${sketches.length}`}
      onClick={onClose}
      onTouchStart={(e) => {
        const t = e.touches[0];
        touch.current = { x: t.clientX, y: t.clientY };
      }}
      onTouchEnd={(e) => {
        const start = touch.current;
        touch.current = null;
        if (!start) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - start.x;
        const dy = t.clientY - start.y;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) onStep(dx < 0 ? 1 : -1);
        else if (dy > 90 && Math.abs(dy) > Math.abs(dx) * 1.4) onClose();
      }}
    >
      <button type="button" className="lb-close" onClick={onClose} aria-label="Back to sketches">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className="w-[18px] h-[18px]">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>

      <div className="lb-stage" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="lb-btn max-[640px]:hidden" aria-label="Previous sketch" onClick={() => onStep(-1)}>
          ←
        </button>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={index}
          src={sketch.src}
          alt={`Sketch ${index + 1}`}
          width={sketch.width}
          height={sketch.height}
          draggable={false}
          className="lb-img"
        />
        <button type="button" className="lb-btn max-[640px]:hidden" aria-label="Next sketch" onClick={() => onStep(1)}>
          →
        </button>
      </div>

      <div className="lb-meta mono" onClick={(e) => e.stopPropagation()}>
        <span>
          {String(index + 1).padStart(2, "0")} / {String(sketches.length).padStart(2, "0")}
        </span>
        <span className="max-[640px]:hidden">
          <span className="kbd">←</span> <span className="kbd">→</span> browse · <span className="kbd">esc</span> close
        </span>
        <span className="hidden max-[640px]:inline">swipe to browse</span>
      </div>
    </div>
  );
}
