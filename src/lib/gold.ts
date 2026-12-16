import "server-only";

/**
 * IDN Live Plus (GOLD) — gateway HLS.
 *
 * Gateway menolak permintaan tanpa Referer yang benar; browser tidak bisa
 * menyetel Referer, jadi master diambil dari server. Sub-playlist & segmen
 * terbuka (CORS *), jadi pemutar mengambilnya langsung.
 */
const REFERER = "https://xvistream.biz.id/";
const GATEWAY = "https://st.jkt48connect.com/api/v2/stream";

export type GoldLive = {
  live: boolean;
  slug: string | null;
  title: string | null;
  resolution: string | null;
  /** URL yang bisa dipasang langsung ke pemutar (lewat proxy kita). */
  playbackUrl: string;
};

/** Ubah slug jadi judul tampil: "cara-meminum-ramune-2026-12-12-261203214457". */
export function goldTitleFromSlug(slug: string): string {
  let s = slug
    .replace(/-\d{4}-\d{2}-\d{2}-\d+.*$/, "")
    .replace(/-\d{6,}.*$/, "")
    .replace(/-/g, " ")
    .trim();
  if (!s) return "IDN Live Plus";
  return s
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

/** Ambil master playlist GOLD yang sedang live (dari server). */
export async function getGoldLive(): Promise<GoldLive> {
  const playbackUrl = "/api/stream/gold";
  try {
    const res = await fetch(`${GATEWAY}/playback`, {
      headers: { Referer: REFERER, Origin: REFERER },
      cache: "no-store",
    });
    if (!res.ok) return { live: false, slug: null, title: null, resolution: null, playbackUrl };
    const text = await res.text();
    if (!text.includes("#EXTM3U")) {
      return { live: false, slug: null, title: null, resolution: null, playbackUrl };
    }
    const slug = text.match(/slug=([A-Za-z0-9._-]+)/)?.[1] ?? null;
    const resolution = text.match(/RESOLUTION=(\d+x\d+)/)?.[1] ?? null;
    return {
      live: true,
      slug,
      title: slug ? goldTitleFromSlug(slug) : "IDN Live Plus",
      resolution,
      playbackUrl,
    };
  } catch {
    return { live: false, slug: null, title: null, resolution: null, playbackUrl };
  }
}
