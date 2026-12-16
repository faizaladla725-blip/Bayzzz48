import type { Metadata } from "next";
import { getGoldLive } from "@/lib/gold";
import { getTheater, ApiError } from "@/lib/jkt48connect";
import { showStatus, formatJamWib, formatTanggal } from "@/lib/time";
import type { Show } from "@/lib/types";
import { LivePlayer } from "@/components/LivePlayer";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Live Streaming" };

export default async function LivePage() {
  const gold = await getGoldLive();

  let shows: Show[] = [];
  let failed = false;
  try {
    shows = await getTheater(30);
  } catch (e) {
    failed = e instanceof ApiError;
  }

  const now = Date.now();
  const liveTheater = shows.find((s) => showStatus(s, now) === "LIVE") ?? null;
  const next =
    shows
      .filter((s) => showStatus(s, now) === "UPCOMING")
      .sort((a, b) => +new Date(a.startDate) - +new Date(b.startDate))[0] ?? null;

  const showId = gold.slug ?? liveTheater?.id ?? "lobby";

  return (
    <div className="wrap py-8 md:py-12">
      <div className="flex items-center gap-3">
        <span className="label">Live Streaming</span>
        {gold.live && (
          <span className="inline-flex items-center gap-1.5 rounded-md bg-accent/15 px-2 py-1 text-[10px] font-black tracking-wider text-accent">
            <span className="live-dot !h-1.5 !w-1.5" /> LIVE
          </span>
        )}
      </div>
      <h1 className="mt-3 text-3xl font-black tracking-tight md:text-4xl">
        {gold.live ? (gold.title ?? "IDN Live Plus") : "Ruang Nonton"}
      </h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <LivePlayer gold={gold} liveTheater={liveTheater} next={next} />

        {/* Live chat tepat di bawah pemutar pada mobile (urutan grid). */}
        <LiveChatSlot showId={showId} />
      </div>

      {failed && (
        <p className="mt-8 rounded-xl border border-line bg-card px-4 py-3 text-[13px] text-dim">
          Jadwal teater tidak bisa dimuat saat ini.
        </p>
      )}
    </div>
  );
}

import { LiveChat } from "@/components/LiveChat";
function LiveChatSlot({ showId }: { showId: string }) {
  return (
    <div className="lg:sticky lg:top-20 lg:h-[calc(100vh-6rem)]">
      <LiveChat showId={showId} />
    </div>
  );
}
