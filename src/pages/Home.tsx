import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  Github,
  Instagram,
  Newspaper,
  Pause,
  Phone,
  Play,
  Send,
  SkipBack,
  SkipForward,
  Zap,
  Volume2,
  VolumeX,
} from "lucide-react";
import { SiNike } from "react-icons/si";

import yorMusic from "./yor.mp3";
import prichinMusic from "./prichin.mp3";

import video0 from "./video.mp4";
import video1 from "./video1.mp4";
import video2 from "./video2.mp4";
import video3 from "./video3.mp4";

import photo from "./rasm2.jpg";

const TRACKS = [
  { title: "Yor", artist: "G‘aybulla Tursunov", src: yorMusic, color: "#818cf8" },
  { title: "100 причин", artist: "Xcho, Пабло, Mr Lambo", src: prichinMusic, color: "#34d399" },
];

const VIDEOS = [video0, video1, video2, video3];

const LINKS = [
  { name: "Telegram", note: "@erkinovziyodullo", url: "https://t.me/erkinovziyodullo", icon: Send, bg: "rgba(56,189,248,0.16)", fg: "#38bdf8" },
  { name: "Instagram", note: "erkinov_ziyodulla1", url: "https://www.instagram.com/erkinov_ziyodulla1", icon: Instagram, bg: "rgba(244,114,182,0.16)", fg: "#f472b6" },
  { name: "GitHub", note: "ziyodullo1234", url: "https://github.com/ziyodullo1234", icon: Github, bg: "rgba(167,139,250,0.16)", fg: "#a78bfa" },
  { name: "Mutolaa", note: "Kitoblar", url: "https://apps.apple.com/us/app/mutolaa/id6475738561", icon: BookOpen, bg: "rgba(251,191,36,0.16)", fg: "#fbbf24" },
  { name: "Qo‘ng‘iroq", note: "+998 95 057 10 17", url: "tel:+998950571017", icon: Phone, bg: "rgba(52,211,153,0.16)", fg: "#34d399", span: true },
];

