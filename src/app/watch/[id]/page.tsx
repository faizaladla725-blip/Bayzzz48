import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getShowDetail, getTheater, ApiError } from "@/lib/jkt48connect";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/client";
import { formatTanggal, formatJamWib, showStatus } from "@/lib/time";
import { Countdown } from "@/components/Countdown";
import { LiveChat } from "@/components/LiveChat";
import { WatchPlayer } from "@/components/WatchPlayer";
import { ReminderButton } from "@/components/ReminderButton";
import { StatusBadge } from "@/components/ShowCard";
import type { StreamRow } from "@/lib/types";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  try {
    const show = await getShowDetail(id);
    return { title: show?.title ?? "Nonton" };
  } catch {
    return { title: "Nonton" };
  }
}

async function getStream(showId: string): Promise<StreamRow | null> {
  if (!supabaseConfigured) return null;
  try {
    const sb = await createClient();
    const { data } = await sb
      .from("streams")
      .select("*")
      .eq("show_id", showId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    return (data as StreamRow) ?? null;
  } catch {
    return null;
  }
}

export default async function WatchPage({ params }: Params) {
  const { id } = await params;

  let show = null;
  try {
    show = await getShowDetail(id);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
  }

  // Fallback: cari di daftar theater bila detail gagal.
  if (!show) {
    try {
      const all = await getTheater(60);
      show = all.find((s) => s.id === id) ?? null;
    } catch {
      /* diabaikan */
    }
  }

  if (!show) notFound();

  const stream = await getStream(show.id);
  const status = stream?.status ?? showStatus(show);
  const playback = stream?.playback_url ?? null;

  return (
    <div className="wrap py-6 md:py-10">
      <Link href="/theater" className="text-[13px] font-semibold text-mute hover:text-fg">
        ← Kembali ke jadwal
      </Link>

      <div className="mt-5 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          <WatchPlayer
            playbackUrl={playback}
            title={show.title}
            poster={null}
            isLive={status === "LIVE"}
          />

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={status} />
              {show.team && (
                <span className="rounded-md bg-card px-2 py-1 text-[10px] font-bold tracking-wide text-dim">
                  TIM {show.team}
                </span>
              )}
            </div>
            <h1 className="mt-3 text-2xl font-black tracking-tight md:text-3xl">{show.title}</h1>
            <p className="mt-2 text-[13px] text-mute">
              {formatTanggal(show.startDate)} · {formatJamWib(show.startDate)}
            </p>

            {status === "UPCOMING" && (
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <Countdown targetIso={show.startDate} endIso={show.endDate} />
                <ReminderButton showId={show.id} />
              </div>
            )}
          </div>

          {show.members && show.members.length > 0 && (
            <div className="card p-5">
              <p className="label">Member Tampil</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {show.members.map((m) => (
                  <div key={String(m.id)} className="flex w-[76px] flex-col items-center gap-2 text-center">
                    <div className="h-16 w-16 overflow-hidden rounded-full bg-elev">
                      {m.img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={m.img} alt={m.name} className="h-full w-full object-cover" loading="lazy" />
                      ) : (
                        <div className="grid h-full w-full place-items-center text-[11px] font-bold text-mute">
                          {m.name[0]}
                        </div>
                      )}
                    </div>
                    <span className="text-[11px] font-semibold leading-tight text-dim">{m.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {show.setlist && (
            <div className="card p-5">
              <p className="label">Setlist</p>
              <p className="mt-2 text-[14px] font-semibold">{show.setlist}</p>
            </div>
          )}
        </div>

        <div className="lg:sticky lg:top-20 lg:h-[calc(100vh-6rem)]">
          <LiveChat showId={show.id} />
        </div>
      </div>
    </div>
  );
}
