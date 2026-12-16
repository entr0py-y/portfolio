"use client";

import { toast } from "./CommandPalette";
import { links } from "@/lib/pages";

export default function CopyEmailButton() {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(links.email);
      toast("Email copied. Talk soon!");
    } catch {
      window.location.href = `mailto:${links.email}`;
    }
  };

  return (
    <button type="button" onClick={copy} className="btn-ink">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-[14px] h-[14px]">
        <rect x="9" y="9" width="12" height="12" rx="2" />
        <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
      </svg>
      Copy my email
    </button>
  );
}
