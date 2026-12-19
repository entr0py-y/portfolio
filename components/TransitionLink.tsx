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
 * Resolves once the images the new page shows on screen are ready, so the circle
 * opens on finished content. Only images inside the viewport count: lazy images and
 * anything further down never block the reveal. The wait is capped short, so the
 * circle always starts right after the press; an image that is still loading then
 * fills in during the reveal, because the new page stays live inside the circle.
 */
export function waitForPageReady(capMs = 150): Promise<void> {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const onScreen = Array.from(document.images).filter((img) => {
    if (img.complete || img.loading === "lazy") return false;
    const r = img.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw;
  });
  if (!onScreen.length) return Promise.resolve();
  const loaded = onScreen.map(
    (img) =>
      new Promise<void>((resolve) => {
        img.addEventListener("load", () => resolve(), { once: true });
        img.addEventListener("error", () => resolve(), { once: true });
      })
  );
  // setTimeout, not requestAnimationFrame: rAF is paused while a view transition runs.
  const cap = new Promise<void>((r) => setTimeout(r, capMs));
  return Promise.race([Promise.all(loaded).then(() => undefined), cap]);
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

  // Fetch the page as soon as the button is pressed, so it is ready by the time
  // the click lands on release.
  const { onPointerDown } = props;
  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLAnchorElement>) => {
      onPointerDown?.(e);
      if (e.button === 0 && href.startsWith("/")) router.prefetch(href);
    },
    [onPointerDown, href, router]
  );

  return (
    <Link {...props} href={href} onClick={handleClick} onPointerDown={handlePointerDown} className={className}>
      {children}
    </Link>
  );
}
