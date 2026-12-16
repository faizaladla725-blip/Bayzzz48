// Tipe data bersama untuk JKT48 STREAM

export type Show = {
  id: string;
  title: string;
  team?: string | null;
  startDate: string; // ISO
  endDate?: string | null;
  memberCount?: number;
  members?: Member[];
  setlist?: string | null;
  url?: string | null;
};

export type Member = {
  id: number | string;
  name: string;
  img?: string | null;
  urlKey?: string | null;
};

export type ShowStatus = "UPCOMING" | "LIVE" | "ENDED";

export type StreamRow = {
  id: string;
  show_id: string;
  status: ShowStatus;
  playback_url: string | null;
  title?: string | null;
  started_at?: string | null;
  ended_at?: string | null;
  is_live: boolean;
  created_at?: string;
};

export type ChatMessage = {
  id: string;
  show_id: string;
  user_id: string;
  username: string;
  avatar_url: string | null;
  body: string;
  created_at: string;
  deleted?: boolean;
};

export type Profile = {
  id: string;
  username: string | null;
  avatar_url: string | null;
  role: "user" | "admin";
  created_at?: string;
};

export type Recording = {
  id: string;
  show_id?: string | null;
  title: string;
  date?: string | null;
  thumbnail?: string | null;
  video_url?: string | null;
  youtube_url?: string | null;
  duration?: number | null;
};
