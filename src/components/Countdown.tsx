"use client";

import { useEffect, useState } from "react";
import { countdownParts } from "@/lib/time";
import type { ShowStatus } from "@/lib/types";

type Props = {
  targetIso: string;
  endIso?: string | null;
  size?: "lg" | "sm";
  onStatusChange?: (s: ShowStatus) => void;
};

/**
 * Countdown HH:MM:SS menuju targetIso. Setelah target terlewati:
 * LIVE selama rentang show, lalu ENDED.
 */
export function Countdown({ targetIso, endIso, size = "lg", onStatusChange }: Props) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const start = new Date(targetIso).getTime();
  const end = endIso ? new Date(endIso).getTime() : start + 2 * 3600 * 1000;
  const ready = now !== null;

  let status: ShowStatus = "UPCOMING";
  if (ready) {
    if (now! >= start && now! <= end) status = "LIVE";
    else if (now! > end) status = "ENDED";
  }

  useEffect(() => {
    if (ready) onStatusChange?.(status);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, status]);

  if (!ready) {
    return <div className={size === "lg" ? "h-14 w-56 skel" : "h-6 w-28 skel"} />;
  }

  if (status === "LIVE") {
    return (
      <span className="inline-flex items-center gap-2 rounded-xl bg-accent/15 px-3.5 py-2 text-sm font-bold text-accent">
        <span className="live-dot" /> SEDANG LIVE
      </span>
    );
  }
  if (status === "ENDED") {
    return (
      <span className="inline-flex items-center gap-2 rounded-xl bg-card px-3.5 py-2 text-sm font-bold text-mute">
        SHOW SELESAI
      </span>
    );
  }

  const { h, m, s } = countdownParts(start - now!);

  if (size === "sm") {
    return (
      <span className="tnum text-sm font-bold text-fg">
        {h}:{m}:{s}
      </span>
    );
  }

  return (
    <div className="flex items-end gap-2">
      {[
        { v: h, l: "JAM" },
        { v: m, l: "MENIT" },
        { v: s, l: "DETIK" },
      ].map((u) => (
        <div key={u.l} className="text-center">
          <div className="tnum min-w-[62px] rounded-xl border border-line bg-card px-3 py-2 text-3xl font-black">
            {u.v}
          </div>
          <div className="mt-1 text-[10px] font-bold tracking-widest text-mute">{u.l}</div>
        </div>
      ))}
    </div>
  );
}
