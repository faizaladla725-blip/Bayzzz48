import type { Metadata } from "next";
import Link from "next/link";
import { getTheater, ApiError } from "@/lib/jkt48connect";
import { formatTanggal, showStatus } from "@/lib/time";
import type { Show } from "@/lib/types";
import { ShowRow } from "@/components/ShowCard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Jadwal Teater" };

export default async function TheaterPage() {
  let shows: Show[] = [];
  let failed = false;
  try {
    shows = await getTheater(60);
  } catch (e) {
    failed = e instanceof ApiError;
  }

  const now = Date.now();
  const live = shows.filter((s) => showStatus(s, now) === "LIVE");
  const upcoming = shows
    .filter((s) => showStatus(s, now) === "UPCOMING")
    .sort((a, b) => +new Date(a.startDate) - +new Date(b.startDate));
  const ended = shows
    .filter((s) => showStatus(s, now) === "ENDED")
    .sort((a, b) => +new Date(b.startDate) - +new Date(a.startDate));

  const groups: { key: string; label: string; items: Show[] }[] = [
    { key: "live", label: "Sedang Berlangsung", items: live },
    { key: "up", label: "Akan Datang", items: upcoming },
    { key: "end", label: "Sudah Selesai", items: ended },
  ];

  return (
    <div className="wrap py-8 md:py-12">
      <p className="label">JKT48Connect API</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight md:text-4xl">Jadwal Teater</h1>
      <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-dim">
        Jadwal disinkronkan otomatis dari JKT48Connect. Waktu ditampilkan dalam WIB.
      </p>

      {failed && (
        <div className="mt-8 rounded-xl border border-line bg-card px-4 py-3 text-[13px] text-dim">
          Gagal memuat jadwal dari API. Menampilkan data terakhir yang tersedia tidak memungkinkan
          saat ini — coba muat ulang sebentar lagi.
        </div>
      )}

      {!failed && shows.length === 0 && (
        <p className="mt-8 rounded-xl border border-line bg-card px-4 py-3 text-[13px] text-mute">
          Belum ada jadwal.
        </p>
      )}

      {groups.map((g) =>
        g.items.length === 0 ? null : (
          <section key={g.key} className="mt-10">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-extrabold tracking-tight">{g.label}</h2>
              <span className="rounded-md bg-card px-2 py-0.5 text-[11px] font-bold text-dim">
                {g.items.length}
              </span>
            </div>
            <div className="mt-4 grid gap-3">
              {g.items.map((s) => (
                <ShowRow key={s.id} show={s} />
              ))}
            </div>
          </section>
        ),
      )}

      <p className="mt-12 text-[12px] text-mute">
        Sumber data:{" "}
        <Link href="https://jkt48connect.com" className="underline hover:text-fg" target="_blank" rel="noopener noreferrer">
          JKT48Connect
        </Link>{" "}
        · Proyek penggemar, bukan situs resmi JKT48.
      </p>
    </div>
  );
}
