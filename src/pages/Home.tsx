import { useEffect, useRef, useState } from "react";
import type { CSSProperties, RefObject } from "react";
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
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { SiNike } from "react-icons/si";

import yorMusic from "./yor.mp3";
import prichinMusic from "./prichin.mp3";

import video0 from "./video.mp4";
import video1 from "./video1.mp4";
import video2 from "./video2.mp4";
import video3 from "./video3.mp4";

import photo from "./rasm2.jpg";
import "./Home.css";

const TRACKS = [
  { title: "Yor", artist: "G‘aybulla Tursunov", src: yorMusic, color: "#ffb85c" },
  { title: "100 причин", artist: "Xcho, Пабло, Mr Lambo", src: prichinMusic, color: "#8cc8ff" },
];

const VIDEOS = [video0, video1, video2, video3];

const TELEGRAM = "https://t.me/erkinovziyodullo";
const PHONE = { label: "+998 95 057 10 17", url: "tel:+998950571017" };

const LINKS = [
  { name: "Instagram", note: "@erkinov_ziyodulla1", url: "https://www.instagram.com/erkinov_ziyodulla1", icon: Instagram },
  { name: "GitHub", note: "ziyodullo1234", url: "https://github.com/ziyodullo1234", icon: Github },
  { name: "Mutolaa", note: "Kitoblar", url: "https://apps.apple.com/us/app/mutolaa/id6475738561", icon: BookOpen },
];

const wrap = (n: number, len: number) => ((n % len) + len) % len;

