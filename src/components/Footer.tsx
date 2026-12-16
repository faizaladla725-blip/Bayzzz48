export function Footer() {
  return (
    <footer className="mt-20 border-t border-line">
      <div className="wrap py-10 grid gap-6 md:grid-cols-2">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-accent text-sm font-black text-white">
              J
            </span>
            <span className="text-sm font-extrabold">
              JKT48<span className="text-dim font-semibold"> STREAM</span>
            </span>
          </div>
          <p className="mt-3 max-w-md text-[13px] leading-relaxed text-mute">
            Proyek independen penggemar. Tidak berafiliasi resmi dengan JKT48 maupun manajemennya.
            Data jadwal bersumber dari JKT48Connect API.
          </p>
        </div>
        <div className="md:text-right">
          <p className="label">Catatan</p>
          <p className="mt-2 text-[13px] leading-relaxed text-mute">
            Penggunaan logo, foto, dan konten streaming mengikuti izin pemegang hak.
            Tidak ada konten berbayar yang disiarkan ulang tanpa izin.
          </p>
        </div>
      </div>
      <div className="hairline">
        <div className="wrap flex flex-col sm:flex-row items-center justify-between gap-2 py-4 text-[12px] text-mute">
          <span>© {new Date().getFullYear()} JKT48 STREAM</span>
          <span>Dibuat untuk penggemar · Data: JKT48Connect</span>
        </div>
      </div>
    </footer>
  );
}
