"use client";

import Link, { LinkProps } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useCallback, useEffect } from "react";
import { growCircle, fadeOutCircle, isTouchDevice } from "@/lib/circleOverlay";

interface TransitionLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps>, LinkProps {
  children: React.ReactNode;
  href: string;
  className?: string;
}

type ViewTransitionDoc = Document & {
  startViewTransition?: (cb: () => Promise<void> | void) => { finished: Promise<void> };
};

// Store the last interaction coordinates globally.
// pointerdown fires before click and always has correct coordinates (mouse + touch).
let lastX = 0;
let lastY = 0;
let listenerAttached = false;

// Resolver for the in-flight navigation's view transition. It is called once the
// new route has committed, which tells the browser to snapshot the new page and
// start the circle reveal.
let pendingResolve: (() => void) | null = null;
let transitionRunning = false;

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
 * Mount once in the root layout. Resolves the pending view transition when the
 * route actually changes, so the circle reveals the fully rendered next page.
 */
export function RouteTransitionListener() {
  const pathname = usePathname();
  useEffect(() => {
    // The new route has committed to the DOM. Resolve right away: during a
    // view transition the browser suppresses rendering, so requestAnimationFrame
    // would never fire here and the page would stay frozen until the timeout.
    finishPending();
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

    // Use the globally captured pointer coordinates (fallback: click coords, e.g. keyboard → center-ish).
    const x = lastX || e.clientX;
    const y = lastY || e.clientY;
    document.documentElement.style.setProperty("--vt-x", `${x}px`);
    document.documentElement.style.setProperty("--vt-y", `${y}px`);

    const doc = document as ViewTransitionDoc;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isInternal = href.startsWith("/");
    const samePage = href.split(/[?#]/)[0] === pathname;

    // Fall back to a normal Next.js navigation when the circle can't (or shouldn't) run.
    if (!doc.startViewTransition || reducedMotion || !isInternal || samePage || transitionRunning) {
      return;
    }

    e.preventDefault();
    transitionRunning = true;

    if (isTouchDevice()) {
      // Mobile: a page-coloured circle wipes the old page away from the tap
      // point, the route changes underneath it, then it fades to reveal the
      // new page. See lib/circleOverlay.ts for why view transitions are skipped.
      const bg = getComputedStyle(document.body).backgroundColor;
      const { overlay, finished } = growCircle(x, y, bg);
      finished
        .then(
          () =>
            new Promise<void>((resolve) => {
              pendingResolve = resolve;
              router.push(href);
              setTimeout(() => {
                if (pendingResolve === resolve) finishPending();
              }, 3000);
            })
        )
        .then(() => fadeOutCircle(overlay))
        .finally(() => {
          transitionRunning = false;
        });
      return;
    }

    document.documentElement.classList.add("vt-nav");

    const transition = doc.startViewTransition(
      () =>
        new Promise<void>((resolve) => {
          pendingResolve = resolve;
          router.push(href);
          // Safety net: never leave the page frozen if the route is slow or fails.
          setTimeout(() => {
            if (pendingResolve === resolve) finishPending();
          }, 3000);
        })
    );

    transition.finished.finally(() => {
      transitionRunning = false;
      document.documentElement.classList.remove("vt-nav");
    });
  }, [onClick, href, pathname, router]);

  return (
    <Link {...props} href={href} onClick={handleClick} className={className}>
      {children}
    </Link>
  );
}
