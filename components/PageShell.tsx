import { pageFor, pageNumber } from "@/lib/pages";
import SiteFooter from "./SiteFooter";

interface PageShellProps {
  /** The page's path: its title, Japanese label and blurb come from lib/pages. */
  page?: string;
  /** Replaces the blurb under the title. */
  intro?: React.ReactNode;
  /** Shown to the right of the title on wide screens (buttons, stats). */
  aside?: React.ReactNode;
  children: React.ReactNode;
  maxWidth?: string;
  className?: string;
}

export default function PageShell({
  page,
  intro,
  aside,
  children,
  maxWidth = "max-w-[760px]",
  className = "",
}: PageShellProps) {
  const meta = page ? pageFor(page) : null;

  return (
    <div
      className={`w-full ${maxWidth} px-10 pt-24 pb-8 relative flex flex-col min-h-screen box-border z-[1] max-[768px]:px-5 max-[768px]:pt-[72px] max-[768px]:pb-5 ${className}`}
    >
      {meta && (
        <header className="mb-12 max-[768px]:mb-9">
          <div className="flex items-center gap-3 mb-4">
            <span className="mono text-[11px] text-[var(--color-highlight)]">{pageNumber(meta.href)}</span>
            <span className="h-px w-10 bg-[var(--color-rule)]" />
            <span className="jp text-[12px] text-[var(--color-highlight)]">{meta.jp}</span>
          </div>
          <div className="flex items-end justify-between gap-6 flex-wrap">
            <div>
              <h1 className="display text-[clamp(56px,9vw,96px)] m-0 text-[var(--color-on-background)]">
                {meta.title}
                <span className="text-[var(--color-highlight)]">.</span>
              </h1>
              <p className="text-[15px] leading-relaxed text-[var(--color-outline)] font-medium mt-4 mb-0 max-w-[460px]">
                {intro ?? meta.blurb}
              </p>
            </div>
            {aside}
          </div>
        </header>
      )}

      <div className="flex-1">{children}</div>

      <SiteFooter />
    </div>
  );
}
