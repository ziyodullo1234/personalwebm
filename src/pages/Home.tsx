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

const photo = Object.values(
  import.meta.glob("./me.{jpg,jpeg,png}", { eager: true, import: "default" })
)[0];

const TRACKS = [
  { title: "Yor", artist: "G‘aybulla Tursunov", src: yorMusic, color: "#6366f1" },
  { title: "100 причин", artist: "Xcho, Пабло, Mr Lambo", src: prichinMusic, color: "#10b981" },
];

const VIDEOS = [video0, video1, video2, video3];

const LINKS = [
  { name: "Telegram", note: "@erkinovziyodullo", url: "https://t.me/erkinovziyodullo", icon: Send, bg: "#e0f2fe", fg: "#0284c7" },
  { name: "Instagram", note: "erkinov_ziyodulla1", url: "https://www.instagram.com/erkinov_ziyodulla1", icon: Instagram, bg: "#fce7f3", fg: "#db2777" },
  { name: "GitHub", note: "ziyodullo1234", url: "https://github.com/ziyodullo1234", icon: Github, bg: "#ede9fe", fg: "#7c3aed" },
  { name: "Mutolaa", note: "Kitoblar", url: "https://apps.apple.com/us/app/mutolaa/id6475738561", icon: BookOpen, bg: "#fef3c7", fg: "#d97706" },
  { name: "Qo‘ng‘iroq", note: "+998 95 057 10 17", url: "tel:+998950571017", icon: Phone, bg: "#dcfce7", fg: "#16a34a", span: true },
];

