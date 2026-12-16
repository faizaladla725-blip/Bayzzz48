"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: "err" | "ok"; text: string } | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!supabaseConfigured) {
      setMsg({ type: "err", text: "Supabase belum dikonfigurasi." });
      return;
    }
    setBusy(true);
    const sb = createClient();

    if (mode === "register") {
      const { error } = await sb.auth.signUp({
        email,
        password,
        options: { data: { username: username || email.split("@")[0] } },
      });
      setBusy(false);
      if (error) return setMsg({ type: "err", text: error.message });
      setMsg({ type: "ok", text: "Akun dibuat. Cek email bila verifikasi diminta, lalu masuk." });
      return;
    }

    const { error } = await sb.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) return setMsg({ type: "err", text: error.message });
    router.push("/profile");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="card mx-auto w-full max-w-md p-6 md:p-8">
      <h1 className="text-2xl font-black tracking-tight">
        {mode === "login" ? "Masuk" : "Daftar"}
      </h1>
      <p className="mt-2 text-[13px] text-mute">
        {mode === "login"
          ? "Masuk untuk ikut live chat dan menyimpan pengingat show."
          : "Buat akun untuk ikut live chat dan menyimpan pengingat."}
      </p>

      <div className="mt-6 space-y-4">
        {mode === "register" && (
          <div>
            <label className="label" htmlFor="username">Nama tampilan</label>
            <input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="oshi-ku"
              className="field mt-2"
            />
          </div>
        )}
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="kamu@email.com"
            className="field mt-2"
          />
        </div>
        <div>
          <label className="label" htmlFor="password">Kata sandi</label>
          <input
            id="password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="min. 6 karakter"
            className="field mt-2"
          />
        </div>
      </div>

      {msg && (
        <p
          className={`mt-4 rounded-lg px-3 py-2 text-[12.5px] font-semibold ${
            msg.type === "err" ? "bg-accent/10 text-accent" : "bg-ok/10 text-ok"
          }`}
        >
          {msg.text}
        </p>
      )}

      <button type="submit" disabled={busy} className="btn btn-primary mt-6 w-full">
        {busy ? "Memproses…" : mode === "login" ? "Masuk" : "Daftar"}
      </button>

      <p className="mt-5 text-center text-[13px] text-mute">
        {mode === "login" ? (
          <>
            Belum punya akun?{" "}
            <Link href="/register" className="font-semibold text-fg hover:text-accent">
              Daftar
            </Link>
          </>
        ) : (
          <>
            Sudah punya akun?{" "}
            <Link href="/login" className="font-semibold text-fg hover:text-accent">
              Masuk
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
