"use client";

import { useEffect, useRef, useState } from "react";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";
import type { ChatMessage, Profile } from "@/lib/types";
import { timeAgo } from "@/lib/time";

const BANNED = ["anjing", "bangsat", "kontol", "memek", "ngentot", "goblok", "tai"];

/** Sensor kata kasar sederhana + batas panjang. */
export function sanitize(text: string): { ok: boolean; body: string; reason?: string } {
  const body = text.replace(/\s+/g, " ").trim();
  if (!body) return { ok: false, body, reason: "Pesan kosong." };
  if (body.length > 400) return { ok: false, body, reason: "Pesan terlalu panjang (maks 400)." };
  const lower = body.toLowerCase();
  const hit = BANNED.find((w) => lower.includes(w));
  if (hit) return { ok: false, body, reason: "Pesan mengandung kata yang dilarang." };
  if (/(https?:\/\/|www\.)\S+/i.test(body))
    return { ok: false, body, reason: "Tautan tidak diizinkan di chat." };
  return { ok: true, body };
}

type Props = {
  showId: string;
  initial?: ChatMessage[];
};

export function LiveChat({ showId, initial = [] }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>(initial);
  const [text, setText] = useState("");
  const [me, setMe] = useState<Profile | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);

  useEffect(() => {
    if (!supabaseConfigured) return;
    const sb = createClient();
    let alive = true;

    (async () => {
      const { data } = await sb.auth.getUser();
      if (!alive || !data.user) return;
      const { data: prof } = await sb
        .from("profiles")
        .select("id, username, avatar_url, role")
        .eq("id", data.user.id)
        .maybeSingle();
      if (alive) {
        setMe(
          (prof as Profile) ?? {
            id: data.user.id,
            username: data.user.email?.split("@")[0] ?? "pengguna",
            avatar_url: null,
            role: "user",
          },
        );
      }
    })();

    (async () => {
      const { data } = await sb
        .from("chat_messages")
        .select("*")
        .eq("show_id", showId)
        .eq("deleted", false)
        .order("created_at", { ascending: true })
        .limit(120);
      if (alive && data) setMessages(data as ChatMessage[]);
    })();

    const channel = sb
      .channel(`chat:${showId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "chat_messages", filter: `show_id=eq.${showId}` },
        (payload) => {
          const row = payload.new as ChatMessage;
          setMessages((prev) => {
            if (row.deleted) return prev.filter((m) => m.id !== row.id);
            if (prev.some((m) => m.id === row.id)) {
              return prev.map((m) => (m.id === row.id ? row : m));
            }
            return [...prev, row];
          });
        },
      )
      .subscribe();

    return () => {
      alive = false;
      sb.removeChannel(channel);
    };
  }, [showId]);

  useEffect(() => {
    const el = listRef.current;
    if (el && atBottom.current) el.scrollTop = el.scrollHeight;
  }, [messages]);

  function onScroll() {
    const el = listRef.current;
    if (!el) return;
    atBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    if (!supabaseConfigured) {
      setNotice("Chat butuh konfigurasi Supabase.");
      return;
    }
    if (!me) {
      setNotice("Masuk dulu untuk ikut chat.");
      return;
    }
    const clean = sanitize(text);
    if (!clean.ok) {
      setNotice(clean.reason ?? "Pesan tidak valid.");
      return;
    }
    setSending(true);
    const sb = createClient();
    const { error } = await sb.from("chat_messages").insert({
      show_id: showId,
      user_id: me.id,
      username: me.username ?? "pengguna",
      avatar_url: me.avatar_url,
      body: clean.body,
    });
    setSending(false);
    if (error) {
      setNotice(
        error.message.toLowerCase().includes("row-level security")
          ? "Kamu sedang dibatasi (mute/ban) di chat ini."
          : "Gagal mengirim pesan.",
      );
      return;
    }
    setText("");
  }

  async function remove(id: string) {
    const sb = createClient();
    await sb.from("chat_messages").update({ deleted: true }).eq("id", id);
  }

  const isAdmin = me?.role === "admin";
  const placeholder = !supabaseConfigured
    ? "Chat belum dikonfigurasi"
    : me
      ? "Tulis pesan…"
      : "Masuk untuk chat";

  return (
    <div className="card flex h-[460px] flex-col overflow-hidden lg:h-full">
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <span className="label">Live Chat</span>
        <span className="text-[12px] font-semibold text-mute">{messages.length} pesan</span>
      </div>

      <div ref={listRef} onScroll={onScroll} className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {messages.length === 0 && (
          <p className="py-10 text-center text-[13px] text-mute">
            Belum ada pesan. Jadilah yang pertama!
          </p>
        )}
        {messages.map((m) => (
          <div key={m.id} className="group flex gap-2.5">
            <div className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-full bg-card text-[11px] font-bold text-dim">
              {m.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.avatar_url} alt="" className="h-full w-full object-cover" />
              ) : (
                (m.username?.[0] ?? "?").toUpperCase()
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2">
                <span className="truncate text-[13px] font-bold">{m.username}</span>
                <span className="shrink-0 text-[11px] text-mute">{timeAgo(m.created_at)}</span>
                {isAdmin && (
                  <button
                    onClick={() => remove(m.id)}
                    className="ml-auto hidden shrink-0 text-[11px] font-semibold text-mute hover:text-accent group-hover:block"
                  >
                    hapus
                  </button>
                )}
              </div>
              <p className="break-words text-[13.5px] leading-snug text-dim">{m.body}</p>
            </div>
          </div>
        ))}
      </div>

      {notice && (
        <div className="border-t border-line bg-accent/10 px-4 py-2 text-[12px] font-semibold text-accent">
          {notice}
        </div>
      )}

      <form onSubmit={send} className="flex items-center gap-2 border-t border-line p-3">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={placeholder}
          disabled={!me}
          maxLength={400}
          className="field !py-2.5"
        />
        <button type="submit" disabled={!me || sending} className="btn btn-primary !px-4 !py-2.5">
          Kirim
        </button>
      </form>
    </div>
  );
}
