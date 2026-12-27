import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  Github,
  Instagram,
  Maximize2,
  Newspaper,
  Pause,
  Phone,
  Play,
  Send,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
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

const TRACKS = [
  { title: "Yor", artist: "G‘aybulla Tursunov", src: yorMusic, color: "#ffc98a" },
  { title: "100 причин", artist: "Xcho, Пабло, Mr Lambo", src: prichinMusic, color: "#8fd6e8" },
];

const VIDEOS = [video0, video1, video2, video3];

const TELEGRAM = "https://t.me/erkinovziyodullo";
const PHONE = { label: "+998 95 057 10 17", url: "tel:+998950571017" };

const LINKS = [
  {
    name: "Instagram",
    note: "@erkinov_ziyodulla1",
    url: "https://www.instagram.com/erkinov_ziyodulla1",
    icon: Instagram,
  },
  { name: "GitHub", note: "ziyodullo1234", url: "https://github.com/ziyodullo1234", icon: Github },
  { name: "Telefon", note: PHONE.label, url: PHONE.url, icon: Phone },
  { name: "Mutolaa", note: "Kitoblar", url: "https://apps.apple.com/us/app/mutolaa/id6475738561", icon: BookOpen },
];

const wrap = (n: number, len: number) => ((n % len) + len) % len;

const mmss = (s: number) =>
  Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00";

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Ref ichidagi element almashishi mumkin (faol video), shuning uchun current yoziladigan
type Box<T> = { current: T | null };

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

/* ==================== TO‘PLANGAN QOR ==================== */
// Bir nechta to‘lqin qo‘shilib, notekis uyumlar hosil qiladi. Natija 0 (past) – 1 (cho‘qqi).
const dune = (seed: number) => {
  const raw = Array.from({ length: 151 }, (_, i) => {
    const x = i / 150;
    return Math.sin(x * 19 + seed) + 0.55 * Math.sin(x * 33 + seed * 2.3) + 0.25 * Math.sin(x * 61 + seed * 4.1);
  });
  const low = Math.min(...raw);
  const high = Math.max(...raw);
  const line = raw
    .map((v, i) => `L${i * 6} ${(32 - (0.3 + (0.7 * (v - low)) / (high - low)) * 32).toFixed(1)}`)
    .join("");
  return `M0 34${line}L900 34Z`;
};
const DUNES = [dune(1.2), dune(4.4)];

/* Ekran pastida to‘planadi: orqa va old qatlam har xil tezlikda o‘sadi */
function SnowGround() {
  return (
    <div className="zh-ground" aria-hidden="true">
      {DUNES.map((d) => (
        <svg key={d} viewBox="0 0 900 32" preserveAspectRatio="none">
          <path d={d} />
        </svg>
      ))}
    </div>
  );
}

/* Tugma va kartalar ustida to‘planadi */
function SnowHeap() {
  return (
    <svg className="zh-heap" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
      <path d="M1 19C5 11 16 12 28 8S52 3 70 7S98 14 116 10S150 0 172 4S204 13 222 9S250 3 268 7S294 11 299 19C296 25 287 21 278 20S262 24 250 22S228 17 212 19S190 25 174 22S146 17 130 19S106 24 92 21S66 17 52 20S32 25 22 21S4 25 1 19Z" />
    </svg>
  );
}

/* ==================== TOG‘LAR ==================== */
const pine = (x: number, y: number, h: number) => {
  const w = h * 0.26;
  return (
    [0, 0.26, 0.52]
      .map((t, i) => {
        const half = w * (0.55 + i * 0.22);
        return `M${x} ${y - h * (1 - t)}L${x + half} ${y - h * (0.56 - t)}L${x - half} ${y - h * (0.56 - t)}Z`;
      })
      .join("") + `M${x - h * 0.03} ${y - h * 0.1}h${h * 0.06}V${y + 8}h${-h * 0.06}Z`
  );
};

const forest = (list: number[][]) => list.map(([x, y, h]) => pine(x, y, h)).join("");

const MID_PINES = forest([
  [96, 118, 46],
  [130, 122, 60],
  [168, 128, 42],
  [430, 142, 40],
  [560, 124, 48],
  [594, 118, 64],
  [630, 114, 44],
  [838, 112, 42],
  [868, 116, 58],
  [1010, 138, 44],
  [1180, 134, 62],
  [1220, 130, 46],
  [1340, 118, 56],
]);
const FRONT_PINES = forest([
  [60, 150, 92],
  [118, 158, 66],
  [330, 172, 84],
  [548, 152, 104],
  [600, 160, 70],
  [872, 168, 78],
  [904, 160, 116],
  [1100, 142, 82],
  [1290, 158, 110],
  [1350, 164, 74],
]);

function Scenery() {
  return (
    <div className="zh-scene" aria-hidden="true">
      <div className="zh-layer zh-far">
        <svg viewBox="0 0 1440 220" preserveAspectRatio="xMidYMax slice">
          <path
            fill="#86b3b5"
            d="M0 150L120 84L210 126L350 40L470 120L560 78L650 22L760 104L850 58L960 120L1090 46L1200 116L1310 72L1440 130V220H0Z"
          />
          <path
            fill="#eef8f7"
            d="M350 40L306 67L334 64L350 78L368 62L390 67ZM650 22L600 55L632 49L650 66L672 47L694 55ZM850 58L812 82L838 78L852 90L866 76L884 76ZM1090 46L1046 71L1076 67L1092 82L1108 64L1132 73ZM120 84L88 102L114 98L124 108L146 96Z"
          />
        </svg>
      </div>
      <div className="zh-layer zh-mid">
        <svg viewBox="0 0 1440 220" preserveAspectRatio="xMidYMax slice">
          <path
            fill="#377380"
            d={`M0 128C160 96 280 150 430 142S700 96 860 116S1100 160 1240 128S1400 116 1440 122V220H0Z${MID_PINES}`}
          />
        </svg>
      </div>
      <div className="zh-layer zh-front">
        <svg viewBox="0 0 1440 220" preserveAspectRatio="xMidYMax slice">
          <path
            fill="#0b2a33"
            d={`M0 146C140 150 260 182 420 168S660 146 800 166S1060 128 1180 148S1380 176 1440 158V221H0Z${FRONT_PINES}`}
          />
        </svg>
      </div>
    </div>
  );
}

/* ==================== QIZIL QUSH ==================== */
function Bird({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 60" aria-hidden="true">
      <path fill="#6f9ba6" d="M44 34L63 47L58 50L38 44Z" />
      <path stroke="#6f9ba6" strokeWidth="2.4" strokeLinecap="round" d="M27 48V57M34 48V57" />
      <ellipse cx="31" cy="33" rx="18" ry="17" fill="#ff6b4a" />
      <path fill="#c3dadd" d="M30 20C44 17 52 28 50 40C44 46 34 40 32 32C31 27 28 24 30 20Z" />
      <path fill="#6f9ba6" d="M38 36C46 34 50 38 51 43C45 46 39 43 38 36Z" />
      <path fill="#6f9ba6" d="M13 24C12 12 20 6 28 7C36 8 39 15 36 21C30 18 20 19 17 27Z" />
      <path fill="#6f9ba6" d="M15 17L6 22L15 25Z" />
      <circle cx="21" cy="16" r="1.8" fill="#f4fbfb" />
    </svg>
  );
}

