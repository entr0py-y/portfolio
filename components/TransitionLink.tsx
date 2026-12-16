"use client";

import Link, { LinkProps } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useCallback, useEffect } from "react";
import { canAnimateCircle, runCircleTransition } from "@/lib/circleTransition";

interface TransitionLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps>, LinkProps {
  children: React.ReactNode;
  href: string;
  className?: string;
}

// Store the last interaction coordinates globally.
// pointerdown fires before click and always has correct coordinates (mouse + touch).
let lastX = 0;
let lastY = 0;
let listenerAttached = false;

// Resolver for the in-flight navigation's view transition. It is called once the
// new route has committed, which tells the browser to snapshot the new page and
// start the circle reveal.
let pendingResolve: (() => void) | null = null;

function finishPending() {
  const resolve = pendingResolve;
  pendingResolve = null;
  resolve?.();
}

function ensureListeners() {
  if (listenerAttached || typeof window === "undefined") return;
  listenerAttached = true;
  document.addEventListener("pointerdown", (e) => {
    lastX = e.clientX;
    lastY = e.clientY;
  }, { passive: true });
}

/**
 * Resolves once the page that just rendered has its fonts and images ready, so the
 * circle reveals finished content instead of a page that is still loading.
 * Capped so a slow image can never freeze navigation.
 */
export function waitForPageReady(capMs = 1500): Promise<void> {
  const fonts = document.fonts?.ready ?? Promise.resolve();
  const images = Array.from(document.images)
    .filter((img) => !img.complete)
    .map(
      (img) =>
        new Promise<void>((resolve) => {
          img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        })
    );
  // setTimeout, not requestAnimationFrame: rAF is paused while a view transition runs.
  // Everything already loaded (the usual case, thanks to the preloader): go next tick.
  const settle = images.length ? 40 : 0;
  const settled = Promise.all([fonts, ...images]).then(() => new Promise<void>((r) => setTimeout(r, settle)));
  const cap = new Promise<void>((r) => setTimeout(r, capMs));
  return Promise.race([settled, cap]);
}

/**
 * Mount once in the root layout. Resolves the pending navigation once the new route
 * has rendered and its content is ready.
 */
export function RouteTransitionListener() {
  const pathname = usePathname();
  useEffect(() => {
    let cancelled = false;
    waitForPageReady().then(() => {
      if (!cancelled) finishPending();
    });
    return () => {
      cancelled = true;
    };
  }, [pathname]);
  return null;
}

export default function TransitionLink({ children, href, className, onClick, ...props }: TransitionLinkProps) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    ensureListeners();
  }, []);

  const handleClick = useCallback((e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;

    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }

    const isInternal = href.startsWith("/");
    const samePage = href.split(/[?#]/)[0] === pathname;
    // Normal Next.js navigation when the circle can't (or shouldn't) run.
    if (!isInternal || samePage || !canAnimateCircle()) return;

    e.preventDefault();
    // Pointer coordinates (captured on pointerdown). Keyboard activation has
    // detail 0: grow from the link itself, not from wherever the mouse last was.
    let x = lastX || e.clientX;
    let y = lastY || e.clientY;
    if (e.detail === 0) {
      const r = e.currentTarget.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }

    router.prefetch(href);
    runCircleTransition(
      x,
      y,
      () =>
        new Promise<void>((resolve) => {
          // Resolved by RouteTransitionListener once the new page and its images are ready.
          pendingResolve = resolve;
          router.push(href);
          // Safety net: never leave the page frozen if the route is slow or fails.
          setTimeout(() => {
            if (pendingResolve === resolve) finishPending();
          }, 3000);
        })
    );
  }, [onClick, href, pathname, router]);

  return (
    <Link {...props} href={href} onClick={handleClick} className={className}>
      {children}
    </Link>
  );
}
