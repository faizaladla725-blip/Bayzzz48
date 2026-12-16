"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Recording } from "@/lib/types";
import { formatTanggalSingkat } from "@/lib/time";

export function ReplayBrowser({ items }: { items: Recording[] }) {
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((r) => r.title.toLowerCase().includes(needle));
  }, [items, q]);

  return (
    <>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Cari rekaman…"
        className="field mt-8 md:max-w-sm"
      />

      {list.length === 0 ? (
        <p className="mt-8 rounded-xl border border-line bg-card px-4 py-3 text-[13px] text-mute">
          {items.length === 0 ? "Belum ada rekaman." : "Tidak ada rekaman yang cocok."}
        </p>
      ) : (
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((r, i) => (
            <Link
              key={r.id}
              href={`/watch/${encodeURIComponent(r.show_id ?? r.id)}`}
              className="card group overflow-hidden transition hover:border-[#33333f] fade-up"
              style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }}
            >
              <div className="relative aspect-video w-full overflow-hidden bg-elev">
                {r.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={r.thumbnail} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="absolute inset-0 grid place-items-center text-3xl font-black text-white/10">
                    REPLAY
                  </div>
                )}
                <span className="absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-white/80">
                  REKAMAN
                </span>
              </div>
              <div className="p-4">
                <h3 className="line-clamp-2 text-[14.5px] font-bold group-hover:text-accent">
                  {r.title}
                </h3>
                {r.date && (
                  <p className="mt-1 text-[12px] text-mute">{formatTanggalSingkat(r.date)}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
