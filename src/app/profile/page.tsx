"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";

export default function ProfilePage() {
  const router = useRouter();
  const [me, setMe] = useState<Profile | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!supabaseConfigured) {
      setLoading(false);
      return;
    }
    const sb = createClient();
    (async () => {
      const { data } = await sb.auth.getUser();
      if (!data.user) {
        setLoading(false);
        return;
      }
      setEmail(data.user.email ?? null);
      const { data: prof } = await sb
        .from("profiles")
        .select("id, username, avatar_url, role")
        .eq("id", data.user.id)
        .maybeSingle();
      const p = (prof as Profile) ?? {
        id: data.user.id,
        username: data.user.email?.split("@")[0] ?? "pengguna",
        avatar_url: null,
        role: "user" as const,
      };
      setMe(p);
      setUsername(p.username ?? "");
      setLoading(false);
    })();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!me) return;
    setBusy(true);
    setMsg(null);
    const sb = createClient();
    const { error } = await sb.from("profiles").update({ username }).eq("id", me.id);
    setBusy(false);
    setMsg(error ? "Gagal menyimpan: " + error.message : "Profil tersimpan.");
  }

  async function logout() {
    const sb = createClient();
    await sb.auth.signOut();
    router.push("/");
    router.refresh();
  }

  if (loading) {
    return (
      <div className="wrap py-16">
        <div className="mx-auto h-64 w-full max-w-md skel" />
      </div>
    );
  }

  if (!supabaseConfigured || !me) {
    return (
      <div className="wrap py-16">
        <div className="card mx-auto max-w-md p-8 text-center">
          <h1 className="text-xl font-black">Belum masuk</h1>
          <p className="mt-2 text-[13px] text-mute">
            Masuk untuk mengelola profil, live chat, dan pengingat show.
          </p>
          <Link href="/login" className="btn btn-primary mt-5">
            Masuk
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="wrap py-12">
      <div className="card mx-auto max-w-md p-6 md:p-8">
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 place-items-center rounded-full bg-elev text-lg font-black text-dim">
            {(me.username?.[0] ?? "?").toUpperCase()}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-black">{me.username ?? "pengguna"}</h1>
            <p className="truncate text-[13px] text-mute">{email}</p>
          </div>
          {me.role === "admin" && (
            <span className="ml-auto rounded-md bg-accent/15 px-2 py-1 text-[10px] font-black tracking-wider text-accent">
              ADMIN
            </span>
          )}
        </div>

        <form onSubmit={save} className="mt-7 space-y-4">
          <div>
            <label className="label" htmlFor="uname">Nama tampilan</label>
            <input
              id="uname"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="field mt-2"
            />
          </div>
          {msg && <p className="text-[12.5px] font-semibold text-dim">{msg}</p>}
          <button type="submit" disabled={busy} className="btn btn-primary w-full">
            {busy ? "Menyimpan…" : "Simpan profil"}
          </button>
        </form>

        <div className="mt-6 flex items-center gap-3">
          {me.role === "admin" && (
            <Link href="/admin" className="btn btn-ghost flex-1">
              Admin
            </Link>
          )}
          <button onClick={logout} className="btn btn-ghost flex-1">
            Keluar
          </button>
        </div>
      </div>
    </div>
  );
}
