import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, BookOpen, Github, Instagram, Newspaper, Pause, Phone, Play, Send, SkipBack, SkipForward, Zap } from "lucide-react";
import { SiNike } from "react-icons/si"; // Nike ikonkasi uchun
import yorMusic from "./yor.mp3";
import prichinMusic from "./prichin.mp3";

const photo = Object.values(import.meta.glob("./me.{jpg,jpeg,png}", { eager: true, import: "default" }))[0];

const TRACKS = [
  { title: "Yor", artist: "G‘aybulla Tursunov", src: yorMusic, color: "#ffd23f" },
  { title: "100 причин", artist: "Xcho, Пабло, Mr Lambo", src: prichinMusic, color: "#7ee8c7" },
];

const LINKS = [
  { name: "Telegram", note: "@erkinovziyodullo", url: "https://t.me/erkinovziyodullo", icon: Send, style: "bg-[#38b6ff]" },
  { name: "Instagram", note: "erkinov_ziyodulla1", url: "https://www.instagram.com/erkinov_ziyodulla1", icon: Instagram, style: "bg-[#ff6fb5]" },
  { name: "GitHub", note: "ziyodullo1234", url: "https://github.com/ziyodullo1234", icon: Github, style: "bg-[#c4a1ff]" },
  { name: "Mutolaa", note: "Kitoblar", url: "https://apps.apple.com/us/app/mutolaa/id6475738561", icon: BookOpen, style: "bg-[#ff9f45]" },
  { name: "Qo‘ng‘iroq", note: "+998 95 057 10 17", url: "tel:+998950571017", icon: Phone, style: "bg-[#7ee8c7] col-span-2" },
];

const box = "rounded-[1.75rem] border-[3px] border-[#171321] shadow-[6px_6px_0_#171321]";
const press = "transition-all duration-200 active:translate-x-1 active:translate-y-1 active:shadow-none";
const round = `grid shrink-0 place-items-center rounded-full border-[3px] border-[#171321] bg-white shadow-[3px_3px_0_#171321] ${press}`;
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function Player() {
  const audio = useRef(null);
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const track = TRACKS[i];

  const play = (n = i) => {
    const next = (n + TRACKS.length) % TRACKS.length;
    const a = audio.current;
    if (next !== i) {
      a.src = TRACKS[next].src;
      setI(next);
      setTime(0);
      setDur(0);
    }
    a.play().catch(() => {});
  };

  return (
    <section aria-label="Musiqa" className={`${box} p-5 transition-colors duration-500`} style={{ background: track.color }}>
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
        {/* Aylanadigan disk animatsiyasi */}
        <div className="relative">
          <span
            aria-hidden
            className={`grid h-20 w-20 shrink-0 place-items-center rounded-2xl border-[3px] border-[#171321] bg-[#171321] text-4xl transition-transform duration-1000 ${
              playing ? "animate-spin-slow" : ""
            }`}
            style={{ animationDuration: "8s" }} // Sekin aylanish
          >
            🎧
          </span>
          {/* Kichik premium nuqta (pulsatsiya) */}
          {playing && (
            <span className="absolute -right-1 -top-1 flex h-4 w-4">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex h-4 w-4 rounded-full bg-[#171321]"></span>
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-2xl font-black tracking-tight">{track.title}</p>
          <p className="truncate font-semibold opacity-80">{track.artist}</p>
        </div>
      </div>

      {/* Premium progress bar */}
      <div className="mt-5">
        <input
          type="range"
          min={0}
          max={dur || 0}
          step="any"
          value={time}
          onChange={(e) => (audio.current.currentTime = Number(e.target.value))}
          aria-label="Qo‘shiq vaqti"
          className="h-2 w-full cursor-pointer appearance-none rounded-full bg-black/20 accent-[#171321] outline-none transition-all hover:accent-[#171321]"
        />
        <div className="mt-1 flex justify-between text-xs font-bold tabular-nums opacity-70">
          <span>{mmss(time)}</span>
          <span>{mmss(dur)}</span>
        </div>
      </div>

      {/* Boshqaruv tugmalari */}
      <div className="mt-3 flex items-center justify-center gap-5">
        <button type="button" onClick={() => play(i - 1)} aria-label="Oldingi qo‘shiq" className={`${round} h-12 w-12 hover:scale-105`}>
          <SkipBack size={20} fill="currentColor" />
        </button>
        <button
          type="button"
          onClick={() => (playing ? audio.current.pause() : play())}
          aria-label={playing ? "To‘xtatish" : "Ijro etish"}
          className={`${round} h-16 w-16 hover:scale-105`}
        >
          {playing ? <Pause size={26} fill="currentColor" /> : <Play size={26} fill="currentColor" />}
        </button>
        <button type="button" onClick={() => play(i + 1)} aria-label="Keyingi qo‘shiq" className={`${round} h-12 w-12 hover:scale-105`}>
          <SkipForward size={20} fill="currentColor" />
        </button>
      </div>
    </section>
  );
}

export function Home() {
  return (
    <div className="min-h-screen w-full bg-[#5b3df5] px-4 py-8 text-[#171321] md:flex md:items-center md:py-12">
      <main className="mx-auto grid w-full max-w-md grid-cols-1 gap-6 md:max-w-4xl md:grid-cols-2 md:items-start">
        <div className="grid min-w-0 gap-6">
          <header className={`${box} bg-[#fff6e5] p-6 text-center`}>
            <div className="mx-auto grid h-36 w-36 -rotate-3 place-items-center overflow-hidden rounded-[2.5rem] border-[3px] border-[#171321] bg-[#ff6fb5] text-6xl font-black transition-transform duration-300 hover:rotate-0 hover:scale-105">
              {photo ? <img src={photo} alt="Erkinov Ziyodullo" className="h-full w-full object-cover" /> : "EZ"}
            </div>
            <h1 className="mt-5 flex items-center justify-center gap-2 text-3xl font-black leading-tight">
              Erkinov Ziyodullo{" "}
              <span className="inline-grid h-8 w-8 place-items-center rounded-full bg-[#ffd23f] ring-2 ring-[#171321]">
                <Zap size={16} fill="currentColor" />
              </span>
              {/* Nike belgisi (Telegram yonida) */}
              <span
                className="inline-flex items-center justify-center rounded-full bg-[#171321] p-1.5 text-white shadow-[2px_2px_0_#171321] transition-transform duration-300 hover:scale-110"
                title="Nike"
              >
                <SiNike size={16} />
              </span>
            </h1>
            <p className="mt-2 font-semibold">Veb va mobil ilovalar yarataman</p>
          </header>
          <Player />
        </div>

        <nav aria-label="Havolalar" className="grid min-w-0 grid-cols-2 gap-4">
          {LINKS.map((l) => (
            <a
              key={l.name}
              href={l.url}
              target={l.url.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className={`${box} ${press} ${l.style} flex min-h-32 min-w-0 flex-col justify-between p-4 transition-transform duration-200 hover:-translate-y-1`}
            >
              <span className="flex justify-between">
                <l.icon size={30} />
                <ArrowUpRight size={20} />
              </span>
              <span>
                <span className="block text-lg font-black">{l.name}</span>
                <span className="block truncate text-sm font-semibold opacity-70">{l.note}</span>
              </span>
            </a>
          ))}
          <Link to="/news" className={`${box} ${press} col-span-2 flex items-center justify-center gap-3 bg-[#ffd23f] p-4 text-lg font-black transition-transform duration-200 hover:-translate-y-1`}>
            <Newspaper size={24} /> Yangiliklar
          </Link>
        </nav>
      </main>
    </div>
  );
}

export default Home;