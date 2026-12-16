"use client";

import { useMemo, useState } from "react";
import type { Show } from "@/lib/types";
import { ShowCard } from "@/components/ShowCard";
import { showStatus } from "@/lib/time";

const FILTERS = [
  { key: "semua", label: "Semua" },
  { key: "upcoming", label: "Akan Datang" },
  { key: "live", label: "Live" },
  { key: "ended", label: "Selesai" },
] as const;

export function ShowCatalog({ shows }: { shows: Show[] }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("semua");

  const list = useMemo(() => {
    const now = Date.now();
    const needle = q.trim().toLowerCase();
    return shows
      .filter((s) => {
        if (needle && !s.title.toLowerCase().includes(needle)) return false;
        if (filter === "semua") return true;
        const st = showStatus(s, now);
        if (filter === "upcoming") return st === "UPCOMING";
        if (filter === "live") return st === "LIVE";
        return st === "ENDED";
      })
      .sort((a, b) => +new Date(b.startDate) - +new Date(a.startDate));
  }, [shows, q, filter]);

  return (
    <>
      <div className="mt-8 flex flex-col gap-4 md:flex-row md:items-center">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari judul show…"
          className="field md:max-w-sm"
        />
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              data-active={filter === f.key}
              className="chip"
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <p className="mt-8 rounded-xl border border-line bg-card px-4 py-3 text-[13px] text-mute">
          Tidak ada show yang cocok.
        </p>
      ) : (
        <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((s, i) => (
            <ShowCard key={s.id} show={s} index={i} />
          ))}
        </div>
      )}
    </>
  );
}
