"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  src: string;
  title?: string;
  poster?: string;
  isLive?: boolean;
};

/**
 * Pemutar HLS responsif berbasis hls.js.
 * Kontrol: play/pause, volume, fullscreen, indikator loading, badge LIVE.
 */
export function HlsPlayer({ src, title, poster, isLive = false }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [levels, setLevels] = useState<string[]>([]);
  const [level, setLevel] = useState(-1);
  const [showLevels, setShowLevels] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;

    let hls: import("hls.js").default | null = null;
    let cancelled = false;

    setLoading(true);
    setError(null);
    setLevels([]);

    async function attach() {
      const Hls = (await import("hls.js")).default;
      if (cancelled || !video) return;

      // Safari/iOS punya HLS native.
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = src;
        return;
      }
      if (!Hls.isSupported()) {
        setError("Pemutar HLS tidak didukung browser ini.");
        return;
      }

      hls = new Hls({ lowLatencyMode: true, enableWorker: true });
      hls.loadSource(src);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, (_e, data) => {
        setLevels(data.levels.map((l) => (l.height ? `${l.height}p` : `${Math.round((l.bitrate ?? 0) / 1000)}k`)));
        setLoading(false);
      });
      hls.on(Hls.Events.LEVEL_SWITCHED, (_e, data) => setLevel(data.level));
      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (data.fatal) {
          setLoading(false);
          setError(
            data.type === "networkError"
              ? "Stream tidak bisa dimuat. Mungkin siaran sudah berakhir."
              : "Terjadi kesalahan saat memutar stream.",
          );
        }
      });
    }

    attach();

    const onPlaying = () => {
      setPlaying(true);
      setLoading(false);
    };
    const onPause = () => setPlaying(false);
    const onWaiting = () => setLoading(true);
    const onPlayable = () => setLoading(false);
    const onErr = () => {
      setLoading(false);
      setError("Stream tidak bisa diputar.");
    };

    video.addEventListener("playing", onPlaying);
    video.addEventListener("pause", onPause);
    video.addEventListener("waiting", onWaiting);
    video.addEventListener("canplay", onPlayable);
    video.addEventListener("error", onErr);

    return () => {
      cancelled = true;
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("pause", onPause);
      video.removeEventListener("waiting", onWaiting);
      video.removeEventListener("canplay", onPlayable);
      video.removeEventListener("error", onErr);
      hls?.destroy();
    };
  }, [src]);

  function toggle() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => setError("Tekan play lagi untuk memulai."));
    else v.pause();
  }

  function onVolume(val: number) {
    const v = videoRef.current;
    if (!v) return;
    v.volume = val;
    v.muted = val === 0;
    setVolume(val);
    setMuted(val === 0);
  }

  function toggleMute() {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  }

  function fullscreen() {
    const el = wrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  }

  function pickLevel(i: number) {
    const v = videoRef.current as HTMLVideoElement & { hls?: import("hls.js").default };
    setLevel(i);
    setShowLevels(false);
    // hls.js instance disimpan pada elemen oleh hls.attachMedia
    const anyV = v as unknown as { hls?: { currentLevel: number } };
    if (anyV.hls) anyV.hls.currentLevel = i;
  }

  return (
    <div ref={wrapRef} className="group relative w-full overflow-hidden rounded-2xl border border-line bg-black">
      <div className="relative aspect-video w-full">
        <video
          ref={videoRef}
          poster={poster}
          playsInline
          controls={false}
          className="h-full w-full bg-black"
          onClick={toggle}
        />

        {loading && !error && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center bg-black/40">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-white" />
          </div>
        )}

        {error && (
          <div className="absolute inset-0 grid place-items-center bg-black/80 px-6 text-center">
            <div>
              <p className="text-sm font-semibold text-white">{error}</p>
              <button onClick={() => setError(null)} className="btn btn-ghost mt-4 !py-2 !px-4 !text-[13px]">
                Coba lagi
              </button>
            </div>
          </div>
        )}

        {isLive && !error && (
          <div className="absolute left-3 top-3 inline-flex items-center gap-2 rounded-lg bg-black/70 px-2.5 py-1.5 text-[11px] font-black tracking-wider text-white backdrop-blur">
            <span className="live-dot" /> LIVE
          </div>
        )}

        {title && !error && (
          <div className="pointer-events-none absolute right-3 top-3 max-w-[60%] truncate rounded-lg bg-black/70 px-2.5 py-1.5 text-[12px] font-semibold text-white/90 backdrop-blur">
            {title}
          </div>
        )}

        {/* Kontrol */}
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/85 to-transparent px-3 pb-3 pt-10 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
          <button
            onClick={toggle}
            aria-label={playing ? "Jeda" : "Putar"}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/95 text-black"
          >
            {playing ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z" /></svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
            )}
          </button>

          <button onClick={toggleMute} aria-label="Bisukan" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 text-white">
            {muted || volume === 0 ? (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.6 3 3.2-3.2-1.4-1.4L15.2 10.6 12 7.4 10.6 8.8 13.8 12l-3.2 3.2 1.4 1.4 3.2-3.2 3.2 3.2 1.4-1.4z" /></svg>
            ) : (
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a6.8 6.8 0 0 1 0 13.4v2.1a8.9 8.9 0 0 0 0-17.6z" /></svg>
            )}
          </button>

          <input
            aria-label="Volume"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            onChange={(e) => onVolume(Number(e.target.value))}
            className="h-1 w-24 accent-white"
          />

          <div className="ml-auto flex items-center gap-2">
            {levels.length > 0 && (
              <div className="relative">
                <button
                  onClick={() => setShowLevels((v) => !v)}
                  className="rounded-lg bg-white/15 px-2.5 py-1.5 text-[12px] font-bold text-white"
                >
                  {level >= 0 && levels[level] ? levels[level] : "Auto"}
                </button>
                {showLevels && (
                  <div className="absolute bottom-10 right-0 min-w-[92px] overflow-hidden rounded-lg border border-white/15 bg-black/90 py-1 backdrop-blur">
                    <button onClick={() => pickLevel(-1)} className={`block w-full px-3 py-1.5 text-left text-[12px] font-semibold ${level === -1 ? "text-accent" : "text-white/85"}`}>
                      Auto
                    </button>
                    {levels.map((l, i) => (
                      <button key={l + i} onClick={() => pickLevel(i)} className={`block w-full px-3 py-1.5 text-left text-[12px] font-semibold ${level === i ? "text-accent" : "text-white/85"}`}>
                        {l}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            <button onClick={fullscreen} aria-label="Layar penuh" className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-white">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z" /></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
