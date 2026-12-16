import Link from "next/link";
import type { Show } from "@/lib/types";
import type { GoldLive } from "@/lib/gold";
import { formatJamWib, formatTanggal } from "@/lib/time";

type Props = {
  gold: GoldLive;
  next: Show | null;
  liveShow: Show | null;
};

/** Kartu di sisi kanan hero: status siaran + show berikutnya. */
export function HeroGold({ gold, next, liveShow }: Props) {
  const live = gold.live;

  return (
    <div className="card overflow-hidden fade-up" style={{ animationDelay: "80ms" }}>
      <div className="relative aspect-video w-full bg-black">
        <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(255,45,85,0.22),transparent_65%)]">
          {live ? (
            <div className="text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-accent text-white">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
              <p className="mt-3 text-[12px] font-bold tracking-wider text-white/70">
                IDN LIVE PLUS
              </p>
            </div>
          ) : (
            <div className="text-center px-6">
              <p className="text-[13px] font-semibold text-white/50">Belum ada siaran live</p>
              {next && (
                <p className="mt-1 text-[11px] text-white/35">
                  Berikutnya: {formatJamWib(next.startDate)} WIB
                </p>
              )}
            </div>
          )}
        </div>

        {live && (
          <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-black/70 px-2 py-1 text-[10px] font-black tracking-wider text-white backdrop-blur">
            <span className="live-dot !h-1.5 !w-1.5" /> LIVE
          </div>
        )}
        {live && gold.resolution && (
          <div className="absolute right-3 top-3 rounded-md bg-black/70 px-2 py-1 text-[10px] font-bold text-white/80 backdrop-blur">
            {gold.resolution}
          </div>
        )}
      </div>

      <div className="p-4">
        {live ? (
          <>
            <p className="label">Sedang Berlangsung</p>
            <h3 className="mt-1.5 line-clamp-2 text-[16px] font-extrabold">
              {gold.title ?? "IDN Live Plus"}
            </h3>
            <Link href="/live" className="btn btn-primary mt-4 w-full">
              Tonton Sekarang
            </Link>
          </>
        ) : liveShow ? (
          <>
            <p className="label">Show Theater Berlangsung</p>
            <h3 className="mt-1.5 line-clamp-2 text-[16px] font-extrabold">{liveShow.title}</h3>
            <p className="mt-1 text-[12px] text-mute">
              {formatTanggal(liveShow.startDate)} · {formatJamWib(liveShow.startDate)}
            </p>
            <Link href={`/watch/${encodeURIComponent(liveShow.id)}`} className="btn btn-primary mt-4 w-full">
              Buka Show
            </Link>
          </>
        ) : next ? (
          <>
            <p className="label">Show Berikutnya</p>
            <h3 className="mt-1.5 line-clamp-2 text-[16px] font-extrabold">{next.title}</h3>
            <p className="mt-1 text-[12px] text-mute">
              {formatTanggal(next.startDate)} · {formatJamWib(next.startDate)}
            </p>
            <Link href={`/watch/${encodeURIComponent(next.id)}`} className="btn btn-ghost mt-4 w-full">
              Lihat Detail
            </Link>
          </>
        ) : (
          <>
            <p className="label">Status</p>
            <h3 className="mt-1.5 text-[16px] font-extrabold">Belum ada jadwal</h3>
            <p className="mt-1 text-[12px] text-mute">
              Jadwal akan muncul otomatis begitu tersedia.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
