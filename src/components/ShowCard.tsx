import Link from "next/link";
import type { Show } from "@/lib/types";
import { formatJamWib, formatTanggal, showStatus } from "@/lib/time";

export function StatusBadge({ status }: { status: "UPCOMING" | "LIVE" | "ENDED" }) {
  if (status === "LIVE") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-accent/15 px-2 py-1 text-[10px] font-black tracking-wider text-accent">
        <span className="live-dot !h-1.5 !w-1.5" /> LIVE
      </span>
    );
  }
  if (status === "ENDED") {
    return (
      <span className="rounded-md bg-card px-2 py-1 text-[10px] font-black tracking-wider text-mute">
        SELESAI
      </span>
    );
  }
  return (
    <span className="rounded-md bg-ok/15 px-2 py-1 text-[10px] font-black tracking-wider text-ok">
      AKAN DATANG
    </span>
  );
}

export function ShowCard({ show, index = 0 }: { show: Show; index?: number }) {
  const status = showStatus(show);
  return (
    <Link
      href={`/watch/${encodeURIComponent(show.id)}`}
      className="card group block overflow-hidden transition hover:border-[#33333f] fade-up"
      style={{ animationDelay: `${Math.min(index, 10) * 40}ms` }}
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-elev">
        <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_30%_20%,rgba(255,45,85,0.18),transparent_60%)]">
          <span className="text-4xl font-black text-white/10">48</span>
        </div>
        <div className="absolute left-3 top-3">
          <StatusBadge status={status} />
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-center gap-2">
          {show.team && (
            <span className="rounded bg-card px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-dim">
              TIM {show.team}
            </span>
          )}
          <span className="text-[11px] font-semibold text-mute">{formatJamWib(show.startDate)}</span>
        </div>
        <h3 className="mt-2 line-clamp-2 text-[15px] font-extrabold leading-snug group-hover:text-accent">
          {show.title}
        </h3>
        <p className="mt-1 text-[12px] text-mute">{formatTanggal(show.startDate)}</p>
        {show.memberCount ? (
          <p className="mt-2 text-[11px] font-semibold text-dim">{show.memberCount} member tampil</p>
        ) : null}
      </div>
    </Link>
  );
}

export function ShowRow({ show }: { show: Show }) {
  const status = showStatus(show);
  return (
    <Link
      href={`/watch/${encodeURIComponent(show.id)}`}
      className="card flex items-center gap-4 p-3.5 transition hover:border-[#33333f]"
    >
      <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-elev text-[11px] font-black text-mute">
        {show.team ? `T${show.team}` : "48"}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <StatusBadge status={status} />
          <span className="text-[11px] font-semibold text-mute">{formatTanggal(show.startDate)}</span>
        </div>
        <h3 className="mt-1 truncate text-[14.5px] font-bold">{show.title}</h3>
        <p className="text-[12px] text-mute">
          {formatJamWib(show.startDate)}
          {show.memberCount ? ` · ${show.memberCount} member` : ""}
        </p>
      </div>
      <span className="shrink-0 text-mute transition group-hover:text-fg">›</span>
    </Link>
  );
}
