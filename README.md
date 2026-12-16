# JKT48 STREAM

Website streaming show theater JKT48 — jadwal otomatis, countdown, live streaming HLS,
live chat real-time, katalog show, replay, auth, dan admin dashboard.

> Proyek independen penggemar. Tidak berafiliasi resmi dengan JKT48.

## Stack

Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · Supabase (Auth/DB/Realtime) · hls.js · Vercel

## Mulai

```bash
npm install
cp .env.example .env.local   # isi kredensial
npm run dev
```

## Environment

| Variabel | Wajib | Keterangan |
|---|---|---|
| `JKT48CONNECT_API_KEY` | ya | Key `jkc_…` dari dashboard JKT48Connect. **Server-side saja.** |
| `JKT48CONNECT_BASE` | tidak | Default `https://api.jkt48connect.app` |
| `NEXT_PUBLIC_SUPABASE_URL` | ya | URL proyek Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ya | Anon key Supabase |
| `NEXT_PUBLIC_SITE_URL` | tidak | URL situs (untuk metadata) |

## Database

Jalankan `supabase/schema.sql` di Supabase SQL Editor. Membuat: `profiles`, `shows`,
`theater_schedules`, `streams`, `chat_messages`, `chat_moderation`, `reminders`,
`recordings` + RLS + trigger profil otomatis + Realtime untuk chat.

Jadikan akun pertama admin:

```sql
update public.profiles set role = 'admin' where id = '<uuid-user>';
```

## Rute

| Rute | Isi |
|---|---|
| `/` | Hero, status LIVE, countdown, show mendatang |
| `/theater` | Jadwal teater (JKT48Connect) |
| `/live` | Pemutar HLS + live chat |
| `/shows` | Katalog + pencarian |
| `/replay` | Rekaman |
| `/watch/:id` | Halaman menonton |
| `/login`, `/register`, `/profile` | Auth |
| `/admin` | Dashboard admin |

## Catatan teknis

- **API key tidak pernah ke browser.** `src/lib/jkt48connect.ts` memakai `server-only`;
  akses data lewat `/api/jkt48`.
- **IDN Live Plus (GOLD)**: gateway `st.jkt48connect.com` menolak request tanpa
  `Referer` yang benar, dan browser tidak bisa menyetel `Referer`. Karena itu
  `/api/stream/gold` mengambil master playlist dari server lalu meneruskannya.
  Sub-playlist & segmen terbuka (CORS `*`), jadi pemutar mengambil langsung.
- Halaman data memakai `dynamic = "force-dynamic"` agar jadwal selalu segar.
- Bila JKT48Connect gagal, UI menampilkan pesan jelas — bukan data palsu.

## Verifikasi

```bash
npx tsc --noEmit -p tsconfig.json   # 0 error
npm run build                       # 13 rute
```
