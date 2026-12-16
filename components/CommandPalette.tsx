"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import TransitionLink from "./TransitionLink";
import { links, pages } from "@/lib/pages";

type Item = {
  id: string;
  group: "Pages" | "Actions" | "Elsewhere";
  label: string;
  hint?: string;
  href?: string;
  external?: boolean;
  run?: () => void;
};

/** Shows a short message at the bottom of the screen. */
export function toast(message: string) {
  window.dispatchEvent(new CustomEvent("site-toast", { detail: message }));
}

/** Opens the command palette from anywhere. */
export function openPalette() {
  window.dispatchEvent(new Event("open-palette"));
}

function toggleTheme() {
  document.querySelector<HTMLButtonElement>('button[aria-label="Toggle theme"]')?.click();
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [message, setMessage] = useState("");
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const items = useMemo<Item[]>(
    () => [
      ...pages.map((p) => ({ id: p.href, group: "Pages" as const, label: p.title, hint: p.jp, href: p.href })),
      {
        id: "email",
        group: "Actions",
        label: "Copy my email",
        hint: links.email,
        run: () => navigator.clipboard.writeText(links.email).then(() => toast("Email copied")),
      },
      { id: "resume", group: "Actions", label: "Download resume", hint: "PDF", href: links.resume, external: true },
      { id: "theme", group: "Actions", label: "Switch light / dark", hint: "☾", run: toggleTheme },
      { id: "gh", group: "Elsewhere", label: "GitHub", hint: "entr0py-y", href: links.github, external: true },
      { id: "li", group: "Elsewhere", label: "LinkedIn", hint: "pushk4rjha", href: links.linkedin, external: true },
      { id: "ig", group: "Elsewhere", label: "Instagram", hint: "sinofenvy0", href: links.instagram, external: true },
      { id: "copify", group: "Elsewhere", label: "Copify", hint: "live app", href: "https://copify.sylk.monster", external: true },
    ],
    []
  );

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => `${i.label} ${i.hint ?? ""} ${i.group}`.toLowerCase().includes(q));
  }, [items, query]);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
  }, []);

  // ⌘K / Ctrl+K anywhere, or "/" when not typing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "/" && !typing && !open) {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("open-palette", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-palette", onOpen);
    };
  }, [open]);

  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  useEffect(() => {
    itemRefs.current[active]?.lastElementChild?.scrollIntoView({ block: "nearest" });
  }, [active]);

  // Toasts
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const onToast = (e: Event) => {
      setMessage((e as CustomEvent<string>).detail);
      clearTimeout(timer);
      timer = setTimeout(() => setMessage(""), 1800);
    };
    window.addEventListener("site-toast", onToast);
    return () => {
      window.removeEventListener("site-toast", onToast);
      clearTimeout(timer);
    };
  }, []);

  const choose = (i: number) => {
    const item = shown[i];
    if (!item) return;
    if (item.run) {
      close();
      item.run();
      return;
    }
    itemRefs.current[i]?.querySelector<HTMLElement>("a, button")?.click();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, shown.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(active);
    }
  };

  let lastGroup = "";

  return (
    <>
      {open && (
        <div className="palette-backdrop" onMouseDown={close} role="presentation">
          <div
            className="palette"
            role="dialog"
            aria-label="Jump to"
            onMouseDown={(e) => e.stopPropagation()}
            onKeyDown={onKeyDown}
          >
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              placeholder="Jump to a page, copy my email…"
              aria-label="Search"
            />
            <div className="p-list" role="listbox">
              {shown.length === 0 && <div className="p-group eyebrow">nothing here. try “sketch”</div>}
              {shown.map((item, i) => {
                const header = item.group !== lastGroup ? item.group : null;
                lastGroup = item.group;
                const common = {
                  className: "p-item",
                  "data-active": i === active,
                  onMouseMove: () => setActive(i),
                  role: "option",
                  "aria-selected": i === active,
                };
                const body = (
                  <>
                    <span>{item.label}</span>
                    {item.hint && <span className={item.group === "Pages" ? "p-jp" : "p-jp p-hint"}>{item.hint}</span>}
                  </>
                );
                return (
                  <div
                    key={item.id}
                    ref={(el) => {
                      itemRefs.current[i] = el;
                    }}
                  >
                    {header && <div className="p-group eyebrow">{header}</div>}
                    {item.run ? (
                      <button
                        {...common}
                        type="button"
                        onClick={() => choose(i)}
                      >
                        {body}
                      </button>
                    ) : item.external ? (
                      <a
                        {...common}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={close}
                      >
                        {body}
                      </a>
                    ) : (
                      <TransitionLink
                        {...common}
                        href={item.href!}
                        onClick={close}
                      >
                        {body}
                      </TransitionLink>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="p-foot mono">
              <span>
                <span className="kbd">↑</span> <span className="kbd">↓</span> move
              </span>
              <span>
                <span className="kbd">↵</span> open
              </span>
              <span>
                <span className="kbd">esc</span> close
              </span>
            </div>
          </div>
        </div>
      )}
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </>
  );
}
