"use client";

import { HlsPlayer } from "@/components/HlsPlayer";
import type { ShowStatus } from "@/lib/types";

type Props = {
  playbackUrl: string | null;
  title: string;
  poster?: string | null;
  isLive: boolean;
  status?: ShowStatus;
};

/** Pemutar untuk halaman watch: memutar HLS bila tersedia, jika tidak tampil status. */
export function WatchPlayer({ playbackUrl, title, poster, isLive, status }: Props) {
  if (playbackUrl) {
    return <HlsPlayer src={playbackUrl} title={title} poster={poster ?? undefined} isLive={isLive} />;
  }

  const message =
    status === "UPCOMING"
      ? "Siaran belum dimulai."
      : status === "ENDED"
        ? "Show sudah selesai."
        : "Stream belum tersedia untuk show ini.";

  return (
    <div className="card overflow-hidden">
      <div className="relative aspect-video w-full bg-black">
        <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(255,45,85,0.16),transparent_65%)] px-6 text-center">
          <div>
            <p className="text-[15px] font-bold text-white">{message}</p>
            <p className="mt-1.5 text-[13px] text-white/45">
              Halaman ini otomatis menampilkan pemutar begitu stream tersedia.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
