"use client";

import Link from "next/link";
import { HlsPlayer } from "@/components/HlsPlayer";
import { Countdown } from "@/components/Countdown";
import { formatJamWib, formatTanggal } from "@/lib/time";
import type { GoldLive } from "@/lib/gold";
import type { Show } from "@/lib/types";

type Props = {
  gold: GoldLive;
  liveTheater: Show | null;
  next: Show | null;
};

export function LivePlayer({ gold, liveTheater, next }: Props) {
  return (
    <div className="space-y-4">
      {gold.live ? (
        <>
          <HlsPlayer src={gold.playbackUrl} title={gold.title ?? "IDN Live Plus"} isLive />
          <div className="card p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-accent/15 px-2 py-1 text-[10px] font-black tracking-wider text-accent">
                <span className="live-dot !h-1.5 !w-1.5" /> LIVE
              </span>
              <span className="rounded-md bg-card px-2 py-1 text-[10px] font-bold tracking-wide text-dim">
                IDN LIVE PLUS
              </span>
              {gold.resolution && (
                <span className="rounded-md bg-card px-2 py-1 text-[10px] font-bold tracking-wide text-dim">
                  {gold.resolution}
                </span>
              )}
            </div>
            <h2 className="mt-3 text-xl font-extrabold">{gold.title ?? "IDN Live Plus"}</h2>
            {gold.slug && <p className="mt-1 text-[12px] text-mute">Sesi: {gold.slug}</p>}
          </div>
        </>
      ) : (
        <div className="card overflow-hidden">
          <div className="relative aspect-video w-full bg-black">
            <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(255,45,85,0.18),transparent_65%)] px-6 text-center">
              <div>
                <p className="text-[15px] font-bold text-white">Belum ada siaran live</p>
                <p className="mt-1.5 text-[13px] text-white/50">
                  Halaman ini akan otomatis menampilkan siaran begitu show dimulai.
                </p>
              </div>
            </div>
          </div>

          {next && (
            <div className="border-t border-line p-5">
              <p className="label">Show Berikutnya</p>
              <h3 className="mt-2 text-lg font-extrabold">{next.title}</h3>
              <p className="mt-1 text-[13px] text-mute">
                {formatTanggal(next.startDate)} · {formatJamWib(next.startDate)}
                {next.team ? ` · Tim ${next.team}` : ""}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Countdown targetIso={next.startDate} endIso={next.endDate} size="sm" />
                <Link href={`/watch/${encodeURIComponent(next.id)}`} className="btn btn-ghost !py-2 !px-4 !text-[13px]">
                  Detail show
                </Link>
              </div>
            </div>
          )}
        </div>
      )}

      {liveTheater && (
        <div className="card p-4">
          <p className="label">Show Theater Sedang Berlangsung</p>
          <h3 className="mt-2 text-[16px] font-extrabold">{liveTheater.title}</h3>
          <p className="mt-1 text-[12px] text-mute">
            {formatTanggal(liveTheater.startDate)} · {formatJamWib(liveTheater.startDate)}
          </p>
          <Link
            href={`/watch/${encodeURIComponent(liveTheater.id)}`}
            className="btn btn-primary mt-4 !py-2 !px-4 !text-[13px]"
          >
            Buka show
          </Link>
        </div>
      )}
    </div>
  );
}