/* Bo‘lim ekranga birinchi marta kirganda true bo‘ladi */
function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        io.disconnect();
      },
      { threshold: 0.15 },
    );
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

/* ==================== PROFIL RASMI ==================== */
// Kichik rasmda qaysi nuqta markazda tursin (0–1). Yuz kesilib qolsa, y ni o‘zgartiring.
const FOCUS = { x: 0.5, y: 0.3 };
const OPEN_STATE = {
  transform: "translate(0px, 0px) scale(1)",
  clipPath: "inset(0px 0px 0px 0px round 20px 20px 20px 20px)",
};
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

function Portrait() {
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; at: number } | null>(null);
  const closing = useRef(false);
  const [open, setOpen] = useState(false);

  // Katta rasmni kichik rasm ustiga aniq tushiradigan holat
  const thumbState = () => {
    const t = trigger.current!.getBoundingClientRect();
    const img = image.current!;
    const w = img.offsetWidth;
    const h = img.offsetHeight;
    const s = Math.max(t.width / w, t.height / h);
    const cutX = w - t.width / s;
    const cutY = h - t.height / s;
    const left = cutX * FOCUS.x;
    const top = cutY * FOCUS.y;
    const radius = t.width / 2 / s;
    return {
      transform: `translate(${t.left - img.offsetLeft - left * s}px, ${t.top - img.offsetTop - top * s}px) scale(${s})`,
      clipPath: `inset(${top}px ${cutX - left}px ${cutY - top}px ${left}px round ${radius}px ${radius}px ${radius}px ${radius}px)`,
    };
  };

  // Hozirgi holatidan boshlab yangi holatga o‘tadi, shuning uchun yarim yo‘lda ham sakramaydi
  const move = (el: HTMLElement, to: Record<string, string>, duration: number, from?: Record<string, string>) => {
    const now = getComputedStyle(el);
    const start = from ?? Object.fromEntries(Object.keys(to).map((k) => [k, now[k as "transform"]]));
    el.getAnimations().forEach((a) => a.cancel());
    Object.assign(el.style, to);
    return el.animate([start, to], { duration, easing: EASE });
  };

  const show = async () => {
    const img = image.current;
    if (!img || dialog.current?.open) return;
    await img.decode().catch(() => {}); // animatsiya paytida kadr tushmasin
    if (!dialog.current || dialog.current.open) return;
    if (img.naturalWidth) {
      img.style.setProperty("--ratio", String(img.naturalWidth / img.naturalHeight));
    }
    closing.current = false;
    dialog.current.showModal();
    move(backdrop.current!, { opacity: "1" }, 360, { opacity: "0" });
    if (calm()) {
      Object.assign(img.style, OPEN_STATE);
      move(img, { opacity: "1" }, 160, { opacity: "0" });
    } else {
      move(img, OPEN_STATE, 560, thumbState());
    }
    setOpen(true);
  };

  const hide = () => {
    if (closing.current || !dialog.current?.open) return;
    closing.current = true;
    drag.current = null;
    move(backdrop.current!, { opacity: "0" }, 380);
    const anim = calm() ? move(image.current!, { opacity: "0" }, 160) : move(image.current!, thumbState(), 420);
    anim.onfinish = () => dialog.current?.close();
  };

  /* Barmoq yoki sichqoncha bilan tortib yopish */
  const onDown = (e: ReactPointerEvent<HTMLImageElement>) => {
    if (closing.current || !e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp };
  };

  const onMove = (e: ReactPointerEvent<HTMLImageElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    const far = Math.min(Math.hypot(dx, dy) / 500, 1);
    if (far < 0.012) return;
    e.currentTarget.getAnimations().forEach((a) => a.cancel());
    e.currentTarget.style.transform = `translate(${dx}px, ${dy}px) scale(${1 - far * 0.15})`;
    backdrop.current!.getAnimations().forEach((a) => a.cancel());
    backdrop.current!.style.opacity = String(1 - far * 0.7);
  };

  const onUp = (e: ReactPointerEvent<HTMLImageElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    const dist = Math.hypot(e.clientX - d.x, e.clientY - d.y);
    if (e.type === "pointerup" && (dist > 90 || (dist > 30 && dist / (e.timeStamp - d.at) > 0.5)))
      hide(); // tez siltash ham yopadi
    else if (dist > 6) {
      move(e.currentTarget, OPEN_STATE, 380);
      move(backdrop.current!, { opacity: "1" }, 380);
    }
  };

  return (
    <div className="zh-moon">
      <button
        ref={trigger}
        type="button"
        className="zh-moon-face"
        aria-haspopup="dialog"
        aria-label="Profil rasmini kattalashtirish"
        onClick={show}
        data-open={open}
      >
        <img
          src={photo}
          alt="Erkinov Ziyodullo"
          decoding="async"
          style={{ objectPosition: `${FOCUS.x * 100}% ${FOCUS.y * 100}%` }}
        />
        <span className="zh-moon-hint" aria-hidden="true">
          <Maximize2 size={18} />
        </span>
      </button>

      <dialog
        ref={dialog}
        className="zh-lightbox"
        aria-label="Profil rasmi"
        onCancel={(e) => {
          e.preventDefault();
          hide();
        }}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target !== image.current) hide();
        }}
      >
        <div ref={backdrop} className="zh-lightbox-bg" />
        <img
          ref={image}
          src={photo}
          alt="Erkinov Ziyodullo"
          draggable={false}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        />
        <button type="button" className="zh-lightbox-close" aria-label="Rasmni yopish">
          <X size={24} />
        </button>
      </dialog>
    </div>
  );
}

/* ==================== VAQT CHIZIG‘I ==================== */
// Har bir qo‘shiqning o‘z tog‘ tizmasi bor
const range = (seed: number) => {
  const tri = (x: number) => Math.abs((((x % 1) + 1) % 1) * 2 - 1);
  const line = Array.from({ length: 101 }, (_, i) => {
    const x = i / 100;
    const swell = 0.55 + 0.45 * Math.sin(x * 7 + seed * 2);
    const y = (0.62 * tri(x * 6.5 + seed) + 0.38 * tri(x * 15 + seed * 1.7)) * swell;
    return `L${i * 4} ${(56 - y * 50).toFixed(1)}`;
  }).join("");
  return `M0 60${line}L400 60Z`;
};
const RIDGES = TRACKS.map((_, i) => range(0.35 + i * 1.3));

