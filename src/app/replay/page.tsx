import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/client";
import type { Recording } from "@/lib/types";
import { ReplayBrowser } from "@/components/ReplayBrowser";

export const revalidate = 60;
export const metadata: Metadata = { title: "Replay" };

async function loadRecordings(): Promise<Recording[]> {
  if (!supabaseConfigured) return [];
  try {
    const sb = await createClient();
    const { data } = await sb
      .from("recordings")
      .select("*")
      .order("date", { ascending: false })
      .limit(60);
    return (data as Recording[]) ?? [];
  } catch {
    return [];
  }
}

export default async function ReplayPage() {
  const items = await loadRecordings();

  return (
    <div className="wrap py-8 md:py-12">
      <p className="label">Arsip</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight md:text-4xl">Replay Show</h1>
      <p className="mt-3 max-w-xl text-[14px] leading-relaxed text-dim">
        Koleksi rekaman show. Hanya menampilkan rekaman yang tersedia secara sah.
      </p>

      {!supabaseConfigured ? (
        <p className="mt-8 rounded-xl border border-line bg-card px-4 py-3 text-[13px] text-dim">
          Replay butuh koneksi Supabase. Isi <code className="text-fg">NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
          <code className="text-fg">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> untuk mengaktifkan.
        </p>
      ) : (
        <ReplayBrowser items={items} />
      )}
    </div>
  );
}
