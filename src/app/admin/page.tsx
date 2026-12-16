"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";
import type { Profile, StreamRow, ChatMessage } from "@/lib/types";
import { formatJamWib } from "@/lib/time";

type Tab = "stream" | "users" | "chat" | "stats";

export default function AdminPage() {
  const [role, setRole] = useState<"loading" | "admin" | "denied" | "anon">("loading");
  const [tab, setTab] = useState<Tab>("stream");
  const [streams, setStreams] = useState<StreamRow[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [msgs, setMsgs] = useState<ChatMessage[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  // Form stream baru
  const [showId, setShowId] = useState("");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState<"UPCOMING" | "LIVE" | "ENDED">("UPCOMING");

  useEffect(() => {
    if (!supabaseConfigured) return setRole("anon");
    const sb = createClient();
    (async () => {
      const { data } = await sb.auth.getUser();
      if (!data.user) return setRole("anon");
      const { data: prof } = await sb.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
      if ((prof as Profile | null)?.role !== "admin") return setRole("denied");
      setRole("admin");
      await refresh();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function refresh() {
    const sb = createClient();
    const [s, u, m] = await Promise.all([
      sb.from("streams").select("*").order("created_at", { ascending: false }).limit(50),
      sb.from("profiles").select("*").order("created_at", { ascending: false }).limit(100),
      sb.from("chat_messages").select("*").order("created_at", { ascending: false }).limit(100),
    ]);
    setStreams((s.data as StreamRow[]) ?? []);
    setUsers((u.data as Profile[]) ?? []);
    setMsgs((m.data as ChatMessage[]) ?? []);
  }

  async function addStream(e: React.FormEvent) {
    e.preventDefault();
    const sb = createClient();
    const { error } = await sb.from("streams").insert({
      show_id: showId,
      title,
      playback_url: url || null,
      status,
      is_live: status === "LIVE",
      started_at: status === "LIVE" ? new Date().toISOString() : null,
    });
    setNotice(error ? "Gagal: " + error.message : "Stream ditambahkan.");
    if (!error) {
      setShowId("");
      setTitle("");
      setUrl("");
      await refresh();
    }
  }

  async function setStreamStatus(row: StreamRow, next: StreamRow["status"]) {
    const sb = createClient();
    await sb
      .from("streams")
      .update({
        status: next,
        is_live: next === "LIVE",
        ended_at: next === "ENDED" ? new Date().toISOString() : null,
      })
      .eq("id", row.id);
    await refresh();
  }

  async function setRoleOf(p: Profile, next: "user" | "admin") {
    const sb = createClient();
    await sb.from("profiles").update({ role: next }).eq("id", p.id);
    await refresh();
  }

  async function moderate(p: Profile, action: "mute" | "ban") {
    const sb = createClient();
    const until = action === "mute" ? new Date(Date.now() + 30 * 60000).toISOString() : null;
    await sb.from("chat_moderation").upsert(
      { user_id: p.id, action, until, show_id: null },
      { onConflict: "show_id,user_id,action" },
    );
    setNotice(action === "mute" ? "Pengguna dibisukan 30 menit." : "Pengguna diblokir.");
  }

  async function deleteMsg(id: string) {
    const sb = createClient();
    await sb.from("chat_messages").update({ deleted: true }).eq("id", id);
    await refresh();
  }

  if (role === "loading") {
    return <div className="wrap py-16"><div className="h-64 w-full skel" /></div>;
  }

  if (role !== "admin") {
    return (
      <div className="wrap py-16">
        <div className="card mx-auto max-w-md p-8 text-center">
          <h1 className="text-xl font-black">Akses ditolak</h1>
          <p className="mt-2 text-[13px] text-mute">
            {role === "anon" ? "Masuk sebagai admin untuk membuka halaman ini." : "Akun ini bukan admin."}
          </p>
          <Link href={role === "anon" ? "/login" : "/"} className="btn btn-primary mt-5">
            {role === "anon" ? "Masuk" : "Ke beranda"}
          </Link>
        </div>
      </div>
    );
  }

  const TABS: { key: Tab; label: string }[] = [
    { key: "stream", label: "Stream" },
    { key: "users", label: "Pengguna" },
    { key: "chat", label: "Moderasi Chat" },
    { key: "stats", label: "Statistik" },
  ];

  return (
    <div className="wrap py-8 md:py-12">
      <p className="label">Dashboard</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight">Admin</h1>

      <div className="mt-7 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} data-active={tab === t.key} className="chip">
            {t.label}
          </button>
        ))}
      </div>

      {notice && (
        <p className="mt-5 rounded-lg bg-card px-3 py-2 text-[12.5px] font-semibold text-dim">{notice}</p>
      )}

      {tab === "stream" && (
        <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <form onSubmit={addStream} className="card h-fit p-5">
            <p className="label">Tambah / Atur Stream</p>
            <div className="mt-4 space-y-3">
              <input value={showId} onChange={(e) => setShowId(e.target.value)} placeholder="ID show (mis. SHCD32)" className="field" required />
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Judul" className="field" />
              <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="URL HLS (.m3u8)" className="field" />
              <select value={status} onChange={(e) => setStatus(e.target.value as typeof status)} className="field">
                <option value="UPCOMING">UPCOMING</option>
                <option value="LIVE">LIVE</option>
                <option value="ENDED">ENDED</option>
              </select>
            </div>
            <button type="submit" className="btn btn-primary mt-4 w-full">Simpan</button>
          </form>

          <div className="space-y-3">
            {streams.length === 0 && <p className="card p-5 text-[13px] text-mute">Belum ada stream.</p>}
            {streams.map((s) => (
              <div key={s.id} className="card flex items-center gap-4 p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-bold">{s.title || s.show_id}</p>
                  <p className="text-[12px] text-mute">
                    {s.show_id} · {s.status} {s.started_at ? `· ${formatJamWib(s.started_at)}` : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setStreamStatus(s, "LIVE")} className="chip">LIVE</button>
                  <button onClick={() => setStreamStatus(s, "ENDED")} className="chip">ENDED</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="mt-7 space-y-3">
          {users.map((u) => (
            <div key={u.id} className="card flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-bold">{u.username ?? "(tanpa nama)"}</p>
                <p className="truncate text-[12px] text-mute">{u.id}</p>
              </div>
              <span className="chip" data-active={u.role === "admin"}>{u.role}</span>
              <button onClick={() => setRoleOf(u, u.role === "admin" ? "user" : "admin")} className="chip">
                {u.role === "admin" ? "Jadikan user" : "Jadikan admin"}
              </button>
              <button onClick={() => moderate(u, "mute")} className="chip">Mute 30m</button>
              <button onClick={() => moderate(u, "ban")} className="chip">Ban</button>
            </div>
          ))}
          {users.length === 0 && <p className="card p-5 text-[13px] text-mute">Belum ada pengguna.</p>}
        </div>
      )}

      {tab === "chat" && (
        <div className="mt-7 space-y-2">
          {msgs.map((m) => (
            <div key={m.id} className="card flex items-center gap-3 p-3.5">
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-bold text-dim">
                  {m.username} <span className="text-mute">· {m.show_id}</span>
                  {m.deleted && <span className="ml-2 text-accent">(dihapus)</span>}
                </p>
                <p className="truncate text-[13.5px]">{m.body}</p>
              </div>
              {!m.deleted && (
                <button onClick={() => deleteMsg(m.id)} className="chip">Hapus</button>
              )}
            </div>
          ))}
          {msgs.length === 0 && <p className="card p-5 text-[13px] text-mute">Belum ada pesan.</p>}
        </div>
      )}

      {tab === "stats" && (
        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          {[
            { label: "Stream", value: streams.length },
            { label: "Pengguna", value: users.length },
            { label: "Pesan chat", value: msgs.length },
          ].map((s) => (
            <div key={s.label} className="card p-5">
              <p className="label">{s.label}</p>
              <p className="mt-2 text-3xl font-black">{s.value}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