function Ridge({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

// Chiziqni brauzerning o‘zi (compositor) suradi: har kadrda JavaScript ishlamaydi,
// biz faqat media bilan farq paydo bo‘lsa to‘g‘rilaymiz.
function Seek({
  media,
  src,
  label,
  ridge,
  showTime = false,
}: {
  media: Box<HTMLMediaElement>;
  src: string;
  label: string;
  ridge?: string; // berilsa, chiziq o‘rniga tog‘ tizmasi chiziladi
  showTime?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const paint = useRef<HTMLSpanElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const now = useRef<HTMLSpanElement>(null);
  const total = useRef<HTMLSpanElement>(null);
  const dragging = useRef(false);

  useEffect(() => {
    const el = media.current;
    const range = input.current;
    if (!el || !range) return;
    let motions: Animation[] = [];
    let length = -1;

    const sync = () => {
      const dur = Number.isFinite(el.duration) ? el.duration : 0;
      const t = dragging.current ? Number(range.value) : el.currentTime;

      if (dur !== length) {
        length = dur;
        motions.forEach((m) => m.cancel());
        const timing = { duration: Math.max(dur, 0.001) * 1000, fill: "both" as const };
        motions = [
          // Tashqi oyna o‘ngga, ichidagi rasm chapga yuradi: rasm joyida turadi, faqat ochilib boradi
          fill.current!.animate([{ transform: "translateX(-100%)" }, { transform: "translateX(0%)" }], timing),
          paint.current!.animate([{ transform: "translateX(100%)" }, { transform: "translateX(0%)" }], timing),
          thumb.current!.animate([{ transform: "translateX(0%)" }, { transform: "translateX(100%)" }], timing),
        ];
        range.max = String(dur || 1);
        range.disabled = !dur;
      }

      const run = !el.paused && !el.seeking && !dragging.current && el.readyState > 2 && t < dur;
      motions.forEach((m) => {
        if (run && m.playState !== "running") m.play();
        if (!run && m.playState !== "paused") m.pause();
        if (!run || Math.abs(Number(m.currentTime ?? 0) - t * 1000) > 80) m.currentTime = dur ? t * 1000 : 0;
        if (m.playbackRate !== el.playbackRate) m.playbackRate = el.playbackRate;
      });

      if (!dragging.current) range.value = String(t);
      range.setAttribute("aria-valuetext", `${mmss(t)} / ${mmss(dur)}`);
      if (now.current) now.current.textContent = mmss(t);
      if (total.current) total.current.textContent = mmss(dur);
    };

    const events = [
      "timeupdate",
      "playing",
      "pause",
      "waiting",
      "seeking",
      "seeked",
      "loadedmetadata",
      "durationchange",
      "emptied",
      "ratechange",
    ];
    events.forEach((name) => el.addEventListener(name, sync));
    range.addEventListener("input", sync);
    sync();

    return () => {
      events.forEach((name) => el.removeEventListener(name, sync));
      range.removeEventListener("input", sync);
      motions.forEach((m) => m.cancel());
    };
  }, [media, src]);

  const release = () => {
    dragging.current = false;
  };

  return (
    <div className="zh-seek-wrap">
      <div className={ridge ? "zh-seek zh-ridge" : "zh-seek"}>
        <span className="zh-seek-track">
          {ridge && <Ridge d={ridge} />}
          <span ref={fill} className="zh-seek-fill">
            <span ref={paint}>{ridge && <Ridge d={ridge} />}</span>
          </span>
        </span>
        <span ref={thumb} className="zh-seek-thumb" />
        <input
          ref={input}
          type="range"
          min={0}
          step="any"
          defaultValue={0}
          aria-label={label}
          onPointerDown={() => {
            dragging.current = true;
          }}
          onPointerUp={release}
          onPointerCancel={release}
          onBlur={release}
          onChange={(e) => {
            if (media.current) media.current.currentTime = Number(e.target.value);
          }}
        />
      </div>
      {showTime && (
        <div className="zh-time">
          <span ref={now} />
          <span ref={total} />
        </div>
      )}
    </div>
  );
}

type MediaRefs = {
  video: Box<HTMLVideoElement>;
  audio: Box<HTMLAudioElement>;
};

/* ==================== VIDEO (barmoq bilan suriladi) ==================== */
function VideoPlayer({ video, audio }: MediaRefs) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [section, seen] = useSeen<HTMLElement>();
  const reel = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLVideoElement | null)[]>([]);
  const settle = useRef(0);
  const stopped = useRef(false); // foydalanuvchi o‘zi to‘xtatgan
  // Foydalanuvchi tanlagan ovoz holati keyingi videoga ham o‘tadi
  const wantMuted = useRef(false);

  useLayoutEffect(() => {
    video.current = items.current[index];
  }, [index, video]);

  // Video ko‘rinmay turganda ishlamaydi: sahifa silliq suriladi, batareya tejaladi
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 });
    if (reel.current) io.observe(reel.current);
    return () => {
      io.disconnect();
      window.clearTimeout(settle.current);
    };
  }, []);

  useEffect(() => {
    const v = items.current[index];
    items.current.forEach((other) => {
      if (!other || other === v) return;
      other.pause();
      if (other.currentTime) other.currentTime = 0;
    });
    if (!v) return;
    if (!visible) {
      v.pause();
      return;
    }
    if (stopped.current) return;
    v.muted = wantMuted.current;
    v.play().catch((err: DOMException) => {
      // Brauzer ovozli avtoijroni taqiqlasa, ovozsiz boshlaymiz
      if (err.name !== "NotAllowedError") return;
      v.muted = true;
      v.play().catch(() => {});
    });
  }, [index, visible]);

  const togglePlay = () => {
    const v = video.current;
    if (!v) return;
    stopped.current = !v.paused;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  const toggleMute = () => {
    const v = video.current;
    if (!v) return;
    if (v.muted) audio.current?.pause(); // ikki ovoz ustma-ust tushmasin
    v.muted = !v.muted;
  };

  const select = (n: number) => {
    if (n === index) return;
    stopped.current = false;
    setIndex(n);
  };

  const goTo = (n: number) => {
    const next = wrap(n, VIDEOS.length);
    const box = reel.current;
    box?.scrollTo({ left: next * box.clientWidth, behavior: calm() ? "auto" : "smooth" });
    select(next);
  };

  // Surish tugagach, ekranda qolgan video faol bo‘ladi
  const onScroll = () => {
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const box = reel.current;
      if (box) select(Math.round(box.scrollLeft / box.clientWidth));
    }, 90);
  };

  return (
    <section ref={section} aria-label="Video" className="zh-video" data-seen={seen}>
      <div className="zh-video-card">
        <svg className="zh-cap" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true">
          <path
            fill="#f4fbfb"
            d="M2 26C2 10 18 8 40 9C80 3 120 11 160 7S250 2 290 8S350 5 372 9S398 12 398 26C396 36 384 34 376 27C362 21 352 36 338 28C318 18 300 24 282 23C262 22 258 38 242 30C228 20 196 25 170 23C150 21 146 33 130 28C112 19 84 25 66 24C50 23 46 38 30 33C18 28 4 38 2 26Z"
          />
        </svg>
        <Bird className="zh-bird" />

        <div ref={reel} className="zh-reel" onScroll={onScroll}>
          {VIDEOS.map((src, i) => (
            <video
              key={i}
              ref={(el) => {
                items.current[i] = el;
              }}
              src={`${src}#t=0.001`}
              playsInline
              preload={Math.abs(i - index) < 2 ? "metadata" : "none"}
              onClick={togglePlay}
              onPlay={() => i === index && setPlaying(true)}
              onPause={() => i === index && setPlaying(false)}
              onVolumeChange={(e) => {
                if (i !== index) return;
                wantMuted.current = e.currentTarget.muted;
                setMuted(e.currentTarget.muted);
              }}
              onEnded={() => i === index && goTo(index + 1)}
            />
          ))}
        </div>

        {muted && (
          <button type="button" onClick={toggleMute} className="zh-unmute">
            <VolumeX size={16} /> Ovozni yoqish
          </button>
        )}

        <div className="zh-video-bar">
          <Seek key={index} media={video} src={VIDEOS[index]} label="Video vaqti" />
          <div className="zh-video-row">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? "Videoni to‘xtatish" : "Videoni ijro etish"}
              className="zh-icon"
            >
              {playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? "Video ovozini yoqish" : "Video ovozini o‘chirish"}
              className="zh-icon"
            >
              {muted ? <VolumeX size={22} /> : <Volume2 size={22} />}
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
              <SkipForward size={22} fill="currentColor" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ==================== MUSIQA (qorli shisha shar) ==================== */
