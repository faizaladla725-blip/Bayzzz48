"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";

/** Tombol pengingat show — simpan ke tabel reminders. */
export function ReminderButton({ showId }: { showId: string }) {
  const [state, setState] = useState<"idle" | "saved" | "busy" | "anon">("idle");

  useEffect(() => {
    if (!supabaseConfigured) return setState("anon");
    const sb = createClient();
    let alive = true;
    (async () => {
      const { data } = await sb.auth.getUser();
      if (!alive) return;
      if (!data.user) return setState("anon");
      const { data: row } = await sb
        .from("reminders")
        .select("id")
        .eq("show_id", showId)
        .maybeSingle();
      if (alive && row) setState("saved");
    })();
    return () => {
      alive = false;
    };
  }, [showId]);

  async function toggle() {
    if (!supabaseConfigured || state === "anon") return;
    setState("busy");
    const sb = createClient();
    const { data } = await sb.auth.getUser();
    if (!data.user) return setState("anon");

    if (state === "saved") {
      await sb.from("reminders").delete().eq("show_id", showId);
      setState("idle");
    } else {
      await sb.from("reminders").insert({ user_id: data.user.id, show_id: showId });
      setState("saved");
    }
  }

  if (state === "anon") {
    return (
      <Link href="/login" className="btn btn-ghost !py-2.5 !px-4 !text-[13px]">
        Masuk untuk pengingat
      </Link>
    );
  }

  return (
    <button onClick={toggle} disabled={state === "busy"} className="btn btn-ghost !py-2.5 !px-4 !text-[13px]">
      {state === "saved" ? "🔔 Pengingat aktif" : "Ingatkan saya"}
    </button>
  );
}
