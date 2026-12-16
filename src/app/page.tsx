import Link from "next/link";
import { Suspense } from "react";
import { getTheater, ApiError } from "@/lib/jkt48connect";
import { getGoldLive } from "@/lib/gold";
import { formatJamWib, formatTanggal, showStatus } from "@/lib/time";
import type { Show } from "@/lib/types";
import { ShowCard } from "@/components/ShowCard";
import { Countdown } from "@/components/Countdown";
import { HeroGold } from "@/components/HeroGold";

export const dynamic = "force-dynamic";

async function loadShows(): Promise<{ shows: Show[]; failed: boolean }> {
  try {
    return { shows: await getTheater(30), failed: false };
  } catch (e) {
    return { shows: [], failed: e instanceof ApiError };
  }
}

async function Hero() {
  const [gold, { shows }] = await Promise.all([getGoldLive(), loadShows()]);
  const now = Date.now();
  const upcoming = shows
    .filter((s) => showStatus(s, now) === "UPCOMING")
    .sort((a, b) => +new Date(a.startDate) - +new Date(b.startDate));
  const next = upcoming[0] ?? null;
  const liveShow = shows.find((s) => showStatus(s, now) === "LIVE") ?? null;

  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(255,45,85,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(255,45,85,0.08),transparent_50%)]" />
      <div className="wrap relative py-12 md:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div className="fade-up">
            <div className="flex items-center gap-3">
              <span className="label">✦ Wota mode: ON · JKT48 theater</span>
              {(gold.live || liveShow) && (
                <span className="inline-flex items-center gap-1.5 rounded-md bg-accent/15 px-2 py-1 text-[10px] font-black tracking-wider text-accent">
                  <span className="live-dot !h-1.5 !w-1.5" /> LIVE SEKARANG
                </span>
              )}
            </div>

            <h1 className="mt-4 text-4xl font-black leading-[1.05] tracking-tight md:text-6xl">
              Your theater, your moment,
              <br />
              <span className="text-accent">langsung dari sini.</span>
            </h1>

            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-dim">
              Pantau jadwal theater, hitung mundur menuju show, nikmati live, dan ngobrol bareng sesama wota. Satu tempat buat nemenin oshihen kamu.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link href="/live" className="btn btn-primary">
                {gold.live ? "Tonton Sekarang" : "Buka Halaman Live"}
              </Link>
              <Link href="/theater" className="btn btn-ghost">
                Lihat Theater schedule
              </Link>
            </div>
          </div>

          <HeroGold gold={gold} next={next} liveShow={liveShow} />
        </div>
      </div>
    </section>
  );
}

async function CountdownSection() {
  const { shows } = await loadShows();
  const now = Date.now();
  const next =
    shows
      .filter((s) => showStatus(s, now) === "UPCOMING")
      .sort((a, b) => +new Date(a.startDate) - +new Date(b.startDate))[0] ?? null;
  if (!next) return null;

  return (
    <section className="wrap pt-14">
      <div className="card p-6 md:p-8">
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="label">Next stage · countdown</p>
            <h2 className="mt-2 text-2xl font-black tracking-tight">{next.title}</h2>
            <p className="mt-1 text-[13px] text-mute">
              {formatTanggal(next.startDate)} · {formatJamWib(next.startDate)}
              {next.team ? ` · Tim ${next.team}` : ""}
            </p>
          </div>
          <Countdown targetIso={next.startDate} endIso={next.endDate} />
        </div>
      </div>
    </section>
  );
}

async function UpcomingSection() {
  const { shows, failed } = await loadShows();
  const now = Date.now();
  const upcoming = shows
    .filter((s) => showStatus(s, now) !== "ENDED")
    .sort((a, b) => +new Date(a.startDate) - +new Date(b.startDate));

  return (
    <section className="wrap py-14">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="label">Theater schedule</p>
          <h2 className="mt-1.5 text-2xl font-black tracking-tight md:text-3xl">Upcoming stage</h2>
        </div>
        <Link href="/theater" className="chip">
          Semua jadwal →
        </Link>
      </div>

      {failed && (
        <p className="mt-6 rounded-xl border border-line bg-card px-4 py-3 text-[13px] text-dim">
          Data jadwal sedang tidak tersedia (API JKT48Connect gagal). Coba muat ulang sebentar lagi.
        </p>
      )}

      {!failed && upcoming.length === 0 && (
        <p className="mt-6 rounded-xl border border-line bg-card px-4 py-3 text-[13px] text-mute">
          Belum ada jadwal mendatang.
        </p>
      )}

      <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {upcoming.slice(0, 6).map((s, i) => (
          <ShowCard key={s.id} show={s} index={i} />
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <Suspense fallback={<div className="h-[360px] w-full skel" />}>
        <Hero />
      </Suspense>
      <Suspense fallback={<div className="wrap py-14 h-32 skel" />}>
        <CountdownSection />
      </Suspense>
      <Suspense fallback={<div className="wrap py-14 h-40 skel" />}>
        <UpcomingSection />
      </Suspense>
    </>
  );
}