const SWIRL = Array.from({ length: 18 }, (_, i) => {
  const dur = 3.2 + ((i * 7) % 10) * 0.42;
  return {
    animationDuration: `${dur}s`,
    animationDelay: `${-((i * 0.618) % 1) * dur}s`, // aylana bo‘ylab teng sochiladi
    ...cssVars({
      "--r": `${12 + ((i * 11) % 34)}%`,
      "--d": `${3 + (i % 3)}px`,
    }),
  };
});

const GLOBE_PINES = forest([
  [44, 146, 58],
  [68, 152, 42],
  [158, 150, 66],
]);

function MusicPlayer({ video, audio }: MediaRefs) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [section, seen] = useSeen<HTMLElement>();
  const globe = useRef<HTMLDivElement>(null);
  const swirl = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; dx: number } | null>(null);
  const swiped = useRef(false);
  const track = TRACKS[i];

  // Musiqa chalinsa bo‘ron, to‘xtasa qor sekin suzadi, ekrandan chiqsa to‘xtaydi
  useEffect(() => {
    const box = swirl.current;
    if (!box) return;
    const flakes = box.getAnimations({ subtree: true });
    flakes.forEach((a) => a.updatePlaybackRate(playing ? 1 : 0.12));
    const io = new IntersectionObserver(([entry]) => {
      flakes.forEach((a) => (entry.isIntersecting ? a.play() : a.pause()));
    });
    io.observe(box);
    return () => io.disconnect();
  }, [playing]);

  const shake = () => {
    if (calm()) return;
    globe.current?.animate(
      [0, -9, 8, -6, 4, -2, 0].map((deg) => ({ transform: `rotate(${deg}deg)` })),
      { duration: 700, easing: "ease-out" },
    );
  };

  const play = (n = i) => {
    const a = audio.current;
    if (!a) return;
    const next = wrap(n, TRACKS.length);
    if (next !== i) {
      a.src = TRACKS[next].src;
      setI(next);
    }
    shake();
    a.play().catch(() => {});
  };

  const toggle = () => (playing ? audio.current?.pause() : play());

  // Telefonning qulf ekranida qo‘shiq nomi, rasm va boshqaruv tugmalari chiqadi
  useEffect(() => {
    if (!playing || !("mediaSession" in navigator)) return;
    const session = navigator.mediaSession;
    session.metadata = new MediaMetadata({
      title: track.title,
      artist: track.artist,
      artwork: [{ src: new URL(photo, window.location.href).href }],
    });
    session.setActionHandler("previoustrack", () => play(i - 1));
    session.setActionHandler("nexttrack", () => play(i + 1));
    return () => {
      session.setActionHandler("previoustrack", null);
      session.setActionHandler("nexttrack", null);
    };
    // play faqat i ga bog‘liq
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, i]);

  /* Sharni chapga yoki o‘ngga surish qo‘shiqni almashtiradi */
  const onSwipeStart = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.getAnimations().forEach((a) => a.cancel());
    swipe.current = { x: e.clientX, dx: 0 };
    swiped.current = false;
  };

  const onSwipe = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = swipe.current;
    if (!d) return;
    d.dx = e.clientX - d.x;
    if (Math.abs(d.dx) > 8) swiped.current = true;
    if (swiped.current) {
      const pull = d.dx * 0.6;
      e.currentTarget.style.transform = `translateX(${pull}px) rotate(${pull * 0.12}deg)`;
    }
  };

  const onSwipeEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = swipe.current;
    swipe.current = null;
    if (!d || !swiped.current) return;
    const el = e.currentTarget;
    const from = el.style.transform;
    el.style.transform = "";
    if (e.type === "pointerup" && Math.abs(d.dx) > 56) play(i + (d.dx < 0 ? 1 : -1));
    el.animate([{ transform: from }, { transform: "none" }], {
      duration: calm() ? 0 : 650,
      easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
    });
  };

  return (
    <section
      ref={section}
      aria-label="Musiqa"
      className="zh-music"
      data-playing={playing}
      data-seen={seen}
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
        onEnded={() => play(i + 1)}
      />

      <div className="zh-globe-roll" aria-hidden="true">
        <span className="zh-glow" />
        <div
          className="zh-globe-drag"
          onPointerDown={onSwipeStart}
          onPointerMove={onSwipe}
          onPointerUp={onSwipeEnd}
          onPointerCancel={onSwipeEnd}
          onClick={() => {
            if (!swiped.current) toggle();
          }}
        >
          <div ref={globe} className="zh-globe">
            <div className="zh-glass">
              {TRACKS.map((t, n) => (
                <span
                  key={t.title}
                  className="zh-glass-sky"
                  data-on={n === i}
                  style={{ background: `linear-gradient(#1d5a6b 12%, ${t.color} 78%)` }}
                />
              ))}
              <svg viewBox="0 0 200 200">
                <path fill="#377380" d="M0 150L46 108L78 134L122 92L160 130L200 104V200H0Z" />
                <path fill="#0b2a33" d={GLOBE_PINES} />
                <path fill="#16323b" d="M88 124H130V158H88Z" />
                <path fill="#f4fbfb" d="M80 126L109 98L138 126Q134 131 129 126L109 108L89 126Q84 131 80 126Z" />
                <rect className="zh-lamp" x="101" y="132" width="16" height="15" rx="2" fill="#ffd97a" />
                <path fill="#f4fbfb" d="M0 156C40 138 70 158 110 154S170 146 200 154V200H0Z" />
              </svg>
              <div ref={swirl} className="zh-swirl">
                {SWIRL.map((style, n) => (
                  <span key={n} style={style} />
                ))}
              </div>
              <span className="zh-gloss" />
            </div>
            <span className="zh-stand" />
          </div>
        </div>
      </div>

      <div className="zh-panel">
        <SnowHeap />
        <div className="zh-now" key={i}>
          <h2>{track.title}</h2>
          <p>{track.artist}</p>
        </div>

        <Seek media={audio} src={track.src} label="Qo‘shiq vaqti" ridge={RIDGES[i]} showTime />

        <div className="zh-controls">
          <button type="button" onClick={() => play(i - 1)} aria-label="Oldingi qo‘shiq" className="zh-icon">
            <SkipBack size={26} fill="currentColor" />
          </button>
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Musiqani to‘xtatish" : "Musiqani ijro etish"}
            className="zh-play"
          >
            <Pause size={32} fill="currentColor" />
            <Play size={32} fill="currentColor" />
          </button>
          <button type="button" onClick={() => play(i + 1)} aria-label="Keyingi qo‘shiq" className="zh-icon">
            <SkipForward size={26} fill="currentColor" />
          </button>
        </div>

        <ul className="zh-queue" aria-label="Qo‘shiqlar">
          {TRACKS.map((t, n) => (
            <li key={t.title}>
              <button
                type="button"
                onClick={() => (n === i ? toggle() : play(n))}
                aria-current={n === i || undefined}
                style={cssVars({ "--tone": t.color })}
              >
                <span className="zh-bars" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="zh-queue-title">{t.title}</span>
                <span className="zh-queue-artist">{t.artist}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ==================== USLUBLAR ==================== */
const CSS = `
@import url("https://fonts.googleapis.com/css2?family=Geologica:wght@400..800&display=swap");

/* Qishki tong: oy (profil rasmi) qorli tog‘lar ustiga ko‘tariladi.
   Avval telefon uchun yozilgan. Harakatlar transform va opacity’da, blur yo‘q. */
.zh {
  --ground: #0b2a33;
  --deep: #061c23;
  --panel: #123c47;
  --line: #24525e;
  --snow: #f4fbfb;
  --mist: #a9c9cd;
  --red: #ff6b4a;
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
  --spring: cubic-bezier(0.34, 1.56, 0.64, 1);

  position: relative;
  isolation: isolate;
  min-height: 100vh;
  min-height: 100dvh;
  overflow: clip;
  color: var(--snow);
  background: var(--ground);
  font-family: "Geologica", system-ui, sans-serif;
  font-size: 1rem;
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
  -webkit-tap-highlight-color: transparent;
}

html:has(.zh) { background: #14495a; }
html:has(.zh-lightbox[open]) { overflow: hidden; }
@media (hover: hover) {
  html:has(.zh) { scrollbar-gutter: stable; }
}

.zh *, .zh *::before, .zh *::after { box-sizing: border-box; }
.zh :is(h1, h2, p, ul) { margin: 0; padding: 0; }
.zh ul { list-style: none; }
.zh a { color: inherit; text-decoration: none; }
.zh button {
  border: 0;
  padding: 0;
  color: inherit;
  background: none;
  font: inherit;
  cursor: pointer;
}
.zh :is(a, button) { touch-action: manipulation; }
.zh svg { flex: none; }
.zh :is(a, button):focus-visible {
  outline: 3px solid var(--snow);
  outline-offset: 3px;
}

/* ---------- Qor ---------- */
.zh-snow {
  position: fixed;
  inset: 0;
  z-index: 1;
  overflow: hidden;
  pointer-events: none;
}
.zh-snow span {
  position: absolute;
  top: -12px;
  border-radius: 50%;
  background: #fff;
  animation: zh-fall linear infinite;
  will-change: transform;
}
@keyframes zh-fall {
  50% { transform: translate3d(var(--drift), 52vh, 0); }
  to { transform: translate3d(0, 105vh, 0); }
}

/* ---------- To‘plangan qor ---------- */
.zh {
  --pile: 32px; /* telefon ekranida taxminan 0,5 sm */
  --pile-time: 26s; /* to‘liq to‘planish vaqti */
}
.zh-ground {
  position: fixed;
  z-index: 3;
  inset: auto 0 -1px;
  height: var(--pile);
  overflow: hidden;
  pointer-events: none;
}
.zh-ground svg {
  position: absolute;
  bottom: 0;
  left: 0;
  width: max(100%, 900px);
  height: 100%;
  fill: #bcd9df;
  transform-origin: 50% 100%;
  animation: zh-pile var(--pile-time) 1s cubic-bezier(0.2, 0.55, 0.4, 1) both;
  will-change: transform;
}
.zh-ground svg + svg {
  height: 78%;
  fill: var(--snow);
  animation-duration: calc(var(--pile-time) * 1.4);
  animation-delay: 2.5s;
}
.zh-heap {
  position: absolute;
  top: -12px;
  left: 16px;
  width: calc(100% - 32px);
  height: 20px;
  fill: var(--snow);
  pointer-events: none;
  transform-origin: 50% 80%;
  animation: zh-pile calc(var(--pile-time) * 0.7) 1.5s cubic-bezier(0.2, 0.55, 0.4, 1) both;
}
[data-seen="false"] .zh-heap { animation: none; transform: scaleY(0); }
@keyframes zh-pile { from { transform: scaleY(0); } }

/* ---------- Osmon, tog‘lar, oy ---------- */
.zh-hero {
  display: flex;
  flex-direction: column;
  min-height: min(100svh, 900px);
}
.zh-sky {
  position: relative;
  flex: 1;
  display: grid;
  justify-items: center;
  align-items: center;
  padding: max(28px, env(safe-area-inset-top)) 20px 124px;
}
.zh-scene {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: linear-gradient(#14495a, #3f8791 45%, #a8c4b4 72%, #ffd3ad 92%);
}
.zh-layer {
  position: absolute;
  inset: auto 0 -1px;
  height: 200px;
  will-change: transform;
}
.zh-layer svg {
  display: block;
  overflow: visible; /* keng va past ekranda archa uchlari kesilmasin */
  width: 100%;
  height: 100%;
  animation: zh-hill 1.5s var(--ease) both;
}
.zh-far { height: 250px; }
.zh-mid svg { animation-delay: 0.08s; }
.zh-front { height: 170px; }
.zh-front svg { animation-delay: 0.16s; }
@keyframes zh-hill { from { transform: translateY(75%); } }

.zh-moon {
  position: relative;
  z-index: 2;
  width: min(66vw, 36svh, 340px);
  animation: zh-moonrise 1.7s var(--ease) both;
}
@keyframes zh-moonrise {
  from { opacity: 0; transform: translateY(85%) scale(0.6); }
}
.zh-moon::before {
  content: "";
  position: absolute;
  inset: -34%;
  z-index: -1;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgb(255 236 214 / 0.75) 55%, rgb(255 226 196 / 0.28) 74%, transparent);
  pointer-events: none;
  animation: zh-breathe 6s ease-in-out infinite alternate;
}
@keyframes zh-breathe {
  from { opacity: 0.6; transform: scale(0.94); }
  to { opacity: 1; transform: scale(1.04); }
}
.zh .zh-moon-face {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 50%;
  cursor: zoom-in;
}
.zh-moon-face > img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 50%;
}
.zh-moon-face[data-open="true"] > * { visibility: hidden; }
.zh-moon-hint {
  position: absolute;
  right: 5%;
  bottom: 5%;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  color: var(--ground);
  background: var(--snow);
  animation: zh-pop 0.6s 1.1s var(--spring) both;
}
@keyframes zh-pop { from { transform: scale(0); } }

/* Sahifa surilganda qatlamlar turli tezlikda yuradi (compositor’da) */
@supports (animation-timeline: scroll()) {
  @media (prefers-reduced-motion: no-preference) {
    .zh-far, .zh-mid {
      animation: zh-sink linear both;
      animation-timeline: scroll(root);
      animation-range: 0 600px;
    }
    .zh-far { --sink: 110px; }
    .zh-mid { --sink: 55px; }
  }
}
@keyframes zh-sink { to { transform: translateY(var(--sink)); } }

/* ---------- Ism ---------- */
.zh-intro {
  position: relative;
  z-index: 2;
  width: min(1120px, 100%);
  margin-inline: auto;
  padding: 0 20px calc(var(--pile) + 14px);
}
.zh h1 {
  margin-top: -14px;
  font-size: min(16.2vw, 6rem);
  font-weight: 800;
  line-height: 0.98;
  letter-spacing: -0.055em;
}
.zh h1 span {
  display: block;
  overflow: clip;
  padding: 0 0.08em 0.2em 0;
  margin: 0 -0.08em -0.2em 0;
}
.zh h1 b {
  display: inline-block;
  font-weight: inherit;
  animation: zh-name 1s 0.35s var(--ease) both;
}
.zh h1 span + span b { animation-delay: 0.45s; }
@keyframes zh-name { from { transform: translateY(125%); } }

.zh-bio {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 16px;
  color: var(--mist);
  font-size: clamp(0.94rem, 4vw, 1.15rem);
}
.zh-bio span { display: grid; color: var(--snow); }
.zh-zap { color: var(--red); }

.zh-actions { display: flex; gap: 10px; margin-top: 22px; }
.zh-write, .zh-call {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 60px;
  border-radius: 30px;
  font-size: 1.06rem;
  font-weight: 600;
}
.zh .zh-write {
  position: relative;
  flex: 1;
  max-width: 340px;
  color: var(--ground);
  background: var(--red);
}
.zh .zh-call {
  width: 60px;
  color: var(--ground);
  background: var(--snow);
}

/* Bosilganda darrov javob beradi, qo‘yib yuborilganda prujinadek qaytadi */
.zh :is(.zh-write, .zh-call, .zh-icon, .zh-play, .zh-unmute, .zh-news, .zh-moon-face) {
  transition: transform 0.45s var(--spring);
}
.zh :is(.zh-write, .zh-call, .zh-icon, .zh-play, .zh-unmute, .zh-news, .zh-moon-face):active {
  transform: scale(0.94);
  transition-duration: 0.08s;
}

/* ---------- Video ---------- */
.zh-body {
  position: relative;
  z-index: 2;
  width: min(1120px, 100%);
  margin-inline: auto;
  padding: 48px 16px calc(var(--pile) + 32px + env(safe-area-inset-bottom));
}
.zh-media { display: grid; grid-template-columns: minmax(0, 1fr); gap: 56px; }

.zh-video-card {
  position: relative;
  border-radius: 26px;
  background: var(--deep);
  transform: translateY(70px) scale(0.92);
  transition: transform 0.9s var(--ease);
}
[data-seen="true"] .zh-video-card { transform: none; }
.zh-cap {
  position: absolute;
  z-index: 2;
  top: -13px;
  left: -3px;
  width: calc(100% + 6px);
  height: 36px;
  pointer-events: none;
  transform: translateY(-46px);
  opacity: 0;
  transition: transform 0.7s 0.35s cubic-bezier(0.5, 0, 0.3, 1.3), opacity 0.2s 0.35s;
}
[data-seen="true"] .zh-cap { transform: none; opacity: 1; }
.zh-bird {
  position: absolute;
  z-index: 3;
  top: -54px;
  right: 42px;
  width: 52px;
  pointer-events: none;
  opacity: 0;
  transform: translate(150px, -130px) rotate(-24deg);
  transition: transform 1s 0.8s var(--ease), opacity 0.2s 0.8s;
}
[data-seen="true"] .zh-bird {
  opacity: 1;
  transform: none;
  animation: zh-hop 7s 3s infinite;
}
@keyframes zh-hop {
  0%, 84%, 100% { transform: none; }
  87% { transform: translate(-5px, -11px) rotate(-6deg); }
  90% { transform: translateX(-10px); }
  94% { transform: translate(-5px, -9px) rotate(5deg); }
  97% { transform: none; }
}

.zh-reel {
  display: flex;
  overflow-x: auto;
  overflow-y: hidden;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  border-radius: 26px 26px 0 0;
}
.zh-reel::-webkit-scrollbar { display: none; }
.zh-reel video {
  flex: 0 0 100%;
  width: 100%;
  height: min(66svh, 135vw);
  object-fit: contain;
  scroll-snap-align: center;
  scroll-snap-stop: always;
  cursor: pointer;
}
.zh .zh-unmute {
  position: absolute;
  z-index: 2;
  top: 36px;
  left: 14px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 44px;
  padding: 0 18px;
  border-radius: 22px;
  color: var(--ground);
  background: var(--snow);
  font-size: 0.94rem;
  font-weight: 600;
}
.zh-video-bar { padding: 4px 18px 10px; }
.zh-video-row { display: flex; align-items: center; }
.zh-video-row > .zh-icon:first-child { margin-left: -12px; }
.zh-video-row > .zh-icon:last-child { margin-right: -12px; }
.zh .zh-icon {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
}
.zh-dots { display: flex; margin-inline: auto; }
.zh .zh-dots button { display: grid; place-items: center; width: 34px; height: 48px; }
.zh-dots button::before {
  content: "";
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--snow);
  opacity: 0.4;
  transform: scale(0.6);
  transition: transform 0.5s var(--spring), opacity 0.3s;
}
.zh-dots button[aria-current]::before { opacity: 1; transform: none; }

/* ---------- Shisha shar ---------- */
.zh-music { display: flex; flex-direction: column; align-items: center; }
.zh-globe-roll {
  position: relative;
  z-index: 1;
  transform: translateX(-70vw) rotate(-200deg);
  transition: transform 1.3s var(--ease);
}
[data-seen="true"] .zh-globe-roll { transform: none; }
.zh-globe-drag { position: relative; touch-action: pan-y; cursor: grab; user-select: none; -webkit-user-select: none; }
.zh-globe-drag:active { cursor: grabbing; }
.zh-globe { width: min(68vw, 40svh, 280px); min-width: 190px; transform-origin: 50% 100%; }
/* Musiqa chalinganda shar atrofi qo‘shiq rangida yorishadi */
.zh-glow {
  position: absolute;
  inset: -26% -26% 0;
  border-radius: 50%;
  background: radial-gradient(closest-side, var(--track) 40%, transparent);
  opacity: 0;
  transform: scale(0.8);
  transition: opacity 0.9s, transform 1.2s var(--ease);
  pointer-events: none;
}
[data-playing="true"] .zh-glow { opacity: 0.34; transform: none; }
.zh-glass {
  position: relative;
  z-index: 1;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 50%;
  isolation: isolate;
}
.zh-glass > * { position: absolute; inset: 0; }
.zh-glass-sky { opacity: 0; transition: opacity 0.8s; }
.zh-glass-sky[data-on="true"] { opacity: 1; }
.zh-lamp { opacity: 0.25; transition: opacity 0.5s; }
[data-playing="true"] .zh-lamp { opacity: 1; }
.zh-swirl span {
  position: absolute;
  inset: 0;
  animation: zh-swirl linear infinite;
  will-change: transform;
}
.zh-swirl span::before {
  content: "";
  position: absolute;
  top: var(--r);
  left: 50%;
  width: var(--d);
  height: var(--d);
  border-radius: 50%;
  background: #fff;
}
@keyframes zh-swirl { to { transform: rotate(1turn); } }
.zh-gloss {
  border-radius: 50%;
  background: radial-gradient(ellipse 20% 11% at 29% 19%, rgb(255 255 255 / 0.5), transparent);
  box-shadow: inset 0 0 0 5px rgb(255 255 255 / 0.3);
}
.zh-stand {
  display: block;
  width: 72%;
  height: 46px;
  margin: -24px auto 0;
  border-radius: 14px 14px 10px 10px;
  background: var(--red);
}

.zh-panel {
  position: relative;
  width: 100%;
  margin-top: -14px;
  padding: 38px 22px 12px;
  border-radius: 26px;
  background: var(--panel);
}
.zh-now { text-align: center; margin-bottom: 14px; animation: zh-swap 0.6s var(--ease); }
@keyframes zh-swap { from { opacity: 0; transform: translateX(36px); } }
.zh h2 { font-size: 1.75rem; font-weight: 700; line-height: 1.2; letter-spacing: -0.035em; }
.zh-now p { margin-top: 2px; color: var(--mist); }
.zh-controls { display: flex; align-items: center; justify-content: center; gap: 22px; margin-top: 4px; }
.zh .zh-play {
  display: grid;
  place-items: center;
  width: 76px;
  height: 76px;
  border-radius: 50%;
  color: var(--ground);
  background: var(--track);
}
.zh-play svg {
  grid-area: 1 / 1;
  transition: transform 0.45s var(--spring), opacity 0.2s;
}
.zh-play svg:first-child, [data-playing="true"] .zh-play svg:last-child { opacity: 0; transform: scale(0.3) rotate(-70deg); }
[data-playing="true"] .zh-play svg:first-child { opacity: 1; transform: none; }

.zh .zh-queue { margin: 22px -10px 0; }
.zh .zh-queue li { border-top: 1px solid var(--line); }
.zh .zh-queue button {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 56px;
  padding-inline: 10px;
  text-align: left;
}
.zh-queue-title { flex: none; font-weight: 600; }
.zh-queue-artist {
  min-width: 0;
  margin-left: auto;
  overflow: hidden;
  color: var(--mist);
  font-size: 0.875rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.zh-bars { display: flex; align-items: flex-end; gap: 3px; width: 18px; height: 18px; }
.zh-bars i {
  flex: 1;
  height: 100%;
  border-radius: 2px;
  background: var(--tone);
  opacity: 0.45;
  transform: scaleY(0.25);
  transform-origin: 50% 100%;
}
[aria-current] > .zh-bars i { opacity: 1; }
[data-playing="true"] [aria-current] > .zh-bars i { animation: zh-bar 0.9s ease-in-out infinite alternate; }
.zh .zh-bars i:nth-child(2) { animation-duration: 0.62s; animation-delay: -0.4s; }
.zh .zh-bars i:nth-child(3) { animation-duration: 0.76s; animation-delay: -0.2s; }
@keyframes zh-bar { to { transform: scaleY(1); } }

/* ---------- Vaqt chizig‘i ---------- */
.zh-seek { position: relative; height: 32px; }
.zh-seek-track {
  position: absolute;
  inset: 13px 0;
  overflow: hidden;
  border-radius: 3px;
  background: #2f5a66;
}
.zh-seek-fill, .zh-seek-fill > span {
  position: absolute;
  inset: 0;
  overflow: hidden;
  will-change: transform;
}
.zh-seek-fill > span { background: var(--track, var(--red)); }
/* Pleyerdagi tog‘ tizmasi: chalingan qismi yorishib boradi */
.zh-ridge { height: 78px; }
.zh-ridge .zh-seek-track { inset: 0 0 14px; border-radius: 0; background: none; }
.zh-ridge svg { position: absolute; inset: 0; width: 100%; height: 100%; fill: #2f6470; }
.zh-ridge .zh-seek-fill > span { background: none; }
.zh-ridge .zh-seek-fill svg { fill: var(--track); }
.zh-ridge .zh-seek-thumb::before { top: auto; bottom: 7px; }
.zh-seek-thumb {
  position: absolute;
  inset: 0;
  pointer-events: none;
  will-change: transform;
}
.zh-seek-thumb::before {
  content: "";
  position: absolute;
  top: 8px;
  left: -8px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--snow);
  transition: transform 0.3s var(--ease);
}
.zh-seek input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
  touch-action: pan-y;
}
.zh-seek input:disabled { cursor: default; }
.zh-seek:has(input:active:enabled) .zh-seek-thumb::before { transform: scale(1.35); }
.zh-seek:has(input:focus-visible) {
  outline: 3px solid var(--red);
  outline-offset: 2px;
  border-radius: 8px;
}
.zh-time {
  display: flex;
  justify-content: space-between;
  min-height: 1.5em;
  color: var(--mist);
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
}

/* ---------- Havolalar ---------- */
.zh-nav { margin-top: 56px; }
.zh .zh-news {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  height: 84px;
  padding: 0 26px;
  border-radius: 42px;
  color: var(--ground);
  background: #ffd3ad;
  font-size: 1.45rem;
  font-weight: 700;
  letter-spacing: -0.035em;
}
.zh-news span { flex: 1; }
.zh-nav ul { margin-top: 14px; }
.zh-nav li {
  transform: translateX(calc(40px + var(--n, 0) * 34px));
  transition: transform 0.8s var(--ease);
}
.zh-nav li:nth-child(2) { --n: 1; }
.zh-nav li:nth-child(3) { --n: 2; }
.zh-nav li:nth-child(4) { --n: 3; }
.zh-nav[data-seen="true"] li { transform: none; }
.zh-nav li + li { border-top: 1px solid var(--line); }
.zh-nav li a {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 68px;
  padding-inline: 10px;
  transition: opacity 0.3s;
}
.zh-nav li a:active { opacity: 0.55; transition-duration: 0s; }
.zh-link-name { font-size: 1.06rem; font-weight: 600; }
.zh-link-note {
  min-width: 0;
  margin-left: auto;
  overflow: hidden;
  color: var(--mist);
  font-size: 0.9rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ---------- Katta rasm ---------- */
.zh-lightbox {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: 0;
  border: 0;
  overflow: hidden;
  background: none;
  color: var(--snow);
  cursor: zoom-out;
}
.zh-lightbox[open] { display: grid; place-items: center; }
.zh-lightbox::backdrop { background: none; }
.zh-lightbox-bg {
  position: absolute;
  inset: 0;
  background: rgb(4 20 26 / 0.95);
  will-change: opacity;
}
.zh-lightbox > img {
  --ratio: 0.8;
  position: relative;
  width: min(100vw - 32px, (100vh - 144px) * var(--ratio), 1100px);
  width: min(100vw - 32px, (100dvh - 144px) * var(--ratio), 1100px);
  height: auto;
  transform-origin: 0 0;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  touch-action: pinch-zoom;
  will-change: transform, clip-path;
}
.zh-lightbox > img:active { cursor: grabbing; }
.zh .zh-lightbox-close {
  position: absolute;
  top: max(12px, env(safe-area-inset-top));
  right: max(16px, env(safe-area-inset-right));
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  color: var(--ground);
  background: var(--snow);
}

/* ---------- Ekran o‘lchamlari ---------- */
/* Juda tor telefon */
@media (max-width: 345px) {
  .zh-intro { padding-inline: 14px; }
  .zh-body { padding-inline: 10px; }
  .zh-write { font-size: 0.97rem; }
  .zh-panel { padding-inline: 16px; }
  .zh .zh-dots button { width: 28px; }
}

/* Past bo‘yli telefon */
@media (max-width: 599px) and (max-height: 600px) {
  .zh-sky { padding: 14px 20px 96px; }
}

/* Katta telefon va planshet */
@media (min-width: 600px) {
  .zh-layer { height: 240px; }
  .zh-far { height: 310px; }
  .zh-front { height: 200px; }
  .zh-sky { padding-bottom: 160px; }
  .zh-moon { width: min(50vw, 38svh, 400px); }
  .zh-intro { text-align: center; }
  .zh h1 { font-size: min(9vw, 7.4rem); }
  .zh h1 span { display: inline-block; }
  .zh-bio, .zh-actions { justify-content: center; }
  .zh-body { max-width: 640px; padding-top: 72px; }
  .zh-reel video { height: min(66svh, 680px); }
}

/* Kompyuter va yotqizilgan planshet */
@media (min-width: 900px) {
  .zh { --pile: 24px; }
  .zh-hero { min-height: min(100svh, 1100px); }
  .zh-body { max-width: 1160px; padding: 96px 24px 72px; }
  .zh-media { grid-template-columns: minmax(0, 1.45fr) minmax(330px, 1fr); gap: clamp(28px, 4vw, 56px); align-items: end; }
  .zh-reel video { height: clamp(440px, 48vw, 600px); }
  .zh-nav { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr); gap: 56px; align-items: center; margin-top: 88px; }
  .zh .zh-news { height: 120px; padding: 0 40px; border-radius: 60px; font-size: 2rem; }
}

/* Juda keng ekran */
@media (min-width: 1700px) {
  .zh-layer { height: 320px; }
  .zh-far { height: 420px; }
  .zh-front { height: 260px; }
  .zh-sky { padding-bottom: 210px; }
  .zh-body { max-width: 1320px; }
}

/* Yonboshlatilgan telefon */
@media (orientation: landscape) and (max-height: 500px) {
  .zh { --pile: 20px; }
  .zh-layer { height: 110px; }
  .zh-far { height: 150px; }
  .zh-front { height: 90px; }
  .zh-sky { padding: 14px 20px 58px; }
  .zh-moon { width: 40svh; }
  .zh-moon-hint { width: 36px; height: 36px; }
  .zh h1 { font-size: min(8.6vw, 15svh); }
  .zh-bio { margin-top: 8px; }
  .zh-actions { margin-top: 12px; }
  .zh-write, .zh-call { height: 48px; }
  .zh .zh-call { width: 48px; }
  .zh-intro { padding-bottom: calc(var(--pile) + 6px); }
  .zh-body { padding-inline: max(16px, env(safe-area-inset-left)) max(16px, env(safe-area-inset-right)); }
  .zh-reel video { height: 74svh; }
}

@media (prefers-reduced-motion: reduce) {
  .zh-snow { display: none; }
  .zh *, .zh *::before, .zh *::after {
    animation: none !important;
    transition: none !important;
  }
}
`;

/* ==================== HOME ==================== */
export function Home() {
  const video = useRef<HTMLVideoElement | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [links, linksSeen] = useSeen<HTMLElement>();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="zh">
      <style>{CSS}</style>
      <Snowfall />
      <SnowGround />

      <main>
        <header className="zh-hero">
          <div className="zh-sky">
            <Scenery />
            <Portrait />
          </div>

          <div className="zh-intro">
            <h1>
              <span>
                <b>Erkinov</b>
              </span>{" "}
              <span>
                <b>Ziyodullo</b>
              </span>
            </h1>
            <div className="zh-bio">
              <p>Veb va mobil ilovalar yarataman</p>
              <Zap size={18} fill="currentColor" className="zh-zap" aria-hidden="true" />
              <span title="Nike">
                <SiNike size={24} />
              </span>
            </div>
            <div className="zh-actions">
              <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" className="zh-write">
                <SnowHeap />
                <Send size={20} /> Telegramda yozish
              </a>
              <a href={PHONE.url} className="zh-call" aria-label={`Qo‘ng‘iroq qilish: ${PHONE.label}`}>
                <Phone size={22} />
              </a>
            </div>
          </div>
        </header>

        <div className="zh-body">
          <div className="zh-media">
            <VideoPlayer video={video} audio={audio} />
            <MusicPlayer video={video} audio={audio} />
          </div>

          <nav ref={links} aria-label="Havolalar" className="zh-nav" data-seen={linksSeen}>
            <Link to="/news" className="zh-news">
              <SnowHeap />
              <Newspaper size={28} strokeWidth={2} />
              <span>Yangiliklar</span>
              <ArrowUpRight size={28} />
            </Link>

            <ul>
              {LINKS.map((l) => {
                const outside = l.url.startsWith("http");
                return (
                  <li key={l.name}>
                    <a href={l.url} {...(outside && { target: "_blank", rel: "noopener noreferrer" })}>
                      <l.icon size={24} strokeWidth={1.75} />
                      <span className="zh-link-name">{l.name}</span>
                      <span className="zh-link-note">{l.note}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </main>
    </div>
  );
}

export default Home;
