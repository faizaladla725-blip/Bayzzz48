import type { Metadata } from "next";
import { getTheater, ApiError } from "@/lib/jkt48connect";
import type { Show } from "@/lib/types";
import { ShowCatalog } from "@/components/ShowCatalog";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Katalog Show" };

export default async function ShowsPage() {
  let shows: Show[] = [];
  let failed = false;
  try {
    shows = await getTheater(60);
  } catch (e) {
    failed = e instanceof ApiError;
  }

  return (
    <div className="wrap py-8 md:py-12">
      <p className="label">Katalog</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight md:text-4xl">Semua Show</h1>
      <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-dim">
        Cari dan telusuri show teater JKT48 berdasarkan judul dan status.
      </p>

      {failed ? (
        <p className="mt-8 rounded-xl border border-line bg-card px-4 py-3 text-[13px] text-dim">
          Gagal memuat katalog dari API JKT48Connect. Coba muat ulang sebentar lagi.
        </p>
      ) : (
        <ShowCatalog shows={shows} />
      )}
    </div>
  );
}
