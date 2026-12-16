import { NextResponse } from "next/server";
import { getLiveCount, getTheater, getShowDetail, ApiError } from "@/lib/jkt48connect";

export const revalidate = 120;

/**
 * Proxy server-side ke JKT48Connect.
 * API key tidak pernah sampai ke browser.
 *   /api/jkt48?resource=theater&perpage=30
 *   /api/jkt48?resource=show&id=SHCD32
 *   /api/jkt48?resource=live
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const resource = searchParams.get("resource") ?? "theater";

  try {
    switch (resource) {
      case "theater": {
        const perpage = Math.min(Number(searchParams.get("perpage") ?? 30) || 30, 60);
        return NextResponse.json({ ok: true, data: await getTheater(perpage) });
      }
      case "show": {
        const id = searchParams.get("id");
        if (!id) return NextResponse.json({ ok: false, error: "id wajib" }, { status: 400 });
        const show = await getShowDetail(id);
        if (!show) return NextResponse.json({ ok: false, error: "Show tidak ditemukan" }, { status: 404 });
        return NextResponse.json({ ok: true, data: show });
      }
      case "live": {
        return NextResponse.json({ ok: true, data: { count: await getLiveCount() } });
      }
      default:
        return NextResponse.json({ ok: false, error: "resource tidak dikenal" }, { status: 400 });
    }
  } catch (e) {
    const err = e as ApiError;
    return NextResponse.json(
      { ok: false, error: err.message ?? "Gagal mengambil data" },
      { status: err.status ?? 502 },
    );
  }
}
