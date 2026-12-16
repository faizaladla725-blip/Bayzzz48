import { NextResponse } from "next/server";

/**
 * Proxy master playlist IDN Live Plus.
 *
 * Gateway st.jkt48connect.com menolak permintaan tanpa Referer yang benar,
 * dan browser TIDAK bisa menyetel Referer sendiri. Karena itu master playlist
 * harus diambil dari server, lalu dikirim ke pemutar.
 *
 * Sub-playlist dan segmen tidak butuh Referer (CORS *), jadi setelah master
 * didapat, pemutar mengambilnya langsung dari gateway.
 *
 *   /api/stream/gold              → master siaran GOLD yang sedang live
 *   /api/stream/gold?slug=<slug>  → master satu show
 */

const REFERER = "https://xvistream.biz.id/";
const GATEWAY = "https://st.jkt48connect.com/api/v2/stream";

export const revalidate = 0;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  const target = slug ? `${GATEWAY}/${encodeURIComponent(slug)}` : `${GATEWAY}/playback`;

  let res: Response;
  try {
    res = await fetch(target, {
      headers: { Referer: REFERER, Origin: REFERER },
      cache: "no-store",
    });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: `Tidak bisa menghubungi gateway: ${(e as Error).message}` },
      { status: 502 },
    );
  }

  const text = await res.text();

  if (!res.ok || !text.includes("#EXTM3U")) {
    return NextResponse.json(
      { ok: false, live: false, error: "Tidak ada siaran IDN Live Plus saat ini." },
      { status: 404 },
    );
  }

  // Ekstrak slug yang sedang live (dari parameter di dalam playlist).
  const liveSlug = text.match(/slug=([A-Za-z0-9._-]+)/)?.[1] ?? slug ?? null;
  const resolution = text.match(/RESOLUTION=(\d+x\d+)/)?.[1] ?? null;

  return new NextResponse(text, {
    status: 200,
    headers: {
      "content-type": "application/vnd.apple.mpegurl; charset=utf-8",
      "cache-control": "no-store",
      "x-stream-slug": liveSlug ?? "",
      "x-stream-resolution": resolution ?? "",
    },
  });
}