const mmss = (s: number) =>
  `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/* ==================== YENGIL QOR (GPU, 120Hz) ==================== */
const SNOW_COUNT = 34;
const SNOW = Array.from({ length: SNOW_COUNT }, (_, i) => {
  const size = 2 + (i % 4); // 2-5px
  const left = (i * 37) % 100;
  const dur = 9 + ((i * 7) % 11); // 9-19s
  const delay = -((i * 3) % 15);
  const drift = (i % 2 === 0 ? 1 : -1) * (10 + (i % 20));
  const op = 0.25 + ((i % 5) * 0.12);
  return { size, left, dur, delay, drift, op };
});

function Snowfall() {
  return (
    <div aria-hidden="true" className="snow-layer">
      {SNOW.map((s, i) => (
        <span
          key={i}
          className="snow-flake"
          style={{
            width: s.size,
            height: s.size,
            left: `${s.left}%`,
            opacity: s.op,
            animationDuration: `${s.dur}s`,
            animationDelay: `${s.delay}s`,
            ["--drift" as any]: `${s.drift}px`,
          }}
        />
      ))}
    </div>
  );
}

/* ==================== VIDEO PLAYER ==================== */
function VideoPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = false;
    v.volume = 1;
    const p = v.play();
    if (p) {
      p.catch(() => {
        v.muted = true;
        setMuted(true);
        v.play().catch(() => {});
      });
    }
  }, [index]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const goTo = (n: number) => {
    setIndex(((n % VIDEOS.length) + VIDEOS.length) % VIDEOS.length);
    setProgress(0);
    setPlaying(true);
  };

  const nextVideo = () => goTo(index + 1);

  // progressni har frame emas, 200ms da yangilash (CPU tejash)
  const lastUpdate = useRef(0);
  const onTimeUpdate = () => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    const now = performance.now();
    if (now - lastUpdate.current < 200) return;
    lastUpdate.current = now;
    setProgress((v.currentTime / v.duration) * 100);
  };

  return (
    <section
      aria-label="Video"
      className="card fade-up overflow-hidden rounded-3xl"
    >
      <div className="relative overflow-hidden bg-black">
        <video
          key={index}
          ref={videoRef}
          src={VIDEOS[index]}
          autoPlay
          playsInline
          preload="metadata"
          className="video-in aspect-video w-full object-cover"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={onTimeUpdate}
          onEnded={nextVideo}
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

        <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full border border-white/15 bg-black/55 px-3 py-1 text-[11px] font-semibold text-white sm:text-xs">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          {index + 1} / {VIDEOS.length}
        </div>

        {muted && (
          <button
            type="button"
            onClick={toggleMute}
            className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full border border-white/20 bg-black/65 px-3 py-1.5 text-[11px] font-semibold text-white active:scale-95"
          >
            <VolumeX size={14} /> Ovozni yoqish
          </button>
        )}

        {!playing && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label="Ijro etish"
            className="absolute inset-0 grid place-items-center bg-black/35"
          >
            <span className="grid h-16 w-16 place-items-center rounded-full bg-white/95 text-slate-900 shadow-xl">
              <Play size={28} fill="currentColor" />
            </span>
          </button>
        )}
      </div>

      <div className="p-3 sm:p-4">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-400 via-sky-400 to-emerald-400 transition-[width] duration-150 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? "To‘xtatish" : "Ijro etish"}
              className="icon-btn"
            >
              {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Ovozni yoqish" : "Ovozni o‘chirish"}
              className="icon-btn"
            >
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {VIDEOS.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Video ${i + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === index ? "w-6 bg-indigo-400" : "w-2 bg-white/25"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={nextVideo}
            aria-label="Keyingi video"
            className="icon-btn"
          >
            <SkipForward size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ==================== MUSIC PLAYER ==================== */
function Player() {
  const audio = useRef<HTMLAudioElement>(null);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const track = TRACKS[i];

  const play = (n = i) => {
    const next = ((n % TRACKS.length) + TRACKS.length) % TRACKS.length;
    const a = audio.current;
    if (!a) return;
    if (next !== i) {
      a.src = TRACKS[next].src;
      setI(next);
      setTime(0);
      setDur(0);
    }
    a.play().catch(() => {});
  };

  const pct = dur ? (time / dur) * 100 : 0;

  return (
    <section aria-label="Musiqa" className="card fade-up p-5">
      <audio
        ref={audio}
        src={TRACKS[0].src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
        onEnded={() => play(i + 1)}
      />

      <div className="flex items-center gap-4">
        <div className="relative shrink-0">
          <div
            className={`grid h-16 w-16 place-items-center rounded-full text-3xl sm:h-20 sm:w-20 sm:text-4xl ${
              playing ? "animate-spin-slow" : ""
            }`}
            style={{ background: `${track.color}26`, color: track.color }}
          >
            🎧
          </div>
          {playing && (
            <span className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full ring-2 ring-[#060609]" style={{ background: track.color }} />
          )}
        </div>

        <div key={i} className="track-in min-w-0 flex-1">
          <p className="truncate text-lg font-extrabold text-white sm:text-2xl">{track.title}</p>
          <p className="truncate text-xs font-medium text-white/50 sm:text-sm">{track.artist}</p>
        </div>
      </div>

      <div className="relative mt-4">
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full transition-[width] duration-150 ease-linear"
            style={{ width: `${pct}%`, background: track.color }}
          />
        </div>
        <input
          type="range"
          min={0}
          max={dur || 0}
          step="any"
          value={time}
          onChange={(e) => {
            if (audio.current) audio.current.currentTime = Number(e.target.value);
          }}
          aria-label="Qo‘shiq vaqti"
          className="absolute inset-0 h-2 w-full cursor-pointer opacity-0"
        />
        <div className="mt-1 flex justify-between text-[11px] font-semibold tabular-nums text-white/40">
          <span>{mmss(time)}</span>
          <span>{mmss(dur)}</span>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-center gap-5">
        <button type="button" onClick={() => play(i - 1)} aria-label="Oldingi qo‘shiq" className="icon-btn h-11 w-11 sm:h-12 sm:w-12">
          <SkipBack size={20} fill="currentColor" />
        </button>
        <button
          type="button"
          onClick={() => (playing ? audio.current?.pause() : play())}
          aria-label={playing ? "To‘xtatish" : "Ijro etish"}
          className="grid h-14 w-14 place-items-center rounded-full text-white transition-transform duration-150 active:scale-90 sm:h-16 sm:w-16"
          style={{ background: track.color, boxShadow: `0 10px 28px -6px ${track.color}` }}
        >
          {playing ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
        </button>
        <button type="button" onClick={() => play(i + 1)} aria-label="Keyingi qo‘shiq" className="icon-btn h-11 w-11 sm:h-12 sm:w-12">
          <SkipForward size={20} fill="currentColor" />
        </button>
      </div>
    </section>
  );
}

/* ==================== HAVOLA KARTOCHKASI ==================== */
function LinkCard({ l, idx }: { l: (typeof LINKS)[number]; idx: number }) {
  return (
    <a
      href={l.url}
      target={l.url.startsWith("http") ? "_blank" : undefined}
      rel="noopener noreferrer"
      className={`card fade-up group relative flex min-h-[6.25rem] min-w-0 flex-col justify-between p-4 active:scale-[0.98] sm:min-h-[7.25rem] ${
        l.span ? "col-span-2" : ""
      }`}
      style={{ animationDelay: `${idx * 50}ms` }}
    >
      <span className="flex justify-between">
        <span className="grid h-11 w-11 place-items-center rounded-xl" style={{ background: l.bg, color: l.fg }}>
          <l.icon size={20} />
        </span>
        <ArrowUpRight size={18} className="text-white/30 transition-transform duration-300 group-hover:rotate-45 group-hover:text-white" />
      </span>
      <span className="mt-3">
        <span className="block text-base font-bold text-white sm:text-lg">{l.name}</span>
        <span className="block truncate text-xs font-medium text-white/50 sm:text-sm">{l.note}</span>
      </span>
    </a>
  );
}

/* ==================== HOME ==================== */
export function Home() {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="page-bg relative min-h-[100dvh] w-full overflow-x-hidden px-4 pb-14 pt-[max(1.25rem,env(safe-area-inset-top))] text-white sm:px-6 sm:pb-16 lg:px-10">
      {/* statik aurora (GPU yuki 0) */}
      <div aria-hidden="true" className="aurora-static" />

      <Snowfall />

      <main className="relative z-10 mx-auto grid w-full max-w-sm grid-cols-1 gap-5 sm:max-w-xl sm:gap-6 md:max-w-4xl md:grid-cols-[1.05fr_0.95fr] md:items-start md:gap-7 lg:max-w-5xl lg:gap-8 xl:max-w-6xl">
        {/* LEFT */}
        <div className="grid min-w-0 gap-5 sm:gap-6">
          {/* Profil */}
          <header className="card fade-up group relative overflow-hidden rounded-3xl p-5 text-center sm:p-7">
            <div className="relative mx-auto grid h-28 w-28 place-items-center sm:h-36 sm:w-36">
              <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-tr from-indigo-500 via-emerald-400 to-sky-400 opacity-70 blur-md" />
              <div className="relative grid h-28 w-28 place-items-center overflow-hidden rounded-[1.75rem] border-2 border-white/20 bg-gradient-to-br from-indigo-500 to-emerald-500 text-4xl font-black text-white sm:h-36 sm:w-36 sm:text-5xl">
                {photo ? (
                  <img
                    src={photo}
                    alt="Erkinov Ziyodullo"
                    loading="eager"
                    decoding="async"
                    className="h-full w-full object-cover object-[50%_22%]"
                  />
                ) : (
                  "EZ"
                )}
              </div>
              <span className="absolute bottom-1 right-1 h-5 w-5 rounded-full border-2 border-[#060609] bg-emerald-500" />
            </div>

            <h1 className="relative mt-5 flex flex-wrap items-center justify-center gap-2 text-xl font-extrabold leading-tight text-white sm:text-2xl md:text-3xl">
              Erkinov Ziyodullo
              <span className="inline-grid h-7 w-7 place-items-center rounded-full bg-amber-400 text-black sm:h-8 sm:w-8">
                <Zap size={15} fill="currentColor" />
              </span>
              <span className="inline-flex items-center justify-center rounded-full bg-white/10 p-1.5 text-white" title="Nike">
                <SiNike size={15} />
              </span>
            </h1>
            <p className="relative mt-2 text-xs font-medium text-white/50 sm:text-sm">
              Veb va mobil ilovalar yarataman
            </p>
          </header>

          <VideoPlayer />
          <Player />
        </div>

        {/* RIGHT */}
        <nav aria-label="Havolalar" className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4">
          {LINKS.map((l, idx) => (
            <LinkCard key={l.name} l={l} idx={idx} />
          ))}

          <Link
            to="/news"
            className="fade-up group relative col-span-2 flex items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500 p-4 text-base font-bold text-white shadow-[0_12px_30px_-10px_rgba(99,102,241,0.7)] transition-transform duration-200 active:scale-[0.98] sm:text-lg"
            style={{ animationDelay: `${LINKS.length * 50}ms` }}
          >
            <Newspaper size={22} />
            <span>Yangiliklar</span>
          </Link>
        </nav>
      </main>
    </div>
  );
}

export default Home;