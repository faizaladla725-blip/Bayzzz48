import type { Show, ShowStatus } from "./types";

/** Waktu Indonesia Barat (UTC+7), apa pun zona server. */
export function toWib(d: Date | string): Date {
  const date = typeof d === "string" ? new Date(d) : d;
  return new Date(date.getTime() + 7 * 3600 * 1000);
}

const HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

/** "Minggu, 18 Oktober 2026" dalam WIB. */
export function formatTanggal(d: Date | string): string {
  const w = toWib(d);
  return `${HARI[w.getUTCDay()]}, ${w.getUTCDate()} ${BULAN[w.getUTCMonth()]} ${w.getUTCFullYear()}`;
}

/** "18 Okt 2026" */
export function formatTanggalSingkat(d: Date | string): string {
  const w = toWib(d);
  return `${w.getUTCDate()} ${BULAN[w.getUTCMonth()].slice(0, 3)} ${w.getUTCFullYear()}`;
}

/** "18:00" */
export function formatJam(d: Date | string): string {
  const w = toWib(d);
  return `${String(w.getUTCHours()).padStart(2, "0")}:${String(w.getUTCMinutes()).padStart(2, "0")}`;
}

/** "18:00 WIB" */
export function formatJamWib(d: Date | string): string {
  return `${formatJam(d)} WIB`;
}

export function startMs(s: Show): number {
  return new Date(s.startDate).getTime();
}

/**
 * Status show berdasarkan waktu. Durasinya 2 jam (mengikuti end_date bila ada).
 * LIVE selama rentang berlangsung.
 */
export function showStatus(s: Show, now = Date.now()): ShowStatus {
  const start = startMs(s);
  const end = s.endDate ? new Date(s.endDate).getTime() : start + 2 * 3600 * 1000;
  if (now < start) return "UPCOMING";
  if (now <= end) return "LIVE";
  return "ENDED";
}

/** Sisa waktu dalam HH:MM:SS (selalu non-negatif). */
export function countdownParts(ms: number) {
  const t = Math.max(0, Math.floor(ms / 1000));
  return {
    h: String(Math.floor(t / 3600)).padStart(2, "0"),
    m: String(Math.floor((t % 3600) / 60)).padStart(2, "0"),
    s: String(t % 60).padStart(2, "0"),
  };
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "baru saja";
  if (m < 60) return `${m} menit lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} jam lalu`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d} hari lalu`;
  return formatTanggalSingkat(iso);
}
