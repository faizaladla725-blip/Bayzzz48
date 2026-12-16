"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { supabaseConfigured } from "@/lib/supabase/client";

const LINKS = [
  { href: "/", label: "Home", icon: "✦" },
  { href: "/theater", label: "Theater", icon: "♡" },
  { href: "/live", label: "Live", icon: "▶" },
  { href: "/shows", label: "Shows", icon: "✧" },
  { href: "/replay", label: "Replay", icon: "▣" },
];

export function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-xl">
      <div className="wrap flex h-[68px] items-center gap-5">
        <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="JKT48 Stream beranda">
          <span className="relative grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-[#ff55a5] via-[#e879c4] to-[#a78bfa] text-lg font-black text-[#260d25] shadow-lg shadow-pink-500/20">
            48<span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#100b1a] bg-[#7de7f2]" />
          </span>
          <span className="leading-tight">
            <span className="block text-[14px] font-black tracking-[.12em]">JKT48 <span className="text-[#ff79b8]">STREAM</span></span>
            <span className="mt-0.5 block text-[9px] font-bold tracking-[.2em] text-mute">YOUR THEATER SIDEQUEST</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 rounded-full border border-white/5 bg-white/[.035] p-1">
          {LINKS.map((l) => {
            const active = l.href === "/" ? path === "/" : path.startsWith(l.href);
            return (
              <Link key={l.href} href={l.href} className={`flex items-center gap-2 rounded-full px-3.5 py-2 text-[12px] font-extrabold transition ${active ? "bg-gradient-to-r from-[#ff55a5]/20 to-[#a78bfa]/20 text-white shadow-inner" : "text-dim hover:bg-white/5 hover:text-fg"}`}>
                <span className={active ? "text-[#ff79b8]" : "text-mute"}>{l.icon}</span>{l.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <span className="hidden lg:inline-flex items-center gap-1.5 rounded-full border border-[#75e6bd]/20 bg-[#75e6bd]/[.07] px-3 py-2 text-[10px] font-black tracking-wider text-[#75e6bd]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#75e6bd]" /> WOTA ZONE
          </span>
          {supabaseConfigured ? (
            <Link href="/profile" className="hidden sm:inline-flex btn btn-ghost !rounded-full !px-4 !py-2 !text-[12px]">Akun ↗</Link>
          ) : (
            <Link href="/login" className="hidden sm:inline-flex btn btn-ghost !rounded-full !px-4 !py-2 !text-[12px]">Masuk ↗</Link>
          )}
          <button aria-label="Menu" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="md:hidden grid h-10 w-10 place-items-center rounded-xl border border-line bg-white/[.04] text-lg">
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-line bg-[#0c0814]/95 backdrop-blur-xl">
          <div className="wrap grid grid-cols-2 gap-2 py-3">
            {LINKS.map((l) => {
              const active = l.href === "/" ? path === "/" : path.startsWith(l.href);
              return <Link key={l.href} href={l.href} className={`flex items-center gap-2 rounded-xl border px-3 py-3 text-sm font-bold ${active ? "border-[#ff55a5]/40 bg-[#ff55a5]/10 text-white" : "border-white/5 bg-white/[.025] text-dim"}`}><span className="text-[#ff79b8]">{l.icon}</span>{l.label}</Link>;
            })}
            <Link href="/profile" className="col-span-2 rounded-xl border border-white/5 bg-white/[.025] px-3 py-3 text-sm font-bold text-dim">Profil / Akun ↗</Link>
          </div>
        </div>
      )}
    </header>
  );
}