const mmss = (s: number) =>
  `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/* ==================== VIDEO PLAYER ==================== */
function VideoPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);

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

  const onTimeUpdate = () => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    setProgress((v.currentTime / v.duration) * 100);
  };

  return (
    <section
      aria-label="Video"
      className="fade-up overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_10px_40px_-18px_rgba(15,23,42,0.25)]"
    >
      {/* video + animatsiya */}
      <div className="relative overflow-hidden bg-slate-900">
        <video
          key={index}
          ref={videoRef}
          src={VIDEOS[index]}
          autoPlay
          muted
          loop
          playsInline
          className="video-in aspect-video w-full object-cover"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={onTimeUpdate}
          onEnded={nextVideo}
        />

        {/* hisoblagich */}
        <div className="absolute left-3 top-3 rounded-full bg-black/55 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-md sm:text-xs">
          {index + 1} / {VIDEOS.length}
        </div>

        {/* katta play overlay (to'xtaganda) */}
        {!playing && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label="Ijro etish"
            className="absolute inset-0 grid place-items-center bg-black/30 backdrop-blur-[2px] transition"
          >
            <span className="grid h-16 w-16 place-items-center rounded-full bg-white/90 text-slate-900 shadow-xl transition hover:scale-105">
              <Play size={28} fill="currentColor" />
            </span>
          </button>
        )}
      </div>

      {/* boshqaruv */}
      <div className="p-3 sm:p-4">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-[width] duration-200 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? "To‘xtatish" : "Ijro etish"}
              className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-200 active:scale-95"
            >
              {playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Ovozni yoqish" : "Ovozni o‘chirish"}
              className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-200 active:scale-95"
            >
              {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
          </div>

          {/* nuqtalar */}
          <div className="flex items-center gap-1.5">
            {VIDEOS.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Video ${i + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === index ? "w-6 bg-indigo-500" : "w-2 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={nextVideo}
            aria-label="Keyingi video"
            className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-200 active:scale-95"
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
    <section
      aria-label="Musiqa"
      className="fade-up rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_10px_40px_-18px_rgba(15,23,42,0.25)]"
    >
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
        {/* aylanadigan disk */}
        <div className="relative shrink-0">
          <div
            className={`grid h-16 w-16 place-items-center rounded-full text-3xl shadow-inner transition-colors duration-500 sm:h-20 sm:w-20 sm:text-4xl ${
              playing ? "animate-spin-slow" : ""
            }`}
            style={{ background: `${track.color}1a`, color: track.color }}
          >
            🎧
          </div>
          {playing && (
            <span className="absolute -right-1 -top-1 flex h-4 w-4">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-70" style={{ background: track.color }} />
              <span className="relative inline-flex h-4 w-4 rounded-full ring-2 ring-white" style={{ background: track.color }} />
            </span>
          )}
        </div>

        {/* matn — almashganda animatsiya */}
        <div key={i} className="track-in min-w-0 flex-1">
          <p className="truncate text-lg font-bold text-slate-900 sm:text-2xl">{track.title}</p>
          <p className="truncate text-xs font-medium text-slate-500 sm:text-sm">{track.artist}</p>
        </div>
      </div>

      {/* progress */}
      <div className="relative mt-4">
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full transition-[width] duration-200 ease-out"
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
        <div className="mt-1 flex justify-between text-[11px] font-semibold tabular-nums text-slate-400">
          <span>{mmss(time)}</span>
          <span>{mmss(dur)}</span>
        </div>
      </div>

      {/* tugmalar */}
      <div className="mt-2 flex items-center justify-center gap-5">
        <button
          type="button"
          onClick={() => play(i - 1)}
          aria-label="Oldingi qo‘shiq"
          className="grid h-11 w-11 place-items-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-200 active:scale-95 sm:h-12 sm:w-12"
        >
          <SkipBack size={20} fill="currentColor" />
        </button>
        <button
          type="button"
          onClick={() => (playing ? audio.current?.pause() : play())}
          aria-label={playing ? "To‘xtatish" : "Ijro etish"}
          className="grid h-14 w-14 place-items-center rounded-full text-white shadow-lg transition hover:scale-105 active:scale-95 sm:h-16 sm:w-16"
          style={{ background: track.color, boxShadow: `0 10px 25px -8px ${track.color}` }}
        >
          {playing ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
        </button>
        <button
          type="button"
          onClick={() => play(i + 1)}
          aria-label="Keyingi qo‘shiq"
          className="grid h-11 w-11 place-items-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-200 active:scale-95 sm:h-12 sm:w-12"
        >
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
      className={`fade-up group relative flex min-h-[6.5rem] min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md active:scale-[0.98] sm:min-h-[7.5rem] ${
        l.span ? "col-span-2" : ""
      }`}
      style={{ animationDelay: `${idx * 60}ms` }}
    >
      <span className="flex justify-between">
        <span className="grid h-10 w-10 place-items-center rounded-xl" style={{ background: l.bg, color: l.fg }}>
          <l.icon size={20} />
        </span>
        <ArrowUpRight
          size={18}
          className="text-slate-400 transition-transform duration-300 group-hover:rotate-45 group-hover:text-slate-700"
        />
      </span>
      <span className="mt-3">
        <span className="block text-base font-bold text-slate-900 sm:text-lg">{l.name}</span>
        <span className="block truncate text-xs font-medium text-slate-500 sm:text-sm">{l.note}</span>
      </span>
    </a>
  );
}

/* ==================== HOME ==================== */
export function Home() {
  // sahifa ochilganda fade-up ishlashi uchun
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="min-h-[100dvh] w-full bg-[#f5f6fa] px-4 pb-12 pt-[max(1.5rem,env(safe-area-inset-top))] text-slate-900 sm:px-6 lg:px-10">
      <main className="mx-auto grid w-full max-w-md grid-cols-1 gap-5 sm:max-w-2xl sm:gap-6 md:max-w-5xl md:grid-cols-2 md:items-start md:gap-8">
        {/* LEFT */}
        <div className="grid min-w-0 gap-5 sm:gap-6">
          {/* Profil */}
          <header className="fade-up rounded-3xl border border-slate-200/80 bg-white p-5 text-center shadow-[0_10px_40px_-18px_rgba(15,23,42,0.25)] sm:p-7">
            <div className="mx-auto relative grid h-28 w-28 place-items-center sm:h-36 sm:w-36">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-200 via-emerald-200 to-sky-200 blur-2xl" />
              <div className="relative grid h-28 w-28 place-items-center overflow-hidden rounded-[1.75rem] border-2 border-white bg-gradient-to-br from-indigo-500 to-emerald-500 text-4xl font-black text-white shadow-lg sm:h-36 sm:w-36 sm:text-5xl">
                {photo ? (
                  <img src={photo} alt="Erkinov Ziyodullo" className="h-full w-full object-cover" />
                ) : (
                  "EZ"
                )}
              </div>
              <span className="absolute bottom-1 right-1 flex h-5 w-5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-5 w-5 rounded-full border-2 border-white bg-emerald-500" />
              </span>
            </div>

            <h1 className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xl font-bold leading-tight text-slate-900 sm:text-2xl md:text-3xl">
              Erkinov Ziyodullo
              <span className="inline-grid h-7 w-7 place-items-center rounded-full bg-amber-400 text-white sm:h-8 sm:w-8">
                <Zap size={15} fill="currentColor" />
              </span>
              <span
                className="inline-flex items-center justify-center rounded-full bg-slate-100 p-1.5 text-slate-700 transition-transform duration-300 hover:scale-110"
                title="Nike"
              >
                <SiNike size={15} />
              </span>
            </h1>
            <p className="mt-2 text-xs font-medium text-slate-500 sm:text-sm">
              Veb va mobil ilovalar yarataman
            </p>
          </header>

          <VideoPlayer />
          <Player />
        </div>

        {/* RIGHT: Havolalar */}
        <nav aria-label="Havolalar" className="grid min-w-0 grid-cols-2 gap-3 sm:gap-4">
          {LINKS.map((l, idx) => (
            <LinkCard key={l.name} l={l} idx={idx} />
          ))}

          <Link
            to="/news"
            className="fade-up group relative col-span-2 flex items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-500 to-emerald-500 p-4 text-base font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg active:scale-[0.98] sm:text-lg"
            style={{ animationDelay: `${LINKS.length * 60}ms` }}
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