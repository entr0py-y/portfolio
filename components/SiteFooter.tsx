import LocalClock from "./LocalClock";

export default function SiteFooter() {
  return (
    <footer className="mt-16 max-[768px]:mt-7 pt-5 border-t border-[var(--color-rule)] flex items-center justify-between gap-4 flex-wrap text-[11.5px] font-semibold text-[var(--color-outline)]">
      <span>
        © 2026 Pushkar Jha <span className="opacity-50 mx-1">·</span> <span className="jp font-normal">静かな場所</span>
      </span>
      <span className="flex items-center gap-4">
        <LocalClock />
        <span className="flex items-center gap-1.5 max-[768px]:hidden">
          <span className="kbd">⌘K</span> to jump
        </span>
      </span>
    </footer>
  );
}
