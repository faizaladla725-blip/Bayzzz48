import "server-only";
import type { Member, Show } from "./types";

/**
 * Klien JKT48Connect — HANYA di server.
 * API key dibaca dari environment variable dan tidak pernah dikirim ke browser.
 */
const BASE = process.env.JKT48CONNECT_BASE ?? "https://api.jkt48connect.app";
const KEY = process.env.JKT48CONNECT_API_KEY ?? "";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.status = status;
  }
}

/** Ambil dari API JKT48Connect dengan API key di header (server-side). */
export async function jkc<T = unknown>(
  path: string,
  query: Record<string, string | number> = {},
  revalidate = 120,
): Promise<T> {
  if (!KEY) throw new ApiError("JKT48CONNECT_API_KEY belum diset", 500);
  const qs = new URLSearchParams(
    Object.entries(query).map(([k, v]) => [k, String(v)]),
  ).toString();
  const url = `${BASE}${path}${qs ? `?${qs}` : ""}`;

  let res: Response;
  try {
    res = await fetch(url, {
      headers: { "X-API-Key": KEY },
      next: { revalidate },
    });
  } catch (e) {
    throw new ApiError(`Tidak bisa menghubungi JKT48Connect: ${(e as Error).message}`);
  }

  if (!res.ok) {
    throw new ApiError(`JKT48Connect ${res.status} pada ${path}`, res.status);
  }
  return (await res.json()) as T;
}

// ── Pemetaan respons → tipe aplikasi ────────────────────────────────────────

type RawTheater = {
  id?: string;
  title?: string;
  team?: string;
  start_date?: string;
  end_date?: string;
  date?: string;
  member_count?: number;
  url?: string;
};

export function mapShow(raw: RawTheater): Show {
  const start = raw.start_date ?? raw.date ?? new Date().toISOString();
  return {
    id: String(raw.id ?? raw.url ?? start),
    title: raw.title ?? "Show Theater",
    team: raw.team ?? null,
    startDate: start,
    endDate: raw.end_date ?? null,
    memberCount: raw.member_count ?? 0,
    url: raw.url ? `https://jkt48.com/purchase/schedule/show?code=${raw.url}` : null,
  };
}

/** Daftar jadwal teater terbaru. */
export async function getTheater(perpage = 30): Promise<Show[]> {
  const data = await jkc<{ theater?: RawTheater[] }>("/api/theater", {
    page: 1,
    perpage,
    type: "show",
  });
  return (data.theater ?? []).map(mapShow);
}

type RawMember = { id?: number | string; name?: string; img?: string; url_key?: string };

/** Detail satu show, termasuk daftar member yang tampil. */
export async function getShowDetail(id: string): Promise<Show | null> {
  const data = await jkc<{ shows?: (RawTheater & { members?: RawMember[]; setlist?: { title?: string } })[] }>(
    `/api/theater/${encodeURIComponent(id)}`,
  );
  const s = data.shows?.[0];
  if (!s) return null;
  const show = mapShow(s);
  show.members = (s.members ?? []).map<Member>((m) => ({
    id: m.id ?? m.name ?? "?",
    name: m.name ?? "-",
    img: m.img ?? null,
    urlKey: m.url_key ?? null,
  }));
  show.memberCount = show.members.length;
  show.setlist = s.setlist?.title ?? null;
  return show;
}

/** Status siaran langsung JKT48 (jumlah sesi aktif). */
export async function getLiveCount(): Promise<number> {
  try {
    const data = await jkc<unknown>("/api/now_live", { group: "jkt48" }, 60);
    if (Array.isArray(data)) return data.length;
    if (data && typeof data === "object") {
      const rec = data as Record<string, unknown>;
      for (const k of ["lives", "data", "results"]) {
        if (Array.isArray(rec[k])) return (rec[k] as unknown[]).length;
      }
    }
    return 0;
  } catch {
    return 0;
  }
}