const mmss = (s: number) =>
  Number.isFinite(s)
    ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`
    : "0:00";

const cssVars = (vars: Record<`--${string}`, string>) => vars as CSSProperties;

/* ==================== QOR (faqat transform, GPU) ==================== */
const SNOW = Array.from({ length: 36 }, (_, i) => {
  const near = i % 6 === 0;
  const dur = (near ? 11 : 17) + ((i * 7) % 9);
  return {
    width: near ? 5 : 2 + (i % 2),
    height: near ? 5 : 2 + (i % 2),
    left: `${(i * 37) % 100}%`,
    opacity: near ? 0.75 : 0.25 + (i % 4) * 0.1,
    animationDuration: `${dur}s`,
    animationDelay: `${-((i * 5) % dur)}s`,
    ...cssVars({ "--drift": `${(i % 2 ? -1 : 1) * (16 + (i % 30))}px` }),
  };
});

function Snowfall() {
  return (
    <div aria-hidden="true" className="zh-snow">
      {SNOW.map((style, i) => (
        <span key={i} style={style} />
      ))}
    </div>
  );
}

/* ==================== VAQT CHIZIG‘I ==================== */
function Seek({ time, dur, label, onSeek }: {
  time: number;
  dur: number;
  label: string;
  onSeek: (t: number) => void;
}) {
  return (
    <input
      type="range"
      className="zh-seek"
      min={0}
      max={dur || 1}
      step="any"
      value={time}
      disabled={!dur}
      aria-label={label}
      aria-valuetext={`${mmss(time)} / ${mmss(dur)}`}
      onChange={(e) => onSeek(Number(e.target.value))}
      style={cssVars({ "--p": `${dur ? (time / dur) * 100 : 0}%` })}
    />
  );
}

type MediaRefs = {
  video: RefObject<HTMLVideoElement | null>;
  audio: RefObject<HTMLAudioElement | null>;
};

/* ==================== VIDEO ==================== */
function VideoPlayer({ video, audio }: MediaRefs) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  // Foydalanuvchi tanlagan ovoz holati keyingi videoga ham o‘tadi
  const wantMuted = useRef(false);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    v.muted = wantMuted.current;
    v.play().catch((err: DOMException) => {
      // Brauzer ovozli avtoijroni taqiqlasa, ovozsiz boshlaymiz
      if (err.name !== "NotAllowedError") return;
      v.muted = true;
      v.play().catch(() => {});
    });
  }, [index, video]);

  const togglePlay = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  const toggleMute = () => {
    const v = video.current;
    if (!v) return;
    if (v.muted) audio.current?.pause(); // ikki ovoz ustma-ust tushmasin
    v.muted = !v.muted;
  };

  const goTo = (n: number) => {
    setIndex(wrap(n, VIDEOS.length));
    setTime(0);
    setDur(0);
  };

  return (
    <section aria-label="Video" className="zh-video">
      <video
        key={index}
        ref={video}
        src={VIDEOS[index]}
        playsInline
        preload="metadata"
        onClick={togglePlay}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onVolumeChange={(e) => {
          wantMuted.current = e.currentTarget.muted;
          setMuted(e.currentTarget.muted);
        }}
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onEnded={() => goTo(index + 1)}
      />

      {muted && (
        <button type="button" onClick={toggleMute} className="zh-unmute">
          <VolumeX size={16} /> Ovozni yoqish
        </button>
      )}

      <div className="zh-video-bar">
        <Seek
          time={time}
          dur={dur}
          label="Video vaqti"
          onSeek={(t) => {
            if (video.current) video.current.currentTime = t;
            setTime(t);
          }}
        />
        <div className="zh-video-row">
          <button type="button" onClick={togglePlay} aria-label={playing ? "Videoni to‘xtatish" : "Videoni ijro etish"} className="zh-icon">
            {playing ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
          </button>
          <button type="button" onClick={toggleMute} aria-label={muted ? "Video ovozini yoqish" : "Video ovozini o‘chirish"} className="zh-icon">
            {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>

          <div className="zh-dots">
            {VIDEOS.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`${i + 1}-video`}
                aria-current={i === index || undefined}
              />
            ))}
          </div>

          <button type="button" onClick={() => goTo(index + 1)} aria-label="Keyingi video" className="zh-icon">
            <SkipForward size={20} fill="currentColor" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ==================== MUSIQA ==================== */
function MusicPlayer({ video, audio }: MediaRefs) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const track = TRACKS[i];

  const play = (n = i) => {
    const a = audio.current;
    if (!a) return;
    const next = wrap(n, TRACKS.length);
    if (next !== i) {
      a.src = TRACKS[next].src;
      setI(next);
      setTime(0);
      setDur(0);
    }
    a.play().catch(() => {});
  };

  const toggle = () => (playing ? audio.current?.pause() : play());

  return (
    <section
      aria-label="Musiqa"
      className="zh-music"
      data-playing={playing}
      style={cssVars({ "--track": track.color })}
    >
      <audio
        ref={audio}
        src={TRACKS[0].src}
        preload="metadata"
        onPlay={() => {
          setPlaying(true);
          if (video.current) video.current.muted = true; // video ovozsiz davom etadi
        }}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
        onEnded={() => play(i + 1)}
      />

      <div className="zh-deck" aria-hidden="true">
        <div className="zh-vinyl">
          <span className="zh-vinyl-label" />
        </div>
        <svg className="zh-arm" viewBox="0 0 60 150">
          <circle cx="44" cy="16" r="12" fill="#2b4566" />
          <circle cx="44" cy="16" r="5" fill="#dcebf8" />
          <path d="M44 16 L40 98 L20 128" fill="none" stroke="#dcebf8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M23 122 L13 139" stroke="var(--track)" strokeWidth="10" strokeLinecap="round" />
        </svg>
      </div>

      <div className="zh-now">
        <h2>{track.title}</h2>
        <p>{track.artist}</p>
      </div>

      <div>
        <Seek
          time={time}
          dur={dur}
          label="Qo‘shiq vaqti"
          onSeek={(t) => {
            if (audio.current) audio.current.currentTime = t;
            setTime(t);
          }}
        />
        <div className="zh-time">
          <span>{mmss(time)}</span>
          <span>{mmss(dur)}</span>
        </div>
      </div>

      <div className="zh-controls">
        <button type="button" onClick={() => play(i - 1)} aria-label="Oldingi qo‘shiq" className="zh-icon">
          <SkipBack size={22} fill="currentColor" />
        </button>
        <button type="button" onClick={toggle} aria-label={playing ? "Musiqani to‘xtatish" : "Musiqani ijro etish"} className="zh-play">
          {playing ? <Pause size={26} fill="currentColor" /> : <Play size={26} fill="currentColor" />}
        </button>
        <button type="button" onClick={() => play(i + 1)} aria-label="Keyingi qo‘shiq" className="zh-icon">
          <SkipForward size={22} fill="currentColor" />
        </button>
      </div>
    </section>
  );
}

/* ==================== HOME ==================== */
export function Home() {
  const video = useRef<HTMLVideoElement>(null);
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="zh">
      <Snowfall />

      <main className="zh-main">
        <header className="zh-hero">
          <div className="zh-portrait">
            <img src={photo} alt="Erkinov Ziyodullo" decoding="async" />
          </div>

          <div className="zh-intro">
            <h1>
              <span>Erkinov</span> <span>Ziyodullo</span>
            </h1>
            <div className="zh-bio">
              <p>Veb va mobil ilovalar yarataman</p>
              <span className="zh-badge zh-badge-warm" aria-hidden="true">
                <Zap size={15} fill="currentColor" />
              </span>
              <span className="zh-badge" title="Nike">
                <SiNike size={17} />
              </span>
            </div>
            <div className="zh-actions">
              <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" className="zh-btn zh-btn-warm">
                <Send size={19} /> Telegramda yozish
              </a>
              <a href={PHONE.url} className="zh-btn" aria-label={`Qo‘ng‘iroq qilish: ${PHONE.label}`}>
                <Phone size={19} /> {PHONE.label}
              </a>
            </div>
          </div>
        </header>

        <div className="zh-media">
          <VideoPlayer video={video} audio={audio} />
          <MusicPlayer video={video} audio={audio} />
        </div>

        <nav aria-label="Havolalar" className="zh-nav">
          <Link to="/news" className="zh-news">
            <Newspaper size={30} strokeWidth={1.75} />
            <span>Yangiliklar</span>
            <ArrowUpRight size={30} className="zh-arrow" />
          </Link>

          <ul>
            {LINKS.map((l) => (
              <li key={l.name}>
                <a href={l.url} target="_blank" rel="noopener noreferrer">
                  <l.icon size={24} strokeWidth={1.75} />
                  <span className="zh-link-name">{l.name}</span>
                  <span className="zh-link-note">{l.note}</span>
                  <ArrowUpRight size={20} className="zh-arrow" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </main>
    </div>
  );
}

export default Home;
