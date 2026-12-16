"use client";

import { useEffect, useState } from "react";

/** Pushkar's local time in New Delhi, ticking. */
export default function LocalClock({ label = "New Delhi" }: { label?: string }) {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
    });
    const tick = () => setTime(fmt.format(new Date()));
    tick();
    const id = setInterval(tick, 10_000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="mono inline-flex items-center gap-1.5 whitespace-nowrap" suppressHydrationWarning>
      <span className="opacity-70">{label}</span>
      <span className="text-[var(--color-on-background)]">{time ?? "--:--"}</span>
      <span className="opacity-70">IST</span>
    </span>
  );
}
