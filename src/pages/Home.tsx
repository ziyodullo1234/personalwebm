import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ChangeEvent, PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  FastForward,
  CarFront,
  Github,
  Instagram,
  Maximize2,
  Pause,
  Phone,
  Play,
  Rewind,
  Send,
  Ship as ShipIcon,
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
import musiqa0 from "./musiqa.mp3";
import musiqa1 from "./musiqa1.mp3";
import musiqa2 from "./musiqa2.mp3";

import video0 from "./video.mp4";
import video1 from "./video1.mp4";
import video2 from "./video2.mp4";
import video3 from "./video3.mp4";
import video4 from "./video4.mp4";

import photo from "./rasm2.jpg";

const TRACKS = [
  {
    title: "Yor",
    artist: "G‘aybulla Tursunov",
    src: yorMusic,
    color: "#ffc98a",
    sky: "linear-gradient(#17384f, #8a5f6d 42%, #f2a27a 74%, #ffd9a8)",
  },
  {
    title: "100 причин",
    artist: "Xcho, Пабло, Mr Lambo",
    src: prichinMusic,
    color: "#8fd6e8",
    sky: "linear-gradient(#0a2440, #1f5f83 45%, #7fc1d4 78%, #dff3f4)",
  },
  {
    title: "Musiqa", // musiqa.mp3
    artist: "",
    src: musiqa0,
    color: "#f7b0a1",
    sky: "linear-gradient(#1d2b4a, #7a4a68 44%, #e88a7d 76%, #ffd3b8)",
  },
  {
    title: "Ты и Я",
    artist: "Xcho",
    src: musiqa1,
    color: "#a9dfc0",
    sky: "linear-gradient(#0b2b3a, #2a6f73 45%, #86c9ae 78%, #e6f5dc)",
  },
  {
    title: "Daydi",
    artist: "G‘aybulla Tursunov",
    src: musiqa2,
    color: "#f3d98b",
    sky: "linear-gradient(#14284a, #4b5f86 44%, #c9a77f 76%, #fbe6b0)",
  },
];

const VIDEOS = [video0, video1, video2, video3, video4];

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

// Ref ichidagi element almashishi mumkin (faol video), shuning uchun current yoziladigan
type Box<T> = { current: T | null };

const cssVars = (vars: Record<`--${string}`, string | number>) => vars as CSSProperties;

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ==================== QOR FIZIKASI ====================
   Yaqin uchqunlar nimaga tegsa, o‘sha yerda qoladi.
   Har bir <SnowCap /> o‘zi turgan element ustidagi qorni saqlaydi: tugma, karta, rasm yoki harflar. */
type Heap = {
  cv: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  host: HTMLElement;
  ground: boolean;
  bin: number;
  rate: number;
  top: Float32Array; // sirtning balandligi (NaN — bo‘sh joy)
  cap: Float32Array; // shu joyda qor qanchagacha yig‘iladi
  goal: Float32Array;
  now: Float32Array;
  x: number;
  y: number;
  scale: number;
  live: boolean;
  busy: boolean;
};

const LIFT = 40; // sirt ustida qor uchun qoldirilgan joy
const SIDE = 6;

const waves = (x: number, seed: number) =>
  0.66 + 0.2 * Math.sin(x / 31 + seed) + 0.1 * Math.sin(x / 13 + seed * 2.3) + 0.12 * Math.sin(x / 67 + seed * 1.7);

/* Harflarning yuqori chizig‘ini topadi: har bir harfni o‘z joyiga chizib, ustunlab qaraymiz */
function textProfile(host: HTMLElement, width: number, height: number, bin: number, count: number) {
  const top = new Float32Array(count).fill(NaN);
  const cv = document.createElement("canvas");
  cv.width = Math.max(1, Math.ceil(width));
  cv.height = Math.max(1, Math.ceil(height));
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  if (!ctx) return top;
  const css = getComputedStyle(host);
  ctx.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
  const ascent = ctx.measureText("E").fontBoundingBoxAscent;
  const box = host.getBoundingClientRect();
  const walker = document.createTreeWalker(host, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? "";
    for (let i = 0; i < text.length; i++) {
      if (!text[i].trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      ctx.fillText(text[i], r.left - box.left, r.top - box.top + ascent);
    }
  }
  const { data } = ctx.getImageData(0, 0, cv.width, cv.height);
  for (let i = 0; i < count; i++) {
    const x = Math.min(cv.width - 1, Math.round(i * bin));
    for (let y = 0; y < cv.height; y++) {
      if (data[(y * cv.width + x) * 4 + 3] > 120) {
        top[i] = y;
        break;
      }
    }
  }
  return top;
}

function makeHeap(cv: HTMLCanvasElement, seed: number): Heap | null {
  const host = cv.parentElement;
  const ctx = cv.getContext("2d");
  if (!host || !ctx) return null;
  const width = host.offsetWidth;
  const height = host.offsetHeight;
  if (!width) return null;
  const kind = cv.dataset.snow;
  const bin = kind === "text" ? 2 : 3;
  const count = Math.floor(width / bin) + 1;
  const css = getComputedStyle(host);
  const em = parseFloat(css.fontSize);
  const max = kind === "text" ? Math.min(em * 0.15, 13) : Number(cv.dataset.max ?? 18);

  let top: Float32Array;
  if (kind === "text") {
    top = textProfile(host, width, height, bin, count);
  } else {
    const raw = css.borderTopLeftRadius;
    const r = Math.min(raw.includes("%") ? (width * parseFloat(raw)) / 100 : parseFloat(raw) || 0, width / 2);
    top = Float32Array.from({ length: count }, (_, i) => {
      const d = r - Math.min(i * bin, width - i * bin);
      return d > 0 ? r - Math.sqrt(Math.max(0, r * r - d * d)) : 0;
    });
  }

  // Tik joyda qor turmaydi, chetlarda yupqalashadi
  let deep = 0;
  const cap = top.map((t, i) => {
    if (Number.isNaN(t)) return 0;
    const a = top[i - 1] ?? NaN;
    const b = top[i + 1] ?? NaN;
    const edge = Number.isNaN(a) || Number.isNaN(b);
    const slope = edge ? 0.55 : Math.abs(b - a) / (2 * bin);
    const hold = Math.max(0, 1 - slope / 1.25);
    if (hold > 0) deep = Math.max(deep, t);
    return max * waves(i * bin, seed) * hold;
  });
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 1; i < count - 1; i++) {
      if (cap[i - 1] && cap[i + 1]) cap[i] = (cap[i - 1] + cap[i] * 2 + cap[i + 1]) / 4;
    }
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = width + SIDE * 2;
  const h = LIFT + deep + 10;
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  cv.style.cssText = `left:${-SIDE}px;top:${-LIFT}px;width:${w}px;height:${h}px`;
  ctx.setTransform(dpr, 0, 0, dpr, SIDE * dpr, LIFT * dpr);

  return {
    cv,
    ctx,
    host,
    bin,
    top,
    cap,
    ground: kind === "ground",
    rate: Number(cv.dataset.rate ?? 1),
    goal: new Float32Array(count),
    now: new Float32Array(count),
    x: 0,
    y: 0,
    scale: 1,
    live: false,
    busy: false,
  };
}

function drop(heap: Heap, at: number, amount: number) {
  const { top, cap, goal } = heap;
  const base = top[at];
  if (Number.isNaN(base)) return;
  for (let k = -6; k <= 6; k++) {
    const i = at + k;
    if (i < 0 || i >= goal.length || !(Math.abs(top[i] - base) < 14)) continue;
    goal[i] = Math.min(cap[i], goal[i] + amount * Math.exp((-k * k) / 11));
  }
}

function drawHeap(heap: Heap, snap = false) {
  const { ctx, top, goal, now, bin } = heap;
  let moving = false;
  if (snap && !heap.busy) now.set(goal);
  for (let i = 0; i < now.length; i++) {
    const gap = goal[i] - now[i];
    if (Math.abs(gap) > 0.04) {
      now[i] += gap * 0.22;
      moving = true;
    }
  }
  heap.busy = moving;
  ctx.clearRect(-SIDE, -LIFT, heap.cv.width, heap.cv.height);

  // Ikki qatlam: pastda soya, ustida oq qor
  for (const shade of [true, false]) {
    ctx.fillStyle = shade ? "#b9d6de" : "#f6fcfd";
    ctx.beginPath();
    let start = -1;
    for (let i = 0; i <= now.length; i++) {
      const solid = i < now.length && now[i] > 0.15 && (start < 0 || Math.abs(top[i] - top[i - 1]) < 12);
      if (solid && start < 0) start = i;
      if (solid || start < 0) continue;
      const end = i - 1;
      if (end > start) {
        ctx.moveTo(start * bin, top[start] + 1);
        for (let k = start; k <= end; k++) ctx.lineTo(k * bin, top[k] - now[k]);
        ctx.lineTo(end * bin, top[end] + 1);
        for (let k = end; k >= start; k--) {
          const hang = Math.min(now[k] * 0.3, 4);
          ctx.lineTo(k * bin, top[k] + (shade ? hang : -hang * 0.7) + 0.6);
        }
      }
      start = -1;
    }
    ctx.fill();
  }
}

type Flake = {
  el: HTMLElement;
  size: number;
  speed: number;
  x: number;
  from: number;
  to: number;
  heap: Heap | null;
  run: Animation | null;
};

/* Har uchqunning qayerga tushishi oldindan hisoblanadi, uchishini esa brauzer (GPU) bajaradi.
   JavaScript sekundiga 2–3 marta qisqa ishlaydi, shuning uchun ekran o‘z chastotasida silliq yuradi. */
function useSnow() {
  const sky = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = sky.current;
    const root = layer?.parentElement;
    if (!layer || !root) return;

    const still = calm();
    let heaps: Heap[] = [];
    let flakes: Flake[] = [];
    let landed: Flake[] = [];
    let W = 0;
    let H = 0;
    let view = 0; // ekranning yuqori cheti, qatlam koordinatasida
    let frame = 0;
    let rebuild = 0;
    let settle = 0;
    let alive = true;

    const measure = () => {
      const base = root.getBoundingClientRect();
      view = -base.top;
      W = base.width;
      H = window.innerHeight;
      heaps.forEach((h) => {
        const r = h.host.getBoundingClientRect();
        const state = h.host.closest<HTMLElement>("[data-state]")?.dataset.state;
        const shown = !state || state === "on";
        if (h.live && !shown) shed(h, 1);
        h.x = r.left - base.left;
        h.y = r.top + view;
        h.scale = r.width / h.host.offsetWidth || 1;
        h.live = shown && r.top > -60 && r.top < H + 20 && r.right > 0 && r.left < W;
      });
    };

    const binAt = (h: Heap, x: number) => Math.round((x - h.x) / h.scale / h.bin);

    /* Shu nuqtadan pastdagi eng yaqin sirt */
    const landing = (x: number, from: number) => {
      let to = view + H + 12;
      let heap: Heap | null = null;
      for (const h of heaps) {
        if (!h.live) continue;
        const i = binAt(h, x);
        if (!(h.top[i] >= 0)) continue;
        const y = h.y + (h.top[i] - h.now[i]) * h.scale;
        if (y > from + 4 && y < to) {
          to = y;
          heap = h;
        }
      }
      return { to, heap };
    };

    const fly = (f: Flake, from: number, fade: boolean) => {
      f.run?.cancel();
      const { to, heap } = landing(f.x, from);
      Object.assign(f, { from, to, heap });
      const path = Math.max(to - from, 1);
      const steps = Math.min(24, Math.max(4, Math.ceil(path / 36)));
      const sway = 10 + Math.random() * 18;
      const turns = (path / 240) * (Math.random() < 0.5 ? -1 : 1);
      f.run = f.el.animate(
        Array.from({ length: steps + 1 }, (_, k) => {
          const t = k / steps;
          const x = f.x + Math.sin(t * turns * 6.283) * sway * Math.min(1, (1 - t) * 3);
          return {
            transform: `translate3d(${x.toFixed(1)}px, ${(from + path * t).toFixed(1)}px, 0)`,
            opacity: fade && !k ? 0 : 1,
          };
        }),
        { duration: (path / f.speed) * 1000, fill: "both" },
      );
      f.run.onfinish = () => {
        if (f.heap) {
          // Sahifa surilgan bo‘lsa, pastki uyum boshqa joyda: u holda qor qo‘shilmaydi
          if (!f.heap.ground || Math.abs(f.to - view - H) < 60) {
            drop(f.heap, binAt(f.heap, f.x), 0.5 + f.size * 0.16);
          }
        }
        landed.push(f); // tushgan joyida turadi, keyingi navbatda yana osmondan uchadi
      };
    };

    const launch = (f: Flake) => {
      f.x = Math.random() * W;
      fly(f, view - 12 - Math.random() * 60, false);
    };

    const scatter = (f: Flake) => {
      f.x = Math.random() * W;
      fly(f, view + Math.random() * H * 0.9, true);
    };

    /* Surish tugagach har bir uchqun turgan joyidan yangi nishonga uchadi */
    const retarget = () => {
      measure();
      landed = [];
      for (const f of flakes) {
        const p = f.run?.effect?.getComputedTiming().progress ?? 0;
        const y = f.from + (f.to - f.from) * p;
        if (y < view - 90 || y > view + H) scatter(f);
        else {
          const m = new DOMMatrixReadOnly(getComputedStyle(f.el).transform);
          f.x = m.m41;
          fly(f, y, false);
        }
      }
    };

    /* To‘kilish: faqat shu lahzada kadrma-kadr chiziladi */
    const melt = () => {
      frame = 0;
      let busy = false;
      for (const h of heaps) {
        if (!h.busy) continue;
        drawHeap(h);
        busy ||= h.busy;
      }
      if (busy) frame = requestAnimationFrame(melt);
    };

    const shed = (h: Heap, part: number) => {
      const step = Math.max(1, Math.floor(h.now.length / 14));
      for (let i = 0; i < h.now.length; i++) {
        if (i % step === 0 && h.now[i] > 1.5) {
          const bit = document.createElement("i");
          const size = 4 + Math.random() * 5;
          bit.style.width = bit.style.height = `${size}px`;
          layer.append(bit);
          const x = h.x + i * h.bin * h.scale;
          const y = h.y + h.top[i] - h.now[i];
          const push = (Math.random() - 0.5) * 60;
          const fall = 260 + Math.random() * 160;
          bit.animate(
            Array.from({ length: 13 }, (_, k) => {
              const t = k / 12;
              return {
                transform: `translate3d(${x + push * t}px, ${y - 34 * t + (fall + 34) * t * t}px, 0)`,
                opacity: Math.min(1, (1 - t) * 3),
              };
            }),
            { duration: 900 + Math.random() * 300, fill: "both" },
          ).onfinish = () => bit.remove();
        }
        h.goal[i] *= 1 - part;
      }
      h.busy = true;
      if (!frame) frame = requestAnimationFrame(melt);
    };

    const build = () => {
      const old = new Map(heaps.map((h) => [h.cv, h]));
      heaps = [...root.querySelectorAll<HTMLCanvasElement>("canvas[data-snow]")].flatMap((el, i) => {
        const h = makeHeap(el, i * 1.9 + 0.7);
        if (!h) return [];
        const was = old.get(el);
        // Ekran burilsa ham yig‘ilgan qor yo‘qolmaydi
        const kept = was
          ? was.goal.reduce((a, b) => a + b, 0) / (was.cap.reduce((a, b) => a + b, 0) || 1)
          : Number(el.dataset.fill ?? 0);
        h.goal = h.cap.map((c) => c * (still ? 1 : kept));
        drawHeap(h, true);
        return [h];
      });
      measure();
      if (still) return;
      const want = Math.round(Math.min(64, Math.max(30, (W * H) / 10500)));
      flakes.splice(want).forEach((f) => {
        f.run?.cancel();
        f.el.remove();
      });
      while (flakes.length < want) {
        const el = document.createElement("i");
        const size = 3 + Math.random() ** 2 * 5;
        el.style.width = el.style.height = `${size}px`;
        layer.append(el);
        const f: Flake = {
          el,
          size,
          speed: 34 + size * 8 + Math.random() * 16,
          x: 0,
          from: 0,
          to: 0,
          heap: null,
          run: null,
        };
        flakes.push(f);
        scatter(f);
      }
      retarget();
    };

    build();
    const again = () => {
      window.clearTimeout(rebuild);
      rebuild = window.setTimeout(build, 180);
    };
    const grow = new ResizeObserver(again);
    root.querySelectorAll("canvas[data-snow]").forEach((el) => el.parentElement && grow.observe(el.parentElement));
    // Shrift yuklanib, kirish animatsiyasi tugagach harflarni qayta o‘lchaymiz
    document.fonts.ready.then(() => {
      if (alive) build();
      window.setTimeout(() => alive && build(), 1700);
    });

    if (still) {
      return () => {
        alive = false;
        window.clearTimeout(rebuild);
        grow.disconnect();
      };
    }

    // Mayda, ko‘zga ko‘rinmas qor: hamma joy bir tekis to‘lib borsin
    const feed = window.setInterval(() => {
      if (document.hidden || root.querySelector(".zh-trip[open]")) return; // sayohatda qor dam oladi
      measure();
      for (const h of heaps) {
        if (!h.live) continue;
        const times = ((h.top.length * h.bin) / 62) * h.rate;
        for (let k = Math.random(); k < times; k++) drop(h, Math.floor(Math.random() * h.top.length), 0.42);
        drawHeap(h, true);
      }
      landed.splice(0).forEach(launch);
    }, 400);

    const onScroll = () => {
      window.clearTimeout(settle);
      settle = window.setTimeout(retarget, 110);
    };
    // Tugma bosilganda ustidagi qor to‘kiladi
    const press = (e: PointerEvent) => {
      const hit = (e.target as Element).closest?.("a, button:not([aria-haspopup])");
      const h = hit && heaps.find((one) => one.host === hit);
      if (h) shed(h, 0.6);
    };
    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    window.addEventListener("resize", again);
    root.addEventListener("pointerdown", press);

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      window.clearInterval(feed);
      window.clearTimeout(rebuild);
      window.clearTimeout(settle);
      grow.disconnect();
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.removeEventListener("resize", again);
      root.removeEventListener("pointerdown", press);
      flakes.forEach((f) => f.run?.cancel());
      layer.replaceChildren();
      flakes = [];
    };
  }, []);

  return sky;
}

/* Qor yig‘iladigan element ichiga qo‘yiladi */
type CapProps = { text?: boolean; max?: number; rate?: number; fill?: number };

function SnowCap({ text = false, max, rate, fill }: CapProps) {
  return (
    <canvas
      className="zh-cap"
      data-snow={text ? "text" : "box"}
      data-max={max}
      data-rate={rate}
      data-fill={fill}
      aria-hidden="true"
    />
  );
}

function SnowGround() {
  return (
    <div className="zh-ground" aria-hidden="true">
      <canvas className="zh-cap" data-snow="ground" data-max={30} />
    </div>
  );
}

/* Uzoqdagi mayda qor: takrorlanadigan ikki qatlam, faqat transform */
function FarSnow() {
  return (
    <div aria-hidden="true" className="zh-snow">
      <span />
      <span />
    </div>
  );
}

/* ==================== TOG‘LAR ==================== */
const noise = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};

/* Bitta cho‘qqi: yorug‘ yon, soya yon va qor dog‘lari */
const peak = (x: number, y: number, half: number, floor: number, seed: number) => {
  const side = (dir: number, salt: number) =>
    Array.from({ length: 9 }, (_, k) => {
      const t = (k + 1) / 9;
      const wob = (noise(seed * 9 + k * 3.1 + salt) - 0.5) * half * 0.13 * (1 - t * 0.5);
      const bend = t ** 0.86;
      return [x + dir * half * t + wob * dir, y + (floor - y) * bend + wob * 0.55];
    });
  const spine = Array.from({ length: 8 }, (_, k) => {
    const t = (k + 1) / 8;
    return [x + (k % 2 ? 1 : -1) * half * 0.07 * (0.6 + noise(seed + k)) + half * 0.1 * t, y + (floor - y) * t];
  });
  const L = (pts: number[][]) => pts.map(([a, b]) => `L${a.toFixed(1)} ${b.toFixed(1)}`).join("");
  const left = side(-1, 1);
  const right = side(1, 7);
  return {
    body: `M${x} ${y}${L(right)}V${floor}H${x - half}${L([...left].reverse())}Z`,
    shade: `M${x} ${y}${L(right)}V${floor}${L([...spine].reverse())}Z`,
  };
};

const FAR_PEAKS = [
  [130, 190, 300],
  [1330, 150, 330],
  [370, 150, 290],
  [1110, 170, 290],
  [590, 96, 300],
  [890, 44, 340],
].map(([x, y, half], i) => peak(x, y, half, 400, i + 2));

const pine = (x: number, y: number, h: number) => {
  const tiers = [0, 0.18, 0.37, 0.57].map((t, i) => {
    const half = h * (0.1 + i * 0.045);
    const a = y - h * (1 - t);
    const b = y - h * (0.66 - t * 0.98);
    return `M${x} ${a}Q${x + half * 0.3} ${b - h * 0.09} ${x + half} ${b}Q${x} ${b - h * 0.05} ${x - half} ${b}Q${x - half * 0.3} ${b - h * 0.09} ${x} ${a}Z`;
  });
  return `${tiers.join("")}M${x - h * 0.02} ${y - h * 0.12}h${h * 0.04}V${y + 10}h${-h * 0.04}Z`;
};

const forest = (seed: number, count: number, size: number, ground: (x: number) => number) =>
  Array.from({ length: count }, (_, i) => {
    const x = ((i + noise(seed + i) * 0.9) / count) * 1440;
    return pine(x, ground(x) + 5, size * (0.55 + noise(seed * 3 + i) * 0.75));
  }).join("");

const rolling = (y: number, a: number, seed: number) => (x: number) =>
  y + a * Math.sin(x / 190 + seed) + a * 0.45 * Math.sin(x / 83 + seed * 2);

const hill = (ground: (x: number) => number) =>
  `M0 401${Array.from({ length: 73 }, (_, i) => `L${i * 20} ${ground(i * 20).toFixed(1)}`).join("")}V401Z`;

const midGround = rolling(262, 13, 0.6);
const nearGround = rolling(318, 10, 2.4);
const frontGround = rolling(372, 8, 4.1);

const RANGES = [
  { name: "zh-mid", fill: "url(#zh-g-mid)", d: hill(midGround) + forest(3, 46, 46, midGround) },
  { name: "zh-near", fill: "url(#zh-g-near)", d: hill(nearGround) + forest(8, 30, 76, nearGround) },
  { name: "zh-front", fill: "#0a2630", d: hill(frontGround) + forest(14, 13, 128, frontGround) },
];

const STARS = Array.from({ length: 34 }, (_, i) => [noise(i + 1) * 400, noise(i + 60) * 260, 0.5 + noise(i + 9) * 0.9]);

/* Shimol yog‘dusi: to‘lqin bo‘ylab osilgan nurlar pardasi. Bir marta chiziladi, keyin faqat siljiydi */
const curtain = (seed: number) =>
  Array.from({ length: 64 }, (_, i) => {
    const foot = 168 + 30 * Math.sin(i / 7 + seed) + 13 * Math.sin(i / 2.9 + seed * 2);
    const tall = 74 + 82 * noise(seed * 7 + i * 0.37);
    return [i * 16 - 12, foot - tall, 24, tall, 0.35 + noise(seed * 3 + i) * 0.65].map((n) => Number(n.toFixed(2)));
  });
const CURTAINS = [curtain(1.1), curtain(4.3)];

function Aurora() {
  return (
    <>
      {CURTAINS.map((rays, n) => (
        <span key={n} className="zh-aurora">
          <svg viewBox="0 0 1000 220" preserveAspectRatio="none">
            <defs>
              <linearGradient id={`zh-g-ray${n}`} x1="0" y1="0" x2="0" y2="1">
                <stop stopColor={n ? "#7a8cff" : "#6fb4ff"} stopOpacity="0" />
                <stop offset=".55" stopColor={n ? "#63c8f2" : "#4fe0c0"} stopOpacity=".42" />
                <stop offset=".9" stopColor={n ? "#a5f0ff" : "#a8ffdc"} stopOpacity=".9" />
                <stop offset="1" stopColor="#a8ffdc" stopOpacity="0" />
              </linearGradient>
            </defs>
            {rays.map(([x, y, w, h, o]) => (
              <rect key={x} x={x} y={y} width={w} height={h} opacity={o} fill={`url(#zh-g-ray${n})`} />
            ))}
          </svg>
        </span>
      ))}
    </>
  );
}

/* Osmondan uchib o‘tadigan Qorbobo chanasi */
const Deer = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 0)`}>
    <path
      stroke="#8a5638"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      d="M10 52L0 62L-6 58M15 53L10 66L3 67M36 52L47 60L54 55M41 50L54 52L60 45"
    />
    <path
      fill="#a76b45"
      d="M4 45Q4 34 18 35Q30 37 38 32Q42 22 48 16L58 15Q66 18 69 23Q67 27 59 25Q55 28 52 36Q48 52 36 54Q20 57 9 54Q4 51 4 45Z"
    />
    <path fill="#f4fbfb" d="M5 41L-3 36L2 47Z" />
    <path
      stroke="#e5c79f"
      strokeWidth="2.6"
      strokeLinecap="round"
      fill="none"
      d="M50 15Q44 8 46 -1M46 6L39 2M53 14Q54 6 61 2M55 8L52 1"
    />
    <path stroke="#ff6b4a" strokeWidth="3.4" d="M41 27L53 34" />
    <circle cx="58" cy="19" r="1.5" fill="#0a2630" />
    <circle cx="69" cy="22" r="2.7" fill="#ff6b4a" />
  </g>
);

function Sleigh() {
  return (
    <div className="zh-sleigh">
      <svg viewBox="-190 -8 440 100">
        <defs>
          <linearGradient id="zh-g-trail" x1="-190" y1="0" x2="20" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ffe9a8" stopOpacity="0" />
            <stop offset="1" stopColor="#ffe9a8" stopOpacity=".75" />
          </linearGradient>
        </defs>
        <path fill="url(#zh-g-trail)" d="M12 62Q-90 58 -190 84Q-90 72 12 76Z" />
        {Array.from({ length: 15 }, (_, i) => (
          <circle
            key={i}
            cx={4 - i * 12}
            cy={64 + noise(i) * 14 + i * 0.7}
            r={2.6 - i * 0.13}
            fill="#fff3c9"
            opacity={1 - i * 0.055}
          />
        ))}
        <path stroke="#e5c79f" strokeWidth="1.6" fill="none" d="M62 46Q120 62 232 32M62 46Q100 52 156 44" />
        <path fill="#c89a5b" d="M4 32Q0 12 17 9Q34 10 31 34Z" />
        <path stroke="#7a5330" strokeWidth="2.4" d="M11 13Q18 17 25 12" />
        <path fill="#d8402f" d="M33 46Q31 24 44 22Q56 23 56 46Z" />
        <path stroke="#d8402f" strokeWidth="7" strokeLinecap="round" d="M47 30L62 40" />
        <circle cx="64" cy="42" r="4" fill="#1c8f6b" />
        <circle cx="46" cy="15" r="7.500" fill="#f6c7a3" />
        <path fill="#fbfdfd" d="M40 15Q40 30 50 30Q57 27 53 17Q47 21 40 15Z" />
        <path fill="#d8402f" d="M38 11Q42 -3 52 4L54 11Q46 6 38 11ZM40 5Q32 2 27 8L33 11Z" />
        <circle cx="27" cy="9" r="3.400" fill="#fbfdfd" />
        <path stroke="#fbfdfd" strokeWidth="4.400" strokeLinecap="round" d="M38 12Q46 7 54 11" />
        <path fill="#b32c1e" d="M0 32Q12 42 32 42H56Q64 40 66 28Q76 32 73 48Q70 64 56 65H20Q2 62 0 32Z" />
        <path
          stroke="#ffcf5c"
          strokeWidth="2.600"
          strokeLinecap="round"
          fill="none"
          d="M1 33Q12 43 32 43H56Q64 41 66 29"
        />
        <path
          stroke="#ffcf5c"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
          d="M22 66V75M52 66V75M6 75H68Q82 74 80 62"
        />
        <Deer x={108} />
        <Deer x={180} />
      </svg>
    </div>
  );
}

const SHORE = Array.from(
  { length: 73 },
  (_, i) => `${i * 20} ${(21 + 7 * Math.sin(i / 4.4) + 4 * Math.sin(i / 1.7 + 1)).toFixed(1)}`,
).join("L");

/* Muzlagan ko‘l: tog‘lar va oy muzda aks etadi */
function Lake() {
  return (
    <div className="zh-lake" aria-hidden="true">
      <svg className="zh-mirror" viewBox="0 0 1440 300" preserveAspectRatio="xMidYMin slice">
        <g transform="translate(0 330) scale(1 -0.82)">
          {FAR_PEAKS.map((p) => (
            <g key={p.body}>
              <path d={p.body} fill="#a9d6e3" opacity=".2" />
              <path d={p.shade} fill="#0a2630" opacity=".34" />
            </g>
          ))}
        </g>
        <path
          fill="none"
          stroke="#e6f7fa"
          strokeOpacity=".3"
          strokeWidth="1.600"
          d="M330 20L402 62L388 96L470 138M402 62L468 70M1090 26L1022 70L1040 108L962 150M1022 70L956 78M610 190L664 214L742 204M664 214L676 246M128 96L214 128L228 170M1330 92L1246 140L1262 178"
        />
      </svg>
      <span className="zh-moonway">
        {[62, 88, 50, 74, 38, 56, 26].map((w, i) => (
          <i key={i} style={{ width: `${w}%`, animationDelay: `${i * -0.7}s` }} />
        ))}
      </span>
      <svg className="zh-shore" viewBox="0 0 1440 40" preserveAspectRatio="none">
        <path fill="#0a2630" d={`M1440 0H0L${SHORE}Z`} />
        <path
          fill="none"
          stroke="#d9f1f6"
          strokeOpacity=".55"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          d={`M${SHORE}`}
        />
      </svg>
    </div>
  );
}

function Scenery() {
  return (
    <div className="zh-scene" aria-hidden="true">
      <svg className="zh-stars" viewBox="0 0 400 300" preserveAspectRatio="xMidYMin slice">
        {STARS.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.25 + (i % 5) * 0.13} />
        ))}
      </svg>
      <Aurora />
      <div className="zh-layer zh-far">
        <svg viewBox="0 0 1440 400" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="zh-g-lit" x1="0" y1="40" x2="0" y2="400" gradientUnits="userSpaceOnUse">
              <stop stopColor="#fdf3ea" />
              <stop offset=".3" stopColor="#bcd8dc" />
              <stop offset=".75" stopColor="#6fa5ae" />
            </linearGradient>
            <linearGradient id="zh-g-dim" x1="0" y1="40" x2="0" y2="400" gradientUnits="userSpaceOnUse">
              <stop stopColor="#8fb4c1" />
              <stop offset=".4" stopColor="#5a8f9d" />
              <stop offset=".8" stopColor="#5f98a2" />
            </linearGradient>
            <linearGradient id="zh-g-mid" x1="0" y1="200" x2="0" y2="400" gradientUnits="userSpaceOnUse">
              <stop stopColor="#4a8791" />
              <stop offset="1" stopColor="#2a616d" />
            </linearGradient>
            <linearGradient id="zh-g-near" x1="0" y1="240" x2="0" y2="400" gradientUnits="userSpaceOnUse">
              <stop stopColor="#235562" />
              <stop offset="1" stopColor="#123c48" />
            </linearGradient>
          </defs>
          {FAR_PEAKS.map((p) => (
            <g key={p.body}>
              <path d={p.body} fill="url(#zh-g-lit)" />
              <path d={p.shade} fill="url(#zh-g-dim)" />
            </g>
          ))}
        </svg>
      </div>
      <span className="zh-mist" />
      <Sleigh />
      {RANGES.map((r) => (
        <div key={r.name} className={`zh-layer ${r.name}`}>
          <svg viewBox="0 0 1440 400" preserveAspectRatio="xMidYMax slice">
            <path d={r.d} fill={r.fill} />
          </svg>
          {r.name === "zh-front" && NEW_YEAR > 0 && <Fir />}
        </div>
      ))}
    </div>
  );
}

function Bird({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 60" aria-hidden="true">
      <path fill="#5f8c98" d="M44 34L63 47L58 50L38 44Z" />
      <path stroke="#5f8c98" strokeWidth="2.4" strokeLinecap="round" d="M27 48V57M34 48V57" />
      <ellipse cx="31" cy="33" rx="18" ry="17" fill="#ff6b4a" />
      <path fill="#c3dadd" d="M30 20C44 17 52 28 50 40C44 46 34 40 32 32C31 27 28 24 30 20Z" />
      <path fill="#5f8c98" d="M38 36C46 34 50 38 51 43C45 46 39 43 38 36Z" />
      <path fill="#5f8c98" d="M13 24C12 12 20 6 28 7C36 8 39 15 36 21C30 18 20 19 17 27Z" />
      <path fill="#5f8c98" d="M15 17L6 22L15 25Z" />
      <circle cx="21" cy="16" r="1.8" fill="#f4fbfb" />
    </svg>
  );
}

/* ==================== YANGI YIL ==================== */
/* Tabrik va archa faqat 15-dekabrdan 15-yanvargacha chiqadi, yil o‘zi hisoblanadi */
const NEW_YEAR = (() => {
  const d = new Date();
  if (d.getMonth() === 11 && d.getDate() >= 15) return d.getFullYear() + 1;
  if (d.getMonth() === 0 && d.getDate() <= 15) return d.getFullYear();
  return 0;
})();
const GREETING_MS = 6400; // tabrik ekranda turadigan vaqt
let greeted = false; // News’dan qaytganda tabrik takrorlanmaydi

/* Bezatilgan archa: chiroqlar uch guruh bo‘lib navbat bilan yonadi */
const FIR = pine(50, 150, 140);
const BULBS = [
  [50, 42, 0],
  [45, 58, 1],
  [55, 61, 2],
  [47, 76, 2],
  [58, 80, 0],
  [41, 84, 0],
  [52, 95, 1],
  [63, 101, 2],
  [37, 104, 2],
  [47, 116, 0],
  [59, 120, 1],
  [70, 124, 0],
  [31, 125, 1],
];
const BULB_COLORS = ["#ffd76a", "#ff7a5c", "#9fe6f5"];

function Fir() {
  return (
    <div className="zh-fir">
      <svg viewBox="0 0 100 160">
        <defs>
          <linearGradient id="zh-g-fir" x1="0" y1="20" x2="0" y2="140" gradientUnits="userSpaceOnUse">
            <stop stopColor="#2d7a76" />
            <stop offset=".85" stopColor="#164a50" />
            <stop offset="1" stopColor="#0a2630" />
          </linearGradient>
        </defs>
        <path d={FIR} fill="url(#zh-g-fir)" transform="translate(-20 0) scale(1.4 1)" />
      </svg>
      {BULB_COLORS.map((color, n) => (
        <svg key={color} viewBox="0 0 100 160" className="zh-bulbs">
          {BULBS.filter((b) => b[2] === n).map(([x, y]) => (
            <g key={y} fill={color}>
              <circle cx={x} cy={y} r="6" opacity=".22" />
              <circle cx={x} cy={y} r="2.3" />
            </g>
          ))}
        </svg>
      ))}
      <svg viewBox="0 0 100 160" className="zh-star">
        <circle cx="50" cy="11" r="11" fill="#ffd76a" opacity=".25" />
        <path fill="#ffe9a8" d="M50 0L53 8L61 11L53 14L50 22L47 14L39 11L47 8Z" />
      </svg>
    </div>
  );
}

/* Mushaklar: har biri ikki tayyor halqa, brauzer ularni faqat kattalashtiradi */
const BURSTS = [
  { x: 24, y: 30, size: 46, at: 2.15, color: "#ffd76a" },
  { x: 78, y: 22, size: 54, at: 2.4, color: "#ff8a6b" },
  { x: 50, y: 12, size: 62, at: 3, color: "#bff3ff" },
  { x: 14, y: 58, size: 40, at: 3.5, color: "#ff8a6b" },
  { x: 87, y: 54, size: 44, at: 3.8, color: "#ffd76a" },
  { x: 34, y: 16, size: 50, at: 4.5, color: "#a8f0cf" },
  { x: 70, y: 34, size: 56, at: 4.9, color: "#ffe6cf" },
];
const RAYS = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  const far = i % 2 ? 46 : 36;
  const at = (d: number) => `${(50 + Math.cos(a) * d).toFixed(1)} ${(50 + Math.sin(a) * d).toFixed(1)}`;
  return { line: `M${at(far * 0.6)}L${at(far)}`, tip: at(far).split(" ") };
});

function Fireworks() {
  return (
    <div className="zh-sparks">
      {BURSTS.map((b) => (
        <span
          key={b.at}
          style={cssVars({
            "--x": `${b.x}%`,
            "--y": `${b.y}%`,
            "--size": `${b.size}`,
            "--at": `${b.at}s`,
            "--tone": b.color,
          })}
        >
          <i />
          {[0, 1].map((ring) => (
            <svg key={ring} viewBox="0 0 100 100">
              {RAYS.filter((_, n) => n % 2 === ring).map((ray) => (
                <g key={ray.line}>
                  <path d={ray.line} />
                  <circle cx={ray.tip[0]} cy={ray.tip[1]} r="1.3" />
                </g>
              ))}
            </svg>
          ))}
        </span>
      ))}
    </div>
  );
}

/* Eski yilning raqami tushib ketadi, o‘rniga yangisi qo‘nadi */
function YearDigits({ on }: { on: boolean }) {
  const next = String(NEW_YEAR);
  const last = String(NEW_YEAR - 1);
  return (
    <div className="zh-year" data-on={on} aria-hidden="true">
      <Fireworks />
      <div data-state={on ? "on" : "off"}>
        {[...next].map((digit, n) => (
          <span key={n} className="zh-digit" style={cssVars({ "--n": n })}>
            {digit !== last[n] && (
              <span className="zh-ice zh-digit-old">
                {last[n]}
                <SnowCap text fill={0.8} />
              </span>
            )}
            <span className={digit === last[n] ? "zh-ice" : "zh-ice zh-digit-new"}>
              {digit}
              <SnowCap text fill={0.8} />
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

function Wish({ on }: { on: boolean }) {
  return (
    <p className="zh-wish" data-on={on} data-state={on ? "on" : "off"} role="status">
      {["Yangi yilingiz", "bilan!"].map((line, n) => (
        <span key={line} style={cssVars({ "--n": n })}>
          <span className="zh-ice">
            {line}
            <SnowCap text fill={0.35} rate={3} />
          </span>{" "}
        </span>
      ))}
    </p>
  );
}

/* ==================== PROFIL RASMI ==================== */
// Kichik rasmda qaysi nuqta markazda tursin (0–1). Yuz kesilib qolsa, y ni o‘zgartiring.
const FOCUS = { x: 0.5, y: 0.3 };
const OPEN_STATE = {
  transform: "translate(0px, 0px) scale(1)",
  clipPath: "inset(0px 0px 0px 0px round 20px 20px 20px 20px)",
};
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

function Portrait({ hidden }: { hidden: boolean }) {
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
    <div className="zh-moon" data-state={hidden ? "off" : "on"}>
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
        <SnowCap max={16} />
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

/* ==================== MEDIA VAQTI ==================== */
/* Harakatni brauzerning o‘zi (compositor) yuritadi: har kadrda JavaScript ishlamaydi,
   biz faqat media bilan farq paydo bo‘lsa to‘g‘rilaymiz. */
function usePlayhead(
  media: Box<HTMLMediaElement>,
  src: string,
  motion: (timing: KeyframeAnimationOptions) => Animation[],
) {
  const input = useRef<HTMLInputElement>(null);
  const now = useRef<HTMLSpanElement>(null);
  const total = useRef<HTMLSpanElement>(null);
  const dragging = useRef(false);
  const make = useRef(motion);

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
        motions = make.current({ duration: Math.max(dur, 0.001) * 1000, fill: "both" });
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
  const props = {
    ref: input,
    type: "range",
    min: 0,
    step: "any",
    defaultValue: 0,
    onPointerDown: () => {
      dragging.current = true;
    },
    onPointerUp: release,
    onPointerCancel: release,
    onBlur: release,
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      if (media.current) media.current.currentTime = Number(e.target.value);
    },
  };
  return { props, now, total };
}

/* Tashqi oyna o‘ngga, ichidagi rasm chapga yuradi: rasm joyida turadi, faqat ochilib boradi */
const reveal = (outer: HTMLElement, inner: HTMLElement, timing: KeyframeAnimationOptions, from = 0, to = 100) => [
  outer.animate([{ transform: `translateX(${from - 100}%)` }, { transform: `translateX(${to - 100}%)` }], timing),
  inner.animate([{ transform: `translateX(${100 - from}%)` }, { transform: `translateX(${100 - to}%)` }], timing),
];

type SeekProps = {
  media: Box<HTMLMediaElement>;
  src: string;
  label?: string;
  extra?: (timing: KeyframeAnimationOptions) => Animation[]; // vaqt bilan birga yuradigan boshqa harakatlar
};

function Seek({ media, src, label = "Video vaqti", extra }: SeekProps) {
  const outer = useRef<HTMLSpanElement>(null);
  const inner = useRef<HTMLSpanElement>(null);
  const thumb = useRef<HTMLSpanElement>(null);
  const { props, now, total } = usePlayhead(media, src, (timing) => [
    ...reveal(outer.current!, inner.current!, timing),
    thumb.current!.animate([{ transform: "translateX(0%)" }, { transform: "translateX(100%)" }], timing),
    ...(extra?.(timing) ?? []),
  ]);
  return (
    <div className="zh-seek">
      <span ref={now} />
      <div className="zh-seek-bar">
        <span className="zh-seek-track">
          <span ref={outer} className="zh-seek-fill">
            <span ref={inner} />
          </span>
        </span>
        <span ref={thumb} className="zh-seek-thumb" />
        <input {...props} aria-label={label} />
      </div>
      <span ref={total} />
    </div>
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
      { threshold: 0.12 },
    );
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

type MediaRefs = {
  video: Box<HTMLVideoElement>;
  audio: Box<HTMLAudioElement>;
};

/* ==================== VIDEO (3D karusel) ==================== */
/* Boshqaruv: bir bosish — to‘xtatish, ikki marta bosish — 5 soniya, bosib turish — 2 barobar tezlik */
const JUMP = 5;

function VideoPlayer({ video, audio }: MediaRefs) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [section, seen] = useSeen<HTMLElement>();
  const reel = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLVideoElement | null)[]>([]);
  const settle = useRef(0);
  const glow = useRef<HTMLCanvasElement>(null);
  const tap = useRef({ wait: 0, hold: 0, last: 0, held: false });
  const [fast, setFast] = useState(false);
  const [jumped, setJumped] = useState({ key: 0, side: 1 });
  const stopped = useRef(false); // foydalanuvchi o‘zi to‘xtatgan
  const wantMuted = useRef(false); // ovoz tanlovi keyingi videoga ham o‘tadi

  useLayoutEffect(() => {
    video.current = items.current[index];
  }, [index, video]);

  // Ko‘rinmay turgan video ishlamaydi: sahifa silliq suriladi, batareya tejaladi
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

  // Video ranglari orqa fonga taraladi: 12×16 nuqtali rasm, sekundiga ikki marta
  useEffect(() => {
    const ctx = glow.current?.getContext("2d");
    if (!ctx || !visible) return;
    const paint = (alpha: number) => {
      const v = items.current[index];
      if (!v || v.readyState < 2) return;
      ctx.globalAlpha = alpha;
      ctx.drawImage(v, 0, 0, 12, 16);
    };
    paint(1);
    if (!playing || calm()) return;
    const timer = window.setInterval(paint, 500, 0.4);
    return () => window.clearInterval(timer);
  }, [index, playing, visible]);

  useEffect(() => {
    const t = tap.current;
    return () => {
      window.clearTimeout(t.wait);
      window.clearTimeout(t.hold);
    };
  }, []);

  const jump = (side: number) => {
    const v = video.current;
    if (!v || !Number.isFinite(v.duration)) return;
    v.currentTime = Math.min(Math.max(v.currentTime + side * JUMP, 0), v.duration - 0.1);
    setJumped((was) => ({ key: was.key + 1, side }));
  };

  const onTap = (i: number, x: number, at: number, box: DOMRect) => {
    if (i !== index) return goTo(i);
    const t = tap.current;
    if (t.held) return;
    const side = x < box.left + box.width / 2 ? -1 : 1;
    if (t.wait || at - t.last < 600) {
      window.clearTimeout(t.wait);
      t.wait = 0;
      t.last = at;
      jump(side);
      return;
    }
    t.wait = window.setTimeout(() => {
      t.wait = 0;
      togglePlay();
    }, 240);
  };

  const onHold = (i: number) => {
    const t = tap.current;
    t.held = false;
    window.clearTimeout(t.hold);
    if (i !== index) return;
    t.hold = window.setTimeout(() => {
      const v = video.current;
      if (!v || v.paused) return;
      t.held = true;
      v.playbackRate = 2;
      setFast(true);
    }, 380);
  };

  const onRelease = () => {
    window.clearTimeout(tap.current.hold);
    if (!tap.current.held) return;
    if (video.current) video.current.playbackRate = 1;
    setFast(false);
  };

  const toggleMute = () => {
    const v = video.current;
    if (!v) return;
    if (v.muted) audio.current?.pause(); // ikki ovoz ustma-ust tushmasin
    v.muted = !v.muted;
  };

  const fullscreen = () => {
    const v = video.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (v?.requestFullscreen) v.requestFullscreen().catch(() => {});
    else v?.webkitEnterFullscreen?.(); // iPhone
  };

  const select = (n: number) => {
    if (n === index) return;
    stopped.current = false;
    setIndex(n);
    setJumped({ key: 0, side: 1 });
  };

  // Yotiq video yuklanib lenta kengaysa, tanlangan video (goal) qayta o‘rtaga olinadi
  const swiping = useRef(false);
  const goal = useRef<number | null>(null);

  const slideAt = (n: number) => items.current[n]?.closest<HTMLElement>(".zh-slide");

  const goTo = (n: number) => {
    const next = wrap(n, VIDEOS.length);
    goal.current = next;
    const box = reel.current;
    const slide = slideAt(next);
    if (box && slide) {
      box.scrollTo({
        left: slide.offsetLeft + slide.offsetWidth / 2 - box.clientWidth / 2,
        behavior: calm() ? "auto" : "smooth",
      });
    }
    select(next);
  };

  const onSwipe = () => {
    swiping.current = true;
    goal.current = null;
  };

  // Surish tugagach, o‘rtada qolgan video faol bo‘ladi
  const onScroll = () => {
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(() => {
      const box = reel.current;
      if (!box) return;
      const middle = box.scrollLeft + box.clientWidth / 2;
      const gaps = VIDEOS.map((_, n) => {
        const s = slideAt(n);
        return s ? Math.abs(s.offsetLeft + s.offsetWidth / 2 - middle) : Infinity;
      });
      const nearest = gaps.indexOf(Math.min(...gaps));
      swiping.current = false;
      if (goal.current !== null) {
        // Hali yetib bormagan bo‘lsa, yana o‘sha videoga suriladi
        if (gaps[goal.current] > 3) {
          goTo(goal.current);
          return;
        }
        goal.current = null;
      }
      select(nearest);
    }, 90);
  };

  return (
    <section ref={section} aria-label="Video" className="zh-video" data-seen={seen}>
      <div className="zh-stage">
        <canvas ref={glow} width={12} height={16} className="zh-glow" aria-hidden="true" />
        <div ref={reel} className="zh-reel" onScroll={onScroll} onTouchMove={onSwipe} onWheel={onSwipe}>
          {VIDEOS.map((src, i) => (
            <div key={i} className="zh-slide" data-active={i === index} data-playing={i === index && playing}>
              <div className="zh-frame">
                <video
                  ref={(el) => {
                    items.current[i] = el;
                  }}
                  src={`${src}#t=0.001`}
                  playsInline
                  preload={Math.abs(i - index) < 2 ? "metadata" : "none"}
                  onLoadedMetadata={(e) => {
                    // Video qanday o‘lchamda bo‘lsa, ramka ham shunday: kesilmaydi, qora chet qolmaydi
                    const v = e.currentTarget;
                    const slide = v.closest<HTMLElement>(".zh-slide");
                    if (!v.videoWidth || !slide) return;
                    const before = slide.offsetWidth;
                    slide.style.setProperty("--ratio", String(v.videoWidth / v.videoHeight));
                    if (slide.offsetWidth !== before) {
                      if (!swiping.current) goal.current ??= index;
                      onScroll();
                    }
                  }}
                  onClick={(e) => onTap(i, e.clientX, e.timeStamp, e.currentTarget.getBoundingClientRect())}
                  onPointerDown={() => onHold(i)}
                  onPointerUp={onRelease}
                  onPointerCancel={onRelease}
                  onPointerLeave={onRelease}
                  onContextMenu={(e) => e.preventDefault()}
                  onPlay={() => i === index && setPlaying(true)}
                  onPause={() => i === index && setPlaying(false)}
                  onVolumeChange={(e) => {
                    if (i !== index) return;
                    wantMuted.current = e.currentTarget.muted;
                    setMuted(e.currentTarget.muted);
                  }}
                  onEnded={() => i === index && goTo(index + 1)}
                />
                <span className="zh-slide-play" aria-hidden="true">
                  <Play size={34} fill="currentColor" />
                </span>
                {i === index && fast && (
                  <span className="zh-fast" aria-hidden="true">
                    2× <FastForward size={16} fill="currentColor" />
                  </span>
                )}
                {i === index && jumped.key > 0 && (
                  <span key={jumped.key} className="zh-jump" data-side={jumped.side} aria-hidden="true">
                    {jumped.side > 0 ? <FastForward fill="currentColor" /> : <Rewind fill="currentColor" />}
                    {JUMP} soniya
                  </span>
                )}
                <SnowCap max={20} />
              </div>
            </div>
          ))}
        </div>
        {muted && (
          <button type="button" onClick={toggleMute} className="zh-unmute">
            <VolumeX size={16} /> Ovozni yoqish
          </button>
        )}
      </div>

      <div className="zh-remote">
        <SnowCap max={13} />
        <Seek key={index} media={video} src={VIDEOS[index]} />
        <div className="zh-remote-row">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Video ovozini yoqish" : "Video ovozini o‘chirish"}
            className="zh-icon"
          >
            {muted ? <VolumeX size={22} /> : <Volume2 size={22} />}
          </button>
          <button type="button" onClick={() => goTo(index - 1)} aria-label="Oldingi video" className="zh-icon">
            <SkipBack size={22} fill="currentColor" />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            data-on={playing}
            aria-label={playing ? "Videoni to‘xtatish" : "Videoni ijro etish"}
            className="zh-play zh-play-red"
          >
            <Pause size={26} fill="currentColor" />
            <Play size={26} fill="currentColor" />
          </button>
          <button type="button" onClick={() => goTo(index + 1)} aria-label="Keyingi video" className="zh-icon">
            <SkipForward size={22} fill="currentColor" />
          </button>
          <button type="button" onClick={fullscreen} aria-label="Videoni to‘liq ekranda ochish" className="zh-icon">
            <Maximize2 size={20} />
          </button>
        </div>
        <div className="zh-steps">
          {VIDEOS.map((_, n) => (
            <button
              key={n}
              type="button"
              onClick={() => goTo(n)}
              aria-label={`${n + 1}-video`}
              aria-current={n === index || undefined}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ==================== MUSIQA (kanat yo‘li) ==================== */
/* Qo‘shiq boshlanganda kabina pastdagi bekatdan chiqadi va tugaganda cho‘qqiga yetadi */
const cable = (t: number) => [36 + 328 * t, 198 - 124 * t + 52 * t * (1 - t)];
const CABLE = `M${Array.from({ length: 41 }, (_, i) =>
  cable(i / 40)
    .map((n) => n.toFixed(1))
    .join(" "),
).join("L")}`;
const slopeY = (x: number) => 262 - 150 * Math.min(1, Math.max(0, (x - 30) / 330)) ** 1.15 + 5 * Math.sin(x / 17);
const SLOPE = `M0 281V262${Array.from({ length: 41 }, (_, i) => `L${i * 10} ${slopeY(i * 10).toFixed(1)}`).join("")}V281Z`;
/* Qiyalikdagi archalar: musiqa chalinganda har biri o‘z ritmida raqsga tushadi */
const TREES = [54, 76, 104, 126, 152, 178, 200, 226, 250, 286, 312, 334].map((x, i) => {
  const h = 26 + noise(i + 4) * 24;
  return {
    d: pine(0, 0, h),
    box: `${-h * 0.25} ${-h} ${h * 0.5} ${h + 10}`,
    style: cssVars({
      "--beat": `${(0.42 + noise(i + 11) * 0.3).toFixed(2)}s`,
      left: `${(x - h * 0.25) / 4}%`,
      top: `${(slopeY(x) + 5 - h) / 2.8}%`,
      width: `${h / 8}%`,
      height: `${(h + 10) / 2.8}%`,
    } as Record<`--${string}`, string>),
  };
});
const PYLONS = [0.34, 0.68]
  .map((t) => {
    const [x, y] = cable(t);
    return `M${x} ${y - 4}V${slopeY(x) + 6}M${x - 9} ${y - 1}H${x + 9}`;
  })
  .join("");
const BACK_PEAKS = [
  [70, 120, 130],
  [330, 96, 150],
  [190, 66, 150],
].map(([x, y, half], i) => peak(x, y, half, 280, i + 21));

type CableProps = { media: Box<HTMLMediaElement>; ridge: Box<HTMLElement>; src: string; playing: boolean };

function CableCar({ media, ridge, src, playing }: CableProps) {
  const outer = useRef<HTMLSpanElement>(null);
  const inner = useRef<HTMLSpanElement>(null);
  const cabin = useRef<HTMLSpanElement>(null);
  const { props, now, total } = usePlayhead(media, src, (timing) => [
    ...reveal(outer.current!, inner.current!, timing, 9, 91),
    // Kabina ko‘tarilgani sari uzoqdagi tog‘lar ortda qoladi
    ridge.current!.animate([{ transform: "translate(0, 0)" }, { transform: "translate(-9%, 7%)" }], timing),
    cabin.current!.animate(
      Array.from({ length: 33 }, (_, i) => {
        const [x, y] = cable(i / 32);
        return { transform: `translate(${x / 4}%, ${y / 2.8}%)` };
      }),
      timing,
    ),
  ]);
  return (
    <>
      <span ref={outer} className="zh-wire">
        <span ref={inner}>
          <svg viewBox="0 0 400 280">
            <path d={CABLE} />
          </svg>
        </span>
      </span>
      <span ref={cabin} className="zh-cabin">
        <svg viewBox="0 0 48 60" data-playing={playing}>
          <path d="M24 0V17M17 3H31" stroke="#e6f1f3" strokeWidth="2.6" strokeLinecap="round" />
          <rect x="3" y="16" width="42" height="38" rx="11" fill="#ff6b4a" />
          <path d="M3 41H45V43C45 49 40 54 34 54H14C8 54 3 49 3 43Z" fill="#d94a30" />
          <rect className="zh-cabin-light" x="8" y="22" width="14" height="15" rx="4" />
          <rect className="zh-cabin-light" x="26" y="22" width="14" height="15" rx="4" />
          <path d="M4 20C7 12 16 14 24 12.500S41 12 44 20C36 23 30 19 24 20.500S10 24 4 20Z" fill="#f6fcfd" />
        </svg>
      </span>
      <input {...props} aria-label="Qo‘shiq vaqti" />
      <span ref={now} className="zh-clock" />
      <span ref={total} className="zh-clock zh-clock-end" />
    </>
  );
}

function MusicPlayer({ video, audio }: MediaRefs) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [section, seen] = useSeen<HTMLElement>();
  const [started, setStarted] = useState(false);
  const [away, setAway] = useState(false);
  const ridge = useRef<HTMLSpanElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [ride, setRide] = useState<Ride | null>(null);
  const [trip, setTrip] = useState<{ view: "ask" | "ride"; track: number; from: { x: number; y: number } } | null>(
    null,
  );
  const resume = useRef(false); // sayohatdan qaytganda video davom etadi
  const track = TRACKS[i];

  // Pleyer ekrandan chiqib ketsa, musiqa tepadagi kichik pleyerda qoladi
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting), { threshold: 0.2 });
    if (section.current) io.observe(section.current);
    return () => io.disconnect();
  }, [section]);

  const play = (n = i) => {
    const a = audio.current;
    if (!a) return;
    const next = wrap(n, TRACKS.length);
    if (next !== i) {
      a.src = TRACKS[next].src;
      setI(next);
    }
    a.play().catch(() => {});
  };

  const toggle = () => (playing ? audio.current?.pause() : play());

  const middle = () => ({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  // Musiqa bosilganda avval "Nimada ketamiz?" deb so‘raladi
  const ask = (n = i) => setTrip({ view: "ask", track: n, from: middle() });

  const depart = (next: Ride, x: number, y: number, n?: number) => {
    setRide(next);
    setTrip({ view: "ride", track: n ?? i, from: x || y ? { x, y } : middle() });
    if (n !== undefined) play(n);
    const v = video.current;
    if (v && !v.paused) {
      resume.current = true;
      v.pause();
    }
  };

  const leave = () => {
    const box = dialog.current;
    if (!box?.open) return;
    const out = box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: calm() ? 1 : 300, easing: "ease-in" });
    out.onfinish = () => {
      box.close();
      setTrip(null);
      if (resume.current) video.current?.play().catch(() => {});
      resume.current = false;
    };
  };

  const isOpen = trip !== null;
  useEffect(() => {
    if (isOpen && !dialog.current?.open) dialog.current?.showModal();
  }, [isOpen]);

  // Sayohat ochiqligida orqadagi sahifa to‘xtab turadi
  const view = trip?.view ?? "";
  useLayoutEffect(() => {
    const page = section.current?.closest<HTMLElement>(".zh");
    if (!page) return;
    page.dataset.away = view;
    document.documentElement.style.overflow = view ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [view, section]);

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
          setStarted(true);
          if (video.current) video.current.muted = true; // video ovozsiz davom etadi
        }}
        onPause={() => setPlaying(false)}
        onEnded={() => play(i + 1)}
      />

      <div className="zh-mini" data-on={started && away}>
        <button
          type="button"
          className="zh-mini-info"
          aria-label="Musiqa pleyeriga o‘tish"
          onClick={() => section.current?.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "center" })}
        >
          <span className="zh-mini-art" style={{ background: track.sky }}>
            <span className="zh-bars" style={cssVars({ "--tone": "#fff" })} aria-current="true">
              <i />
              <i />
              <i />
            </span>
          </span>
          <span className="zh-mini-text">
            <b>{track.title}</b>
            <span>{track.artist}</span>
          </span>
        </button>
        <button
          type="button"
          onClick={toggle}
          data-on={playing}
          aria-label={playing ? "Musiqani to‘xtatish" : "Musiqani ijro etish"}
          className="zh-play"
        >
          <Pause size={20} fill="currentColor" />
          <Play size={20} fill="currentColor" />
        </button>
        <button type="button" onClick={() => play(i + 1)} aria-label="Keyingi qo‘shiq" className="zh-icon">
          <SkipForward size={20} fill="currentColor" />
        </button>
        <button
          type="button"
          onClick={() => {
            audio.current?.pause();
            setStarted(false);
          }}
          aria-label="Kichik pleyerni yopish"
          className="zh-icon"
        >
          <X size={20} />
        </button>
      </div>

      <div className="zh-card">
        <SnowCap max={22} />
        <Bird className="zh-bird" />
        <div className="zh-view">
          {TRACKS.map((t, n) => (
            <span key={t.title} className="zh-dusk" data-on={n === i} style={{ background: t.sky }} />
          ))}
          <span className="zh-sun" />
          <span ref={ridge} className="zh-ridge">
            <svg viewBox="0 0 400 280" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
              {BACK_PEAKS.map((p) => (
                <g key={p.body}>
                  <path d={p.body} fill="url(#zh-g-peak)" />
                  <path d={p.shade} fill="#2d6474" opacity=".55" />
                </g>
              ))}
            </svg>
          </span>
          <svg viewBox="0 0 400 280" aria-hidden="true">
            <defs>
              <linearGradient id="zh-g-peak" x1="0" y1="60" x2="0" y2="280" gradientUnits="userSpaceOnUse">
                <stop stopColor="#f1f5f5" stopOpacity=".95" />
                <stop offset=".6" stopColor="#8fb9c3" stopOpacity=".7" />
                <stop offset="1" stopColor="#5e95a2" stopOpacity=".5" />
              </linearGradient>
              <linearGradient id="zh-g-slope" x1="0" y1="110" x2="0" y2="280" gradientUnits="userSpaceOnUse">
                <stop stopColor="#eef7f9" />
                <stop offset=".35" stopColor="#a9ccd5" />
                <stop offset="1" stopColor="#2f6a78" />
              </linearGradient>
            </defs>
            <path d={SLOPE} fill="url(#zh-g-slope)" />
            <path d={PYLONS} stroke="#0d2f3a" strokeWidth="3.500" strokeLinecap="round" />
            <path d={CABLE} fill="none" stroke="#0d2f3a" strokeOpacity=".65" strokeWidth="1.800" />
            {/* pastki bekat */}
            <path fill="#0d2f3a" d="M8 236H46V272H8Z" />
            <path fill="#f6fcfd" d="M2 239L27 217L52 239Q49 243 45 241L27 226L9 241Q5 243 2 239Z" />
            <rect className="zh-lamp" x="15" y="246" width="10" height="11" rx="2" />
            <rect className="zh-lamp" x="30" y="246" width="10" height="11" rx="2" />
            {/* cho‘qqidagi bekat */}
            <path fill="#0d2f3a" d="M354 78H392V130H354Z" />
            <path fill="#f6fcfd" d="M347 82L373 58L399 82Q396 86 392 84L373 68L354 84Q350 86 347 82Z" />
            <rect className="zh-lamp" x="368" y="92" width="11" height="13" rx="2" />
          </svg>
          {TREES.map((t) => (
            <span key={t.d} className="zh-tree" style={t.style}>
              <svg viewBox={t.box} preserveAspectRatio="none">
                <path d={t.d} fill="#0d2f3a" />
              </svg>
            </span>
          ))}
          {trip?.view !== "ride" && <CableCar media={audio} ridge={ridge} src={track.src} playing={playing} />}
        </div>

        <div className="zh-deck">
          <div className="zh-now" key={i}>
            <h2>{track.title}</h2>
            <p>{track.artist}</p>
          </div>
          <button type="button" onClick={() => play(i - 1)} aria-label="Oldingi qo‘shiq" className="zh-icon">
            <SkipBack size={24} fill="currentColor" />
          </button>
          <button
            type="button"
            onClick={() => (playing ? toggle() : ask())}
            data-on={playing}
            aria-label={playing ? "Musiqani to‘xtatish" : "Musiqani ijro etish"}
            className="zh-play"
          >
            <Pause size={28} fill="currentColor" />
            <Play size={28} fill="currentColor" />
          </button>
          <button type="button" onClick={() => play(i + 1)} aria-label="Keyingi qo‘shiq" className="zh-icon">
            <SkipForward size={24} fill="currentColor" />
          </button>
        </div>

        <ul className="zh-queue" aria-label="Qo‘shiqlar">
          {TRACKS.map((t, n) => (
            <li key={t.title}>
              <button
                type="button"
                onClick={() => (!playing ? ask(n) : n === i ? toggle() : play(n))}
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
        {ride && playing && (
          <button type="button" className="zh-return" onClick={(e) => depart(ride, e.clientX, e.clientY)}>
            {ride === "ship" ? <ShipIcon size={21} /> : <CarFront size={21} />}
            {ride === "ship" ? "Kemaga qaytish" : "Mashinaga qaytish"}
          </button>
        )}
      </div>

      <dialog
        ref={dialog}
        className="zh-trip"
        data-view={trip?.view}
        aria-label={trip?.view === "ask" ? "Nimada ketamiz?" : "Musiqali sayohat"}
        onCancel={(e) => {
          e.preventDefault();
          leave();
        }}
      >
        {trip?.view === "ask" && (
          <Choice
            onPick={(next, x, y) => depart(next, x, y, trip.track)}
            onPlain={() => {
              setRide(null);
              play(trip.track);
              leave();
            }}
            onClose={leave}
          />
        )}
        {trip?.view === "ride" && ride && (
          <Journey
            key={ride}
            ride={ride}
            from={trip.from}
            media={audio}
            track={track}
            playing={playing}
            onToggle={toggle}
            onStep={(step) => play(i + step)}
            onSwitch={(x, y) => depart(ride === "ship" ? "car" : "ship", x, y)}
            onClose={leave}
          />
        )}
      </dialog>
    </section>
  );
}

/* ==================== SAYOHAT: KEMA YOKI MASHINA ==================== */
type Ride = "ship" | "car";
type Strip = { image: string; ratio: number };

/* Takrorlanadigan manzara lentasi: bitta rasm, brauzer uni faqat yonga suradi */
const strip = (w: number, h: number, body: string): Strip => ({
  ratio: w / h,
  image: `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${body}</svg>`,
  )}")`,
});
const fade = (id: string, from: string, to: string) =>
  `<linearGradient id='${id}' x1='0' y1='0' x2='0' y2='1'><stop stop-color='${from}'/><stop offset='1' stop-color='${to}'/></linearGradient>`;

/* Chetlari bir-biriga aniq ulanadigan to‘lqinli chiziq */
const loopLine = (w: number, h: number, y: number, bumps: [number, number, number][]) => {
  const at = (x: number) => y + bumps.reduce((sum, [n, a, s]) => sum + a * Math.sin((x / w) * Math.PI * 2 * n + s), 0);
  const line = Array.from(
    { length: 121 },
    (_, i) => `L${((i * w) / 120).toFixed(1)} ${at((i * w) / 120).toFixed(1)}`,
  ).join("");
  return { at, line: `M${line.slice(1)}`, area: `M0 ${h}${line}V${h}Z` };
};

const TRIP_PEAKS = [
  [150, 90, 330],
  [560, 30, 380],
  [900, 110, 300],
  [1240, 54, 360],
  [1500, 120, 280],
].flatMap(([x, y, half], i) =>
  [-1600, 0, 1600].map((shift) => ({ x: x + shift, ...peak(x + shift, y, half, 300, i + 41) })),
);
const FAR_STRIP = strip(
  1600,
  300,
  `<defs>${fade("a", "#e6f1f3", "#5f93a5")}${fade("b", "#7ea9b9", "#4f8597")}</defs>` +
    TRIP_PEAKS.map((p) => `<path fill='url(#a)' d='${p.body}'/><path fill='url(#b)' d='${p.shade}'/>`).join(""),
);

/* Dengizdagi orollar, uylar va mayoq */
const isle = (x: number, half: number, tall: number) =>
  `M${x - half} 260Q${x - half * 0.55} ${260 - tall * 0.5} ${x - half * 0.2} ${260 - tall}T${x + half * 0.5} ${260 - tall * 0.55}T${x + half} 260Z`;
const house = (x: number, y: number, s: number) =>
  `<path fill='#0d2f3a' d='M${x} ${y}h${s}v${s * 0.8}h${-s}z'/><path fill='#f6fcfd' d='M${x - 5} ${y + 2}L${x + s / 2} ${y - s * 0.55}L${x + s + 5} ${y + 2}z'/><path fill='#ffd98a' d='M${x + s * 0.2} ${y + s * 0.25}h${s * 0.22}v${s * 0.26}h${-s * 0.22}zM${x + s * 0.6} ${y + s * 0.25}h${s * 0.22}v${s * 0.26}h${-s * 0.22}z'/>`;
const ISLES = strip(
  2200,
  260,
  `<defs>${fade("a", "#dcecf0", "#2c6676")}</defs>` +
    `<path fill='url(#a)' d='${isle(420, 300, 120)}${isle(1240, 210, 74)}${isle(1820, 260, 104)}'/>` +
    `<path fill='#123f4b' d='${[250, 290, 330, 470, 520, 560, 600, 1130, 1165, 1330, 1690, 1730, 1910, 1950, 1990]
      .map((x, i) => pine(x, 252 - (i % 4) * 7, 54 + noise(i + 5) * 42))
      .join("")}'/>` +
    house(372, 176, 26) +
    house(414, 186, 22) +
    `<path fill='#f6fcfd' d='M1232 194L1238 92H1262L1268 194Z'/><path fill='#ff6b4a' d='M1234.500 152L1236 126H1264L1265.500 152Z'/><path fill='#0d2f3a' d='M1234 78h32v14h-32z'/><path fill='#ffe08a' d='M1241 80h18v10h-18z'/><path fill='#ff6b4a' d='M1232 78L1250 62L1268 78z'/><circle cx='1250' cy='85' r='34' fill='#ffe08a' opacity='.25'/>` +
    house(1800, 170, 24),
);

const wave = (top: string, low: string, foam: number, seed: number) => {
  const crest = loopLine(900, 120, 18, [
    [3, 8, seed],
    [7, 3.5, seed * 2],
    [2, 4, seed * 3],
  ]);
  return strip(
    900,
    120,
    `<defs>${fade("a", top, low)}</defs><path fill='url(#a)' d='${crest.area}'/><path fill='none' stroke='#eafaff' stroke-opacity='${foam}' stroke-width='3' d='${crest.line}'/>` +
      Array.from({ length: 9 }, (_, i) => {
        const x = noise(i + seed * 7) * 820;
        const y = 48 + noise(i + seed * 11) * 50;
        return `<path stroke='#dff5fa' stroke-opacity='${foam * 0.45}' stroke-width='2.500' stroke-linecap='round' d='M${x} ${y}h${22 + noise(i + seed) * 46}'/>`;
      }).join(""),
  );
};
const WAVES = [
  wave("#4b92a4", "#2f7488", 0.3, 1),
  wave("#357d91", "#1f5d72", 0.42, 2.2),
  wave("#286b80", "#164d61", 0.6, 3.1),
  wave("#1b586c", "#0f3d4f", 0.7, 4.6),
  wave("#134759", "#08222d", 0.8, 5.4),
];

/* Yo‘l bo‘yi: o‘rmon, keyin tungi shahar, yana o‘rmon */
const CITY_W = 2800;
const cityHill = loopLine(CITY_W, 300, 262, [
  [2, 12, 0.4],
  [5, 6, 1.7],
]);
const TOWERS = Array.from({ length: 24 }, (_, i) => {
  const w = 34 + noise(i + 70) * 34;
  const h = 70 + noise(i + 90) * 120 * Math.sin(((i + 2) / 27) * Math.PI) + 24;
  const x = 960 + i * 41;
  const y = cityHill.at(x) + 12 - h;
  const cols = Math.floor((w - 10) / 11);
  const rows = Math.floor((h - 26) / 15);
  const lights = Array.from({ length: cols * rows }, (_, k) =>
    noise(k + i * 13) > 0.42 ? `M${x + 8 + (k % cols) * 11} ${y + 11 + Math.floor(k / cols) * 15}h5v7h-5z` : "",
  ).join("");
  return `<path fill='${i % 2 ? "#17475a" : "#113a4b"}' d='M${x} ${y}h${w}v${h}h${-w}z'/><path fill='#eef8fa' d='M${x - 2} ${y - 4}h${w + 4}v5h${-w - 4}z'/><path fill='${i % 3 ? "#ffd98a" : "#ffb98a"}' d='${lights}'/>`;
}).join("");
const CITY = strip(
  CITY_W,
  300,
  `<defs>${fade("a", "#cfe5ea", "#3a7485")}</defs>` +
    `<path fill='#1c5463' d='${Array.from({ length: 58 }, (_, i) => i * 48 + noise(i + 3) * 30)
      .filter((x) => x < 900 || x > 2020)
      .map((x, i) => pine(x, cityHill.at(x) + 8, 60 + noise(i + 50) * 62))
      .join("")}'/>` +
    `<path fill='none' stroke='#113a4b' stroke-width='9' d='M1500 262L1512 40'/><path stroke='#113a4b' stroke-width='3' d='M1512 42V4'/><circle cx='1512' cy='70' r='15' fill='#17475a'/><circle cx='1512' cy='5' r='5' fill='#ff6b4a'/>` +
    TOWERS +
    `<path fill='url(#a)' d='${cityHill.area}'/>` +
    house(620, cityHill.at(620) - 10, 30) +
    house(2280, cityHill.at(2280) - 12, 32),
);

const lamp = (x: number) =>
  `<circle cx='${x + 52}' cy='60' r='54' fill='#ffe08a' opacity='.14'/><circle cx='${x + 52}' cy='60' r='24' fill='#ffe08a' opacity='.25'/><path fill='none' stroke='#0d2f3a' stroke-width='6' stroke-linecap='round' d='M${x} 250V78Q${x} 50 ${x + 44} 52'/><path fill='#fff3c9' d='M${x + 38} 53h28l-5 9h-18z'/>`;
const ROADSIDE = strip(
  2400,
  250,
  [120, 720, 1320, 1920].map(lamp).join("") +
    `<path stroke='#0d2f3a' stroke-width='7' d='M980 250V120M1150 250V120'/><rect x='930' y='54' width='270' height='92' rx='12' fill='#1f7a62' stroke='#f4fbfb' stroke-width='5'/><path fill='#f6fcfd' d='M926 58Q1000 34 1080 46T1204 58z'/><g fill='#f4fbfb' font-family='Arial,sans-serif' font-weight='700' font-size='30'><text x='952' y='94'>Andijon</text><text x='952' y='130'>Paxtaobod</text></g><path fill='none' stroke='#f4fbfb' stroke-width='6' stroke-linecap='round' stroke-linejoin='round' d='M1168 126V84M1155 97L1168 82L1181 97'/>` +
    `<path fill='#0f4350' d='${[380, 460, 560, 1480, 1580, 1680, 2140, 2230].map((x, i) => pine(x, 246, 130 + noise(i + 17) * 80)).join("")}'/>` +
    `<path stroke='#cfe3e8' stroke-width='9' d='M0 214H2400'/><path stroke='#7fa7b3' stroke-width='3' d='M0 220H2400'/><path stroke='#7fa7b3' stroke-width='7' d='${Array.from({ length: 24 }, (_, i) => `M${50 + i * 100} 214V250`).join("")}'/>`,
);
const LANE = strip(300, 20, `<path fill='#f1f6f7' d='M40 4H190V16H40z'/>`);
const bank = loopLine(1200, 200, 70, [
  [2, 15, 1],
  [5, 8, 2.4],
]);
const BANK = strip(
  1200,
  200,
  `<defs>${fade("a", "#f6fcfd", "#9cc6d1")}</defs><path fill='#0a2b36' d='${[160, 214, 820].map((x, i) => pine(x, 100, 50 + i * 6)).join("")}'/><path fill='url(#a)' d='${bank.area}'/>`,
);

/* go: lenta bir marta to‘liq o‘tadigan vaqt (soniya) */
function Move({ s, name, go }: { s: Strip; name: string; go: number }) {
  return (
    <span className={`zj-strip ${name}`} style={cssVars({ "--ratio": s.ratio, "--go": `${go}s` })}>
      <span style={{ backgroundImage: s.image }} />
    </span>
  );
}

/* Quloqchin taqqan yo‘lovchi */
const Listener = () => (
  <g>
    <path fill="#1f6f7d" d="M-15 46Q-17 21 0 20T15 46Z" />
    <path fill="#e9b793" d="M-5 12H6V24H-5Z" />
    <circle cx="1" cy="4" r="12.500" fill="#f0c09c" />
    <path fill="#2b1d1a" d="M-13 5Q-15 -13 3 -12Q15 -10 13 -1Q4 -4 -2 -3Q-3 5 -7 9Q-12 10 -13 5Z" />
    <path fill="none" stroke="#f4fbfb" strokeWidth="3.500" strokeLinecap="round" d="M-4 2Q-8 -14 1 -14" />
    <rect x="-8" y="0" width="9" height="12" rx="4" fill="#f4fbfb" stroke="#1f6f7d" strokeWidth="2" />
    <path
      fill="none"
      stroke="#2b1d1a"
      strokeWidth="1.600"
      strokeLinecap="round"
      d="M7 4Q9 6 11 4M7 11Q10 12.500 12 10"
    />
  </g>
);

const SHIP_BULBS = [
  [262, 53],
  [236, 71],
  [209, 85],
  [300, 62],
  [322, 92],
  [343, 126],
  [362, 162],
];

function Ship() {
  return (
    <svg viewBox="0 0 400 290" aria-hidden="true">
      <defs>
        <linearGradient id="zj-hull" x1="0" y1="190" x2="0" y2="280" gradientUnits="userSpaceOnUse">
          <stop stopColor="#ff8a68" />
          <stop offset="1" stopColor="#b83b26" />
        </linearGradient>
        <linearGradient id="zj-cabin" x1="0" y1="90" x2="0" y2="200" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#c6dce2" />
        </linearGradient>
      </defs>
      <path stroke="#0d2f3a" strokeWidth="5" strokeLinecap="round" d="M282 198V40M30 198V150" />
      <path fill="#ff6b4a" d="M30 152L4 160L30 172Z" />
      <path fill="none" stroke="#0d2f3a" strokeWidth="1.600" d="M282 44Q240 78 176 90M282 44Q330 84 378 190" />
      {SHIP_BULBS.map(([x, y]) => (
        <g key={x} fill="#ffe08a">
          <circle cx={x} cy={y + 4} r="8" opacity=".3" />
          <circle cx={x} cy={y + 4} r="3.300" />
        </g>
      ))}
      <path fill="#ff6b4a" d="M118 60H152L156 104H114Z" />
      <path fill="#0d2f3a" d="M117 60H153V70H116Z" />
      <path fill="url(#zj-cabin)" d="M98 104H188Q196 104 197 112L200 146H94V108Q94 104 98 104Z" />
      <path fill="url(#zj-cabin)" d="M66 144H232Q240 144 241 152L244 200H60V150Q60 144 66 144Z" />
      <path fill="#f6fcfd" d="M88 104Q92 96 120 98T206 104Q206 110 198 109T92 110Q86 109 88 104Z" />
      <path fill="#ffe08a" d="M108 116H132V134H108ZM140 116H164V134H140ZM172 116H189L191 134H172Z" />
      {[90, 124, 158, 192, 222].map((x) => (
        <g key={x}>
          <circle cx={x} cy="172" r="11" fill="#0d2f3a" />
          <circle cx={x} cy="172" r="7.500" fill="#ffd98a" />
        </g>
      ))}
      <g transform="translate(318 152)">
        <Listener />
        <path fill="none" stroke="#143d4a" strokeWidth="11" strokeLinecap="round" d="M-3 44H20L24 58" />
      </g>
      <path
        stroke="#f4fbfb"
        strokeWidth="3"
        fill="none"
        d="M246 176H280M292 176H300M346 176H384M264 176V198M364 176V198"
      />
      <path fill="url(#zj-hull)" d="M14 194H392Q374 254 340 282H70Q30 262 14 194Z" />
      <path fill="#f6fcfd" d="M14 194H392L388 207H17Z" />
      <path fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="3" d="M26 224H376" />
    </svg>
  );
}

function Car() {
  return (
    <>
      <svg viewBox="0 0 400 200" aria-hidden="true" className="zj-body">
        <defs>
          <linearGradient id="zj-paint" x1="0" y1="50" x2="0" y2="165" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ff9674" />
            <stop offset=".55" stopColor="#ff6b4a" />
            <stop offset="1" stopColor="#b83b26" />
          </linearGradient>
          <linearGradient id="zj-glass" x1="0" y1="50" x2="0" y2="100" gradientUnits="userSpaceOnUse">
            <stop stopColor="#d7eef4" />
            <stop offset="1" stopColor="#7fb4c4" />
          </linearGradient>
        </defs>
        <path stroke="#0d2f3a" strokeWidth="4" d="M118 38H248M134 38V48M232 38V48" />
        <rect x="126" y="10" width="52" height="27" rx="6" fill="#8c5f48" />
        <path stroke="#ffd0a6" strokeWidth="4" d="M140 10V37M164 10V37" />
        <rect x="182" y="17" width="40" height="20" rx="5" fill="#1f6f7d" />
        <path stroke="#ffd76a" strokeWidth="4.500" strokeLinecap="round" d="M104 33H262Q268 33 270 28" />
        <path fill="#f6fcfd" d="M126 11Q140 2 154 7T180 12Q176 15 152 13T126 11Z" />
        <path
          fill="url(#zj-paint)"
          d="M22 146Q16 112 34 101L82 92L112 55Q118 47 130 47H232Q244 47 252 55L292 92L356 102Q382 108 384 146Q384 158 372 158H34Q24 158 22 146Z"
        />
        <path fill="url(#zj-glass)" d="M98 93L122 62Q126 57 134 57H174V93Z" />
        <path fill="url(#zj-glass)" d="M184 57H230Q237 57 242 62L272 93H184Z" />
        <clipPath id="zj-window">
          <path d="M184 57H230Q237 57 242 62L272 93H184Z" />
        </clipPath>
        <g clipPath="url(#zj-window)">
          <g transform="translate(216 73)">
            <Listener />
          </g>
          <path stroke="#0d2f3a" strokeWidth="5" strokeLinecap="round" d="M250 96L242 80" />
        </g>
        <path fill="#fff" opacity=".4" d="M112 88L132 61H142L122 88ZM196 88L204 61H209L201 88Z" />
        <path
          fill="none"
          stroke="#a5341f"
          strokeWidth="2.500"
          d="M179 52V150M100 100Q96 140 104 150H270Q280 128 276 98"
        />
        <path stroke="#ffd9c9" strokeWidth="5" strokeLinecap="round" d="M150 110H166M246 110H262" />
        <path fill="#fff" opacity=".28" d="M34 108Q190 92 372 112V117Q190 99 32 116Z" />
        <path fill="#fff6cf" d="M364 112Q382 114 382 130H366Q358 122 364 112Z" />
        <path fill="#d11f1f" d="M24 114H34V132H21Q20 122 24 114Z" />
        <path fill="#0d2f3a" d="M16 144H392V157Q392 162 386 162H22Q16 162 16 156Z" />
        <path fill="#061c25" d="M58 160A41 41 0 0 1 140 160ZM264 160A41 41 0 0 1 346 160Z" />
      </svg>
      {[0, 1].map((n) => (
        <span key={n} className="zj-wheel">
          <svg viewBox="0 0 70 70">
            <circle cx="35" cy="35" r="34" fill="#0a1a20" />
            <circle cx="35" cy="35" r="21" fill="#dfecef" />
            <path stroke="#466b77" strokeWidth="5" d="M35 15V55M15 35H55M21 21L49 49M49 21L21 49" />
            <circle cx="35" cy="35" r="6" fill="#ff6b4a" />
          </svg>
        </span>
      ))}
    </>
  );
}

const Gull = () => (
  <span className="zj-gull">
    <svg viewBox="0 0 60 30" aria-hidden="true">
      <path fill="#f6fcfd" d="M30 18Q18 2 2 8Q16 10 26 22Q30 26 34 22Q44 10 58 8Q42 2 30 18Z" />
    </svg>
  </span>
);

/* Osmon qo‘shiq bilan birga yuradi: kechki shafaq, yulduzli tun, tong */
function skyMotions(stage: HTMLElement, timing: KeyframeAnimationOptions) {
  const run = (name: string, frames: Keyframe[]) =>
    [...stage.querySelectorAll<HTMLElement>(name)].map((el) => el.animate(frames, timing));
  const glow = (points: [number, number][]) => points.map(([offset, opacity]) => ({ offset, opacity }));
  const lift = (points: [number, number][]) =>
    points.map(([offset, y]) => ({ offset, transform: `translateY(${y}svh)` }));
  return [
    ...run(".zj-dusk", glow([[0, 1], [0.1, 1], [0.4, 0], [1, 0]])), // prettier-ignore
    ...run(".zj-dawn", glow([[0, 0], [0.72, 0], [1, 1]])), // prettier-ignore
    ...run(".zj-tint", glow([[0, 0], [0.12, 0.1], [0.44, 1], [0.7, 1], [1, 0]])), // prettier-ignore
    ...run(".zj-sun", lift([[0, 0], [0.36, 42], [0.74, 42], [1, 0]])), // prettier-ignore
    ...run(".zj-moon", lift([[0, 60], [0.2, 60], [0.5, 0], [0.66, 0], [0.92, 60], [1, 60]])), // prettier-ignore
    ...run(".zj-sunpath", glow([[0, 1], [0.3, 0], [0.8, 0], [1, 1]])), // prettier-ignore
    ...run(".zj-moonpath", glow([[0, 0], [0.32, 0], [0.5, 1], [0.7, 1], [0.86, 0], [1, 0]])), // prettier-ignore
  ];
}

/* Dengiz shovqini yoki yo‘l guvillashi: fayl kerak emas, brauzer o‘zi hosil qiladi */
function ambience(ride: Ride) {
  const ctx = new AudioContext();
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0, ctx.currentTime);
  master.gain.linearRampToValueAtTime(1, ctx.currentTime + 2);
  master.connect(ctx.destination);

  const layer = (cut: number, volume: number, swing: number, rate: number) => {
    const noiseNode = ctx.createBufferSource();
    noiseNode.buffer = buffer;
    noiseNode.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = cut;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    const lfo = ctx.createOscillator();
    const depth = ctx.createGain();
    lfo.frequency.value = rate;
    depth.gain.value = swing;
    lfo.connect(depth).connect(gain.gain);
    noiseNode.connect(filter).connect(gain).connect(master);
    noiseNode.start(0, Math.random() * 3);
    lfo.start();
  };
  if (ride === "ship") {
    layer(520, 0.05, 0.035, 0.12);
    layer(1500, 0.012, 0.011, 0.19);
  } else {
    layer(150, 0.16, 0.03, 0.3);
    layer(700, 0.012, 0.008, 0.45);
  }
  ctx.resume().catch(() => {});
  return () => {
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
    window.setTimeout(() => ctx.close().catch(() => {}), 700);
  };
}

type JourneyProps = {
  ride: Ride;
  from: { x: number; y: number };
  media: Box<HTMLMediaElement>;
  track: (typeof TRACKS)[number];
  playing: boolean;
  onToggle: () => void;
  onStep: (step: number) => void;
  onSwitch: (x: number, y: number) => void;
  onClose: () => void;
};

function Journey({ ride, from, media, track, playing, onToggle, onStep, onSwitch, onClose }: JourneyProps) {
  const stage = useRef<HTMLDivElement>(null);
  const [sound, setSound] = useState(true);
  const [idle, setIdle] = useState(false);
  const quiet = useRef(0);

  // Sahna bosilgan joydan yaqinlashib ochiladi (faqat GPU ishlaydi)
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el || calm()) return;
    el.style.transformOrigin = `${from.x}px ${from.y}px`;
    const run = el.animate(
      [
        { opacity: 0, transform: "scale(1.22)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 700, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
    return () => run.cancel();
  }, [from]);

  // Musiqa boshlansa transport ohista tezlashadi, to‘xtasa ohista to‘xtaydi
  useEffect(() => {
    const moves = (stage.current?.getAnimations({ subtree: true }) ?? []).filter(
      (a) => a instanceof CSSAnimation && a.animationName.startsWith("zj-go"),
    );
    const start = moves[0]?.playbackRate ?? 1;
    const goal = playing ? 1 : 0;
    const t0 = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / 1300);
      const rate = start + (goal - start) * t * (2 - t);
      moves.forEach((a) => {
        a.playbackRate = rate;
      });
      if (t < 1) frame = requestAnimationFrame(step);
    };
    if (start !== goal) frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  useEffect(() => {
    if (!playing || !sound || !("AudioContext" in window)) return;
    return ambience(ride);
  }, [playing, sound, ride]);

  // Tugmalar bir ozdan keyin yashirinadi, ekranga tegilsa qaytadi
  const wake = () => {
    setIdle(false);
    window.clearTimeout(quiet.current);
    quiet.current = window.setTimeout(() => setIdle(true), 6000);
  };
  useEffect(() => {
    wake();
    return () => window.clearTimeout(quiet.current);
  }, []);

  const sea = ride === "ship";
  return (
    <div
      ref={stage}
      className="zj"
      data-ride={ride}
      data-idle={idle && playing}
      onPointerDown={wake}
      onKeyDown={wake}
      onFocus={wake}
      style={cssVars({ "--track": track.color })}
    >
      <div className="zj-world" aria-hidden="true">
        <span className="zj-sky zj-night" />
        <svg className="zj-stars" viewBox="0 0 400 300" preserveAspectRatio="xMidYMin slice">
          {STARS.map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.35 + (i % 5) * 0.15} />
          ))}
        </svg>
        <span className="zj-sky zj-dusk" />
        <span className="zj-sky zj-dawn" />
        <span className="zj-moon" />
        <span className="zj-sun" />
        <Move s={FAR_STRIP} name="zj-far" go={150} />
        {sea ? (
          <>
            <Move s={ISLES} name="zj-isles" go={85} />
            <span className="zj-sea">
              <span className="zj-path zj-sunpath" />
              <span className="zj-path zj-moonpath" />
            </span>
            <Move s={WAVES[0]} name="zj-wave zj-w0" go={30} />
            <Move s={WAVES[1]} name="zj-wave zj-w1" go={19} />
            <span className="zj-tint" />
            <span className="zj-gulls">
              <Gull />
              <Gull />
              <Gull />
            </span>
            <span className="zj-dolphin">
              <svg viewBox="0 0 90 50">
                <path fill="#2f7488" d="M4 34Q22 4 54 12Q74 16 86 30Q74 28 66 30Q42 34 20 34L8 46Q8 40 4 34Z" />
                <path fill="#2f7488" d="M40 12Q38 2 28 0Q32 8 30 15Z" />
                <path fill="#cfe6ec" d="M70 28Q46 30 28 32Q52 24 70 28Z" />
              </svg>
            </span>
            <span className="zj-boat">
              <span className="zj-smoke">
                <i />
                <i />
                <i />
              </span>
              <Ship />
            </span>
            <Move s={WAVES[2]} name="zj-wave zj-w2" go={11} />
            <Move s={WAVES[3]} name="zj-wave zj-w3" go={8} />
            <Move s={WAVES[4]} name="zj-wave zj-w4" go={6} />
          </>
        ) : (
          <>
            <Move s={CITY} name="zj-city" go={64} />
            <span className="zj-tint" />
            <span className="zj-road" />
            <Move s={ROADSIDE} name="zj-side" go={7.5} />
            <Move s={LANE} name="zj-lane" go={0.62} />
            <span className="zj-car">
              <span className="zj-beam" />
              <Car />
              <span className="zj-spray">
                <i />
                <i />
                <i />
              </span>
            </span>
            <Move s={BANK} name="zj-bank" go={5} />
          </>
        )}
        <span className="zj-shade" />
      </div>
      <FarSnow />

      <div className="zj-top">
        <button type="button" className="zj-round" onClick={onClose} aria-label="Sayohatdan chiqish">
          <X size={24} />
        </button>
        <button
          type="button"
          className="zj-round"
          onClick={() => setSound((on) => !on)}
          aria-pressed={sound}
          aria-label={sea ? "Dengiz shovqini" : "Yo‘l shovqini"}
        >
          {sound ? <Volume2 size={22} /> : <VolumeX size={22} />}
        </button>
        <button type="button" className="zj-change" onClick={(e) => onSwitch(e.clientX, e.clientY)}>
          {sea ? <CarFront size={20} /> : <ShipIcon size={20} />}
          {sea ? "Mashinaga o‘tish" : "Kemaga o‘tish"}
        </button>
      </div>

      <div className="zj-panel">
        <div className="zj-song" key={track.title}>
          <h2>{track.title}</h2>
          <p>{track.artist}</p>
        </div>
        <Seek
          key={track.src}
          media={media}
          src={track.src}
          label="Qo‘shiq vaqti"
          extra={(timing) => (stage.current ? skyMotions(stage.current, timing) : [])}
        />
        <div className="zj-keys">
          <button type="button" onClick={() => onStep(-1)} aria-label="Oldingi qo‘shiq" className="zh-icon">
            <SkipBack size={28} fill="currentColor" />
          </button>
          <button
            type="button"
            onClick={onToggle}
            data-on={playing}
            aria-label={playing ? "Musiqani to‘xtatish" : "Musiqani ijro etish"}
            className="zh-play"
          >
            <Pause size={30} fill="currentColor" />
            <Play size={30} fill="currentColor" />
          </button>
          <button type="button" onClick={() => onStep(1)} aria-label="Keyingi qo‘shiq" className="zh-icon">
            <SkipForward size={28} fill="currentColor" />
          </button>
        </div>
      </div>
    </div>
  );
}

type ChoiceProps = { onPick: (ride: Ride, x: number, y: number) => void; onPlain: () => void; onClose: () => void };

function Choice({ onPick, onPlain, onClose }: ChoiceProps) {
  return (
    <div className="zj-ask">
      <button type="button" className="zj-round" onClick={onClose} aria-label="Yopish">
        <X size={24} />
      </button>
      <h2 id="zj-title">Nimada ketamiz?</h2>
      <div className="zj-options">
        <button type="button" data-ride="ship" onClick={(e) => onPick("ship", e.clientX, e.clientY)}>
          <span className="zj-mini" aria-hidden="true">
            <span className="zj-boat">
              <Ship />
            </span>
            <Move s={WAVES[2]} name="zj-wave" go={12} />
          </span>
          <b>Kema</b>
          <span>Dengiz, orollar va to‘lqinlar</span>
        </button>
        <button type="button" data-ride="car" onClick={(e) => onPick("car", e.clientX, e.clientY)}>
          <span className="zj-mini" aria-hidden="true">
            <Move s={CITY} name="zj-city" go={70} />
            <span className="zj-road" />
            <span className="zj-car">
              <Car />
            </span>
          </span>
          <b>Mashina</b>
          <span>Yo‘l, tog‘lar va tungi shahar</span>
        </button>
      </div>
      <button type="button" className="zj-plain" onClick={onPlain}>
        Shunchaki tinglash
      </button>
    </div>
  );
}

/* ==================== HOVLI: “Men haqimda” va archa tagidagi sovg‘alar ==================== */
const SUMMIT = [
  [90, 92, 150, 8],
  [716, 78, 150, 9],
  [262, 84, 112, 3],
  [546, 96, 120, 6],
  [404, 34, 168, 5],
].map(([x, y, half, seed]) => peak(x, y, half, 220, seed));
const SUMMIT_PINES = Array.from({ length: 33 }, (_, i) =>
  pine(i * 26 - 6, 196 + Math.sin(i) * 5, 30 + noise(i + 3) * 34),
).join("");

function Summit() {
  return (
    <span className="zh-summit" aria-hidden="true">
      <svg viewBox="0 0 800 220" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="zh-g-dawn" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#123f55" />
            <stop offset=".42" stopColor="#4d8793" />
            <stop offset=".72" stopColor="#f2b58c" />
            <stop offset="1" stopColor="#ffd9b0" />
          </linearGradient>
          <linearGradient id="zh-g-face" x1="0" y1="30" x2="0" y2="210" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fff6ec" />
            <stop offset=".45" stopColor="#b9d8de" />
            <stop offset="1" stopColor="#5f98a6" />
          </linearGradient>
          <linearGradient id="zh-g-foot" x1="0" y1="176" x2="0" y2="220" gradientUnits="userSpaceOnUse">
            <stop stopColor="#14424f" />
            <stop offset="1" stopColor="#0a2630" />
          </linearGradient>
          <radialGradient id="zh-g-sun">
            <stop stopColor="#fff4d6" />
            <stop offset=".34" stopColor="#ffe2ad" stopOpacity=".95" />
            <stop offset="1" stopColor="#ffd09a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path fill="url(#zh-g-dawn)" d="M0 0H800V220H0Z" />
        <circle cx="502" cy="92" r="92" fill="url(#zh-g-sun)" />
        {SUMMIT.map((p) => (
          <g key={p.body}>
            <path d={p.body} fill="url(#zh-g-face)" />
            <path d={p.shade} fill="#3d7787" opacity=".72" />
          </g>
        ))}
        <path stroke="#f4fbfb" strokeWidth="2" d="M404 36V10" />
        <path fill="#ff6b4a" d="M405 10L424 16L405 23Z" />
        <path fill="url(#zh-g-foot)" d={`${SUMMIT_PINES}M0 192Q100 180 200 192T400 190T600 192T800 190V220H0Z`} />
      </svg>
      <Bird />
    </span>
  );
}

const YARD_PINES = forest(33, 34, 92, () => 96);

function Yard() {
  return (
    <div className="zh-yard-view" aria-hidden="true">
      <svg viewBox="0 0 1440 400" preserveAspectRatio="xMidYMin slice">
        <defs>
          <linearGradient id="zh-g-yard" x1="0" y1="80" x2="0" y2="400" gradientUnits="userSpaceOnUse">
            <stop stopColor="#e4f3f6" />
            <stop offset=".4" stopColor="#a9ced8" />
            <stop offset="1" stopColor="#4d8796" />
          </linearGradient>
          <radialGradient id="zh-g-glow">
            <stop stopColor="#ffd98f" stopOpacity=".75" />
            <stop offset="1" stopColor="#ffd98f" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d={YARD_PINES} fill="#103d49" />
        <path fill="url(#zh-g-yard)" d="M0 104Q170 78 360 96T720 86T1090 98T1440 84V401H0Z" />
      </svg>
      <span className="zh-glow" />
      <Fir />
    </div>
  );
}

const Bow = () => (
  <svg className="zh-bow" viewBox="0 0 60 34" aria-hidden="true">
    <path d="M30 24Q8 34 3 20Q0 4 14 4Q26 8 30 24ZM30 24Q52 34 57 20Q60 4 46 4Q34 8 30 24Z" />
    <path
      fill="#0a2630"
      opacity=".22"
      d="M30 24Q14 26 10 18Q10 10 16 11Q25 14 30 24ZM30 24Q46 26 50 18Q50 10 44 11Q35 14 30 24Z"
    />
    <rect x="24" y="17" width="12" height="13" rx="5" />
  </svg>
);

/* ==================== USLUBLAR ==================== */
const CSS = `
@import url("https://fonts.googleapis.com/css2?family=Geologica:wght@400..800&display=swap");

.zh {
  --ground: #0a2630;
  --deep: #051820;
  --line: rgb(214 238 243 / 0.14);
  --snow: #f4fbfb;
  --mist: #abc9ce;
  --peach: #ffd0a6;
  --red: #ff6b4a;
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
  --spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --edge: 20px;
  --peaks: 330px;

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
html:has(.zh) { background: #06202b; }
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
/* Harflar muz rangida: ustidagi oq qor ajralib turadi */
.zh h1 { color: #b4d8e2; font-weight: 800; }

/* ---------- Qor ---------- */
.zh-sky-snow { position: absolute; z-index: 5; inset: 0; overflow: hidden; pointer-events: none; }
.zh-sky-snow i {
  position: absolute;
  top: 0;
  left: 0;
  border-radius: 50%;
  background: #fff;
  will-change: transform;
}
.zh-cap { position: absolute; z-index: 2; max-width: none; pointer-events: none; }
.zh-ground {
  position: fixed;
  z-index: 4;
  inset: auto 0 0;
  height: 0;
  pointer-events: none;
}
.zh-snow {
  position: fixed;
  inset: 0;
  z-index: 1;
  overflow: hidden;
  pointer-events: none;
}
.zh-snow span {
  --w: 210px;
  --h: 320px;
  position: absolute;
  inset: calc(var(--h) * -1) 0 0 calc(var(--w) * -1);
  background:
    radial-gradient(circle at 18% 12%, #fff 1.3px, transparent 1.8px),
    radial-gradient(circle at 71% 34%, #fff 1px, transparent 1.5px),
    radial-gradient(circle at 38% 63%, #fff 1.5px, transparent 2px),
    radial-gradient(circle at 88% 86%, #fff 1px, transparent 1.5px);
  background-size: var(--w) var(--h);
  opacity: 0.4;
  animation: zh-fall 13s linear infinite;
  will-change: transform;
}
.zh-snow span + span { --w: 290px; --h: 410px; opacity: 0.28; animation-duration: 24s; }
@keyframes zh-fall { to { transform: translate3d(var(--w), var(--h), 0); } }

/* ---------- Manzara ---------- */
.zh-scene {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: linear-gradient(#06202b, #12475a 34%, #3b828c 60%, #d3ab90 82%, #ffc79a 94%);
}
.zh-stars { position: absolute; inset: 0; width: 100%; height: 70%; }
.zh-layer {
  position: absolute;
  inset: auto 0 -1px;
  height: var(--peaks);
  will-change: transform;
}
.zh-layer svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
  animation: zh-hill 1.7s var(--ease) both;
}
.zh-mid svg { animation-delay: 0.07s; }
.zh-near svg { animation-delay: 0.14s; }
.zh-front svg { animation-delay: 0.21s; }
@keyframes zh-hill { from { transform: translateY(70%); } }
/* Tog‘lar orasidagi tuman */
.zh-mist {
  position: absolute;
  left: -30%;
  bottom: calc(var(--peaks) * 0.14);
  width: 160%;
  height: calc(var(--peaks) * 0.44);
  background: radial-gradient(closest-side, rgb(255 226 200 / 0.62), rgb(255 226 200 / 0) 100%);
  animation: zh-mist 16s ease-in-out infinite alternate;
  will-change: transform;
}
@keyframes zh-mist {
  from { transform: translateX(-9%); }
  to { transform: translateX(9%); }
}

@media (min-width: 600px) { .zh { --peaks: 420px; --edge: 28px; } }
@media (min-width: 1500px) { .zh { --peaks: 520px; } }
@media (orientation: landscape) and (max-height: 500px) {
  .zh { --peaks: 220px; --edge: max(20px, env(safe-area-inset-left)); }
}

html:has(.zh-lightbox[open]) { overflow: hidden; }

/* ---------- Bosh qism ---------- */
.zh-hero { display: flex; flex-direction: column; min-height: min(100svh, 1150px); }
.zh-sky {
  position: relative;
  flex: 1;
  display: grid;
  place-items: center;
  padding: max(26px, env(safe-area-inset-top)) 20px 128px;
}
.zh-moon {
  position: relative;
  z-index: 2;
  width: min(62vw, 35svh, 400px);
  animation: zh-moonrise 1.8s var(--ease) both;
}
@keyframes zh-moonrise { from { opacity: 0; transform: translateY(85%) scale(0.6); } }
.zh-moon::before {
  content: "";
  position: absolute;
  inset: -42%;
  z-index: -1;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgb(255 238 219 / 0.85) 52%, rgb(255 222 190 / 0.3) 66%, rgb(255 214 176 / 0.1) 82%, transparent);
  pointer-events: none;
  animation: zh-breathe 6s ease-in-out infinite alternate;
}
@keyframes zh-breathe {
  from { opacity: 0.65; transform: scale(0.95); }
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
.zh-moon-face > img { display: block; width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
.zh-moon-face::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  box-shadow: inset 0 0 0 3px rgb(255 244 232 / 0.9);
  pointer-events: none;
}
.zh-moon-face[data-open="true"] > *, .zh-moon-face[data-open="true"]::after { visibility: hidden; }
.zh-moon-hint {
  position: absolute;
  z-index: 3;
  right: 4%;
  bottom: 4%;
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
    .zh-stars, .zh-far, .zh-mid, .zh-near {
      animation: zh-sink linear both;
      animation-timeline: scroll(root);
      animation-range: 0 700px;
    }
    .zh-stars { --sink: 190px; }
    .zh-far { --sink: 130px; }
    .zh-mid { --sink: 74px; }
    .zh-near { --sink: 34px; }
  }
}
@keyframes zh-sink { to { transform: translateY(var(--sink)); } }

.zh-intro {
  position: relative;
  z-index: 2;
  width: min(1160px, 100%);
  margin-inline: auto;
  padding: 0 var(--edge) 48px;
}
.zh h1 {
  margin-top: -6px;
  font-size: min(16.2vw, 6rem);
  line-height: 0.99;
  letter-spacing: -0.05em;
}
.zh h1 > span {
  position: relative;
  display: table;
  animation: zh-name 1.1s 0.35s var(--ease) both;
}
.zh h1 > span + span { animation-delay: 0.47s; }
@keyframes zh-name { from { opacity: 0; transform: translateY(60%); } }
.zh-bio {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 16px;
  color: var(--mist);
  font-size: clamp(0.94rem, 4vw, 1.2rem);
}
.zh-bio span { display: grid; color: var(--snow); }
.zh-zap { color: var(--red); }
.zh-actions { display: flex; gap: 12px; margin-top: 26px; }
.zh-write, .zh-call {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: 60px;
  border-radius: 30px;
  color: var(--ground);
  font-size: 1.06rem;
  font-weight: 600;
}
.zh .zh-write { flex: 1; max-width: 340px; color: var(--ground); background: linear-gradient(#ff8a68, var(--red) 60%); }
.zh .zh-call { width: 60px; color: var(--ground); background: var(--peach); }

/* Bosilganda darrov javob beradi, qo‘yib yuborilganda prujinadek qaytadi */
.zh :is(.zh-write, .zh-call, .zh-icon, .zh-play, .zh-unmute, .zh-news, .zh-tile, .zh-moon-face) {
  transition: transform 0.45s var(--spring);
}
.zh :is(.zh-write, .zh-call, .zh-icon, .zh-play, .zh-unmute, .zh-news, .zh-tile, .zh-moon-face):active {
  transform: scale(0.95);
  transition-duration: 0.08s;
}

.zh-body {
  position: relative;
  z-index: 2;
  display: grid;
  gap: 72px;
  width: min(1240px, 100%);
  margin-inline: auto;
  padding: 40px 0 calc(72px + env(safe-area-inset-bottom));
}
.zh .zh-icon { display: grid; place-items: center; width: 48px; height: 48px; border-radius: 50%; }
.zh .zh-play {
  display: grid;
  place-items: center;
  flex: none;
  width: 66px;
  height: 66px;
  border-radius: 50%;
  color: var(--ground);
  background: var(--track, var(--snow));
}
.zh-play svg { grid-area: 1 / 1; transition: transform 0.45s var(--spring), opacity 0.2s; }
.zh-play svg:first-child, .zh-play[data-on="true"] svg:last-child { opacity: 0; transform: scale(0.3) rotate(-70deg); }
.zh-play[data-on="true"] svg:first-child { opacity: 1; transform: none; }

/* ---------- Video ---------- */
.zh-video {
  --tall: min(62svh, 560px);
  container-type: inline-size;
  min-width: 0;
}
.zh-reel {
  position: relative;
  display: flex;
  align-items: center;
  gap: 14px;
  height: calc(var(--tall) + 44px);
  padding-top: 44px;
  overflow-x: auto;
  overflow-y: hidden;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  transform: translateY(60px);
  transition: transform 1s var(--ease);
}
[data-seen="true"] .zh-reel { transform: none; }
.zh-reel::-webkit-scrollbar { display: none; }
.zh-slide {
  --ratio: 0.5625;
  --wide: min(var(--tall) * var(--ratio), 82cqw);
  position: relative;
  flex: none;
  width: var(--wide);
  aspect-ratio: var(--ratio);
  scroll-snap-align: center;
  scroll-snap-stop: always;
  opacity: 0.55;
  transition: opacity 0.5s;
}
.zh-frame { position: relative; height: 100%; border-radius: 28px; background: var(--deep); }
.zh-slide:first-child { margin-left: calc((100cqw - var(--wide)) / 2); }
.zh-slide:last-child { margin-right: calc((100cqw - var(--wide)) / 2); }
.zh-slide[data-active="true"] { opacity: 1; }
.zh .zh-slide video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: inherit;
  cursor: pointer;
}
.zh-frame::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: inset 0 0 0 1.5px rgb(255 255 255 / 0.2);
  pointer-events: none;
}
/* Yon videolar orqaga burilib turadi va barmoq ortidan to‘g‘rilanadi.
   Burilish ichki ramkada: tashqi quti qimirlamasa, video aniq markazda to‘xtaydi */
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .zh-frame {
      animation: zh-turn linear both;
      animation-timeline: view(inline);
    }
  }
}
@keyframes zh-turn {
  0% { transform: perspective(900px) translateX(-16%) rotateY(-42deg) scale(0.78); }
  50% { transform: perspective(900px) translateX(0) rotateY(0deg) scale(1); }
  100% { transform: perspective(900px) translateX(16%) rotateY(42deg) scale(0.78); }
}
.zh-slide-play {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  pointer-events: none;
  opacity: 0;
  transform: scale(0.6);
  transition: opacity 0.25s, transform 0.5s var(--spring);
}
.zh-slide-play svg {
  box-sizing: content-box;
  padding: 20px 18px 20px 22px;
  border-radius: 50%;
  color: var(--ground);
  background: var(--snow);
}
[data-active="true"][data-playing="false"] .zh-slide-play { opacity: 1; transform: none; }
.zh-stage { position: relative; }
.zh .zh-unmute {
  position: absolute;
  z-index: 3;
  bottom: 18px;
  left: calc(50% - 85px);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 170px;
  height: 44px;
  border-radius: 22px;
  color: var(--ground);
  background: var(--snow);
  font-size: 0.94rem;
  font-weight: 600;
}
.zh-remote { width: min(100% - var(--edge) * 2, 460px); margin: 14px auto 0; }
.zh-remote-row { display: flex; align-items: center; justify-content: space-between; margin-top: 2px; }
.zh-seek {
  display: flex;
  align-items: center;
  gap: 14px;
  color: var(--mist);
  font-size: 0.875rem;
  font-variant-numeric: tabular-nums;
}
.zh-seek > span { min-width: 2.4em; }
.zh-seek > span:last-child { text-align: right; }
.zh-seek-bar { position: relative; flex: 1; height: 40px; }
.zh-seek-track { position: absolute; inset: 17px 0; overflow: hidden; border-radius: 3px; background: #2f5d6a; }
.zh-seek-fill, .zh-seek-fill > span { position: absolute; inset: 0; overflow: hidden; will-change: transform; }
.zh-seek-fill { transform: translateX(-100%); }
.zh-seek-fill > span { background: var(--red); }
.zh-seek-thumb { position: absolute; inset: 0; pointer-events: none; will-change: transform; }
.zh-seek-thumb::before {
  content: "";
  position: absolute;
  top: 11px;
  left: -9px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--snow);
  transition: transform 0.3s var(--ease);
}
.zh-seek-bar:has(input:active:enabled) .zh-seek-thumb::before { transform: scale(1.35); }
.zh input[type="range"] {
  position: absolute;
  z-index: 3;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
  touch-action: pan-y;
  -webkit-appearance: none;
  appearance: none;
}
.zh .zh-seek input { inset: 0 auto 0 -12px; width: calc(100% + 24px); }
.zh .zh-seek input::-webkit-slider-thumb { -webkit-appearance: none; width: 24px; height: 40px; }
.zh .zh-seek input::-moz-range-thumb { width: 24px; height: 40px; border: 0; }
.zh :is(.zh-seek-bar, .zh-view):has(input:focus-visible) { outline: 3px solid var(--snow); outline-offset: 3px; border-radius: 10px; }

/* ---------- Musiqa ---------- */
.zh-music { padding-inline: 16px; min-width: 0; }
.zh-card {
  position: relative;
  max-width: 560px;
  margin-inline: auto;
  border-radius: 32px;
  background: linear-gradient(170deg, #1b5260, #103743 60%);
  box-shadow: inset 0 0 0 1px var(--line);
  transform: translateY(80px);
  transition: transform 1s var(--ease);
}
[data-seen="true"] .zh-card { transform: none; }
.zh-view {
  position: relative;
  overflow: hidden;
  aspect-ratio: 400 / 280;
  border-radius: 32px 32px 0 0;
  isolation: isolate;
}
.zh-view > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.zh-dusk { position: absolute; inset: 0; opacity: 0; transition: opacity 0.9s; }
.zh-dusk[data-on="true"] { opacity: 1; }
.zh-sun {
  position: absolute;
  left: 12%;
  top: 12%;
  width: 17%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: #fff6ea;
}
.zh-sun::before {
  content: "";
  position: absolute;
  inset: -110%;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgb(255 244 226 / 0.55), transparent);
  opacity: 0.5;
  transform: scale(0.7);
  transition: opacity 1.2s, transform 1.6s var(--ease);
}
[data-playing="true"] .zh-sun::before { opacity: 1; transform: none; }
.zh-lamp, .zh-cabin-light { fill: #48707a; transition: fill 0.5s; }
.zh-cabin-light { fill: #93b6bd; }
[data-playing="true"] :is(.zh-lamp, .zh-cabin-light) { fill: #ffe08a; }
.zh-wire, .zh-wire > span { position: absolute; inset: 0; overflow: hidden; will-change: transform; }
.zh-wire { transform: translateX(-100%); }
.zh-wire svg { width: 100%; height: 100%; }
.zh-wire path { fill: none; stroke: var(--red); stroke-width: 3; stroke-linecap: round; }
.zh-cabin { position: absolute; inset: 0; pointer-events: none; transform: translate(9%, 70.7%); will-change: transform; }
.zh-cabin svg {
  position: absolute;
  left: -6%;
  top: -1.2%;
  width: 12%;
  transform-origin: 50% 0;
}
[data-playing="true"] .zh-cabin svg { animation: zh-swing 2.6s ease-in-out infinite alternate; }
@keyframes zh-swing {
  from { transform: rotate(-4.5deg); }
  to { transform: rotate(4.5deg); }
}
.zh .zh-view input { inset: 12% auto 0 3%; width: 94%; height: 88%; }
.zh .zh-view input::-webkit-slider-thumb { -webkit-appearance: none; width: 48px; height: 100px; }
.zh .zh-view input::-moz-range-thumb { width: 48px; height: 100px; border: 0; }
.zh-clock {
  position: absolute;
  z-index: 2;
  bottom: 10px;
  left: 50%;
  color: var(--snow);
  font-size: 0.94rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.zh-clock { left: 66%; }
.zh-clock-end { left: auto; right: 20px; opacity: 0.75; font-weight: 400; }

.zh-deck { display: flex; align-items: center; gap: 4px; padding: 20px 14px 16px 24px; }
.zh-now { flex: 1; min-width: 0; margin-right: 6px; animation: zh-swap 0.6s var(--ease); }
@keyframes zh-swap { from { opacity: 0; transform: translateX(30px); } }
.zh h2 { white-space: nowrap; font-size: clamp(1.15rem, 5.6vw, 1.6rem); font-weight: 700; line-height: 1.2; letter-spacing: -0.035em; }
.zh-now p {
  overflow: hidden;
  margin-top: 2px;
  color: var(--mist);
  font-size: 0.94rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.zh .zh-queue { padding: 0 14px 10px; }
.zh-queue li { border-top: 1px solid var(--line); }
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

.zh-bird {
  position: absolute;
  z-index: 3;
  top: -47px;
  right: 44px;
  width: 50px;
  pointer-events: none;
  opacity: 0;
  transform: translate(140px, -130px) rotate(-24deg);
  transition: transform 1.1s 0.8s var(--ease), opacity 0.2s 0.8s;
}
[data-seen="true"] .zh-bird { opacity: 1; transform: none; animation: zh-hop 7s 3s infinite; }
@keyframes zh-hop {
  0%, 84%, 100% { transform: none; }
  87% { transform: translate(-5px, -11px) rotate(-6deg); }
  90% { transform: translateX(-10px); }
  94% { transform: translate(-5px, -9px) rotate(5deg); }
  97% { transform: none; }
}


/* ---------- Chana ---------- */
.zh-sleigh {
  position: absolute;
  top: 7%;
  left: 0;
  width: clamp(190px, 26vw, 330px);
  will-change: transform;
  animation: zh-sleigh 34s 3s linear infinite both;
}
.zh .zh-sleigh svg { position: static; display: block; width: 100%; height: auto; animation: zh-trot 0.9s ease-in-out infinite alternate; }
@keyframes zh-sleigh {
  0% { transform: translate(-110%, 90%) rotate(-7deg); }
  14% { transform: translate(38vw, -8%) rotate(-3deg); }
  29%, 100% { transform: translate(112vw, -60%) rotate(-8deg); }
}
@keyframes zh-trot { from { transform: translateY(-3px) rotate(-1.4deg); } to { transform: translateY(3px) rotate(1.4deg); } }

/* ---------- Muzlagan ko‘l ---------- */
.zh-lake {
  position: absolute;
  z-index: -1;
  inset: -14px calc(50% - 50vw) 0;
  overflow: hidden;
  background: linear-gradient(#215f6d, #114352 38%, var(--ground) 94%);
}
.zh-mirror { position: absolute; inset: 0 0 auto; width: 100%; height: 88%; -webkit-mask-image: linear-gradient(#000 10%, transparent 90%); mask-image: linear-gradient(#000 10%, transparent 90%); }
.zh-shore { position: absolute; inset: 0 0 auto; width: 100%; height: 30px; }
.zh-moonway {
  position: absolute;
  left: 50%;
  top: 22px;
  display: grid;
  justify-items: center;
  align-content: space-between;
  width: min(56vw, 340px);
  height: 74%;
  transform: translateX(-50%);
  background: radial-gradient(closest-side, rgb(255 224 190 / 0.34), transparent);
}
.zh-moonway i { height: 4px; border-radius: 2px; background: linear-gradient(90deg, transparent, rgb(255 238 219 / 0.5), transparent); animation: zh-glint 3.2s ease-in-out infinite alternate; }
@keyframes zh-glint { from { opacity: 0.35; transform: translateX(-5%) scaleX(0.66); } to { opacity: 1; transform: translateX(5%) scaleX(1.12); } }

/* ---------- Hovli ---------- */
.zh-yard { position: relative; z-index: 2; margin-top: 8px; }
.zh-yard .zh-nav {
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 44px 14px;
  width: min(1240px, 100%);
  margin-inline: auto;
  padding: 0 16px calc(74px + env(safe-area-inset-bottom));
}
.zh .zh-news {
  position: relative;
  grid-column: 1 / -1;
  display: flex;
  align-items: flex-end;
  gap: 14px;
  height: 232px;
  margin-bottom: 210px;
  padding: 0 22px 18px 24px;
  border-radius: 34px;
  color: var(--snow);
  font-size: clamp(1.5rem, 7.4vw, 2.3rem);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.045em;
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.2), 0 28px 50px -26px rgb(0 8 14 / 0.9);
}
.zh-news > span:not(.zh-summit) { flex: 1; white-space: nowrap; }
.zh-news > span, .zh-news > svg { position: relative; }
.zh-news > svg { box-sizing: content-box; padding: 11px; border-radius: 50%; color: var(--ground); background: var(--peach); }
.zh .zh-news > .zh-summit { position: absolute; z-index: -1; inset: 0; overflow: hidden; border-radius: inherit; }
.zh .zh-news { isolation: isolate; }
.zh-summit > svg:first-child { position: absolute; inset: 0; width: 100%; height: 100%; transform: scale(1.06); transform-origin: 50% 100%; transition: transform 0.9s var(--ease); }
.zh-summit > svg:last-child { position: absolute; left: 22%; top: 30%; width: 40px; animation: zh-flit 5s ease-in-out infinite alternate; }
@keyframes zh-flit { from { transform: translate(0, 6px) rotate(4deg); } to { transform: translate(26px, -8px) rotate(-6deg); } }

.zh-yard-view { position: absolute; inset: auto 0 0; height: 500px; }
.zh-yard-view > svg { position: absolute; inset: auto 0 0; width: 100%; height: 400px; }
.zh-glow { position: absolute; left: 50%; bottom: 250px; width: 420px; height: 300px; transform: translateX(-50%); background: radial-gradient(closest-side, rgb(255 217 143 / 0.4), transparent); }
.zh .zh-yard .zh-fir { right: auto; left: 50%; bottom: 268px; height: 300px; margin-left: -94px; animation: none; }

/* Sovg‘a qutisi: bosilganda qopqog‘i ko‘tariladi */
.zh .zh-tile {
  --box: #ff7a5c;
  --lid: #ff9377;
  --tape: #fff1e2;
  position: relative;
  display: grid;
  align-content: end;
  justify-items: start;
  min-height: 146px;
  padding: 50px 6px 15px 17px;
  border-radius: 9px;
  color: var(--ground);
  background: none;
  box-shadow: none;
}
.zh .zh-tile:nth-child(3) { --box: #a5d6e4; --lid: #c5e8f1; --tape: #ff6b4a; }
.zh .zh-tile:nth-child(4) { --box: #ffd0a6; --lid: #ffe3ca; --tape: #1c8f6b; }
.zh .zh-tile:nth-child(5) { --box: #17705c; --lid: #1f8a72; --tape: #ffd0a6; color: var(--snow); }
.zh-box, .zh-lid { position: absolute; background: linear-gradient(90deg, transparent calc(100% - 30px), var(--tape) 0 calc(100% - 14px), transparent 0), var(--fill); }
.zh-box { --fill: linear-gradient(100deg, rgb(255 255 255 / 0.16), transparent 40%, rgb(10 38 48 / 0.2)) var(--box); inset: 24px 6px 0; border-radius: 0 0 12px 12px; box-shadow: inset 0 14px 12px -8px rgb(10 38 48 / 0.34), 0 22px 20px -14px rgb(8 44 58 / 0.75); }
.zh-lid { --fill: linear-gradient(rgb(255 255 255 / 0.28), transparent 60%) var(--lid); inset: 0 0 auto; height: 34px; border-radius: 9px 9px 6px 6px; background-position: -6px 0, 0 0, 0 0; box-shadow: 0 6px 8px -5px rgb(10 38 48 / 0.5); }
.zh .zh-tile > .zh-bow { position: absolute; z-index: 3; right: 1px; top: -24px; width: 50px; fill: var(--tape); }
.zh-lid, .zh-bow { transform-origin: 0 100%; transition: transform 0.5s var(--spring); }
.zh-tile > svg:not(.zh-bow), .zh-tile-name, .zh-tile-note { position: relative; }
.zh-tile > svg:not(.zh-bow) { margin-bottom: 7px; }
.zh-tile-name { font-size: 1.16rem; font-weight: 700; line-height: 1.3; letter-spacing: -0.02em; }
.zh-tile-note { max-width: calc(100% - 25px); overflow: hidden; font-size: 0.78rem; font-weight: 500; letter-spacing: -0.025em; text-overflow: ellipsis; white-space: nowrap; }
.zh-tile:active :is(.zh-lid, .zh-bow) { transform: translateY(-13px) rotate(-5deg); transition-duration: 0.12s; }
@media (hover: hover) {
  .zh-tile:hover :is(.zh-lid, .zh-bow) { transform: translateY(-11px) rotate(-4deg); }
  .zh-news:hover .zh-summit > svg:first-child { transform: scale(1.12); }
}
.zh-nav > * { translate: 0 calc(-40px - var(--n, 0) * 26px); }
.zh-nav[data-seen="true"] > * { translate: none; }
.zh .zh-nav > * { transition: translate 0.9s var(--spring), transform 0.45s var(--spring); }
.zh-nav > :nth-child(3) { --n: 1; }
.zh-nav > :nth-child(4) { --n: 2; }
.zh-nav > :nth-child(5) { --n: 3; }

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

/* ---------- Osmon ---------- */
.zh-aurora {
  position: absolute;
  left: -25%;
  top: -3%;
  width: 150%;
  height: 46%;
  opacity: 0.75;
  animation: zh-aurora 19s ease-in-out infinite alternate;
  will-change: transform, opacity;
}
.zh-aurora + .zh-aurora { top: 11%; height: 36%; animation-duration: 27s; animation-direction: alternate-reverse; }
.zh .zh-aurora svg { display: block; width: 100%; height: 100%; filter: blur(7px); animation: none; }
@keyframes zh-aurora {
  from { opacity: 0.35; transform: translate(-9%, 3%) rotate(-7deg) scaleY(0.8); }
  50% { opacity: 0.9; }
  to { opacity: 0.55; transform: translate(9%, -3%) rotate(-3deg) scaleY(1.15); }
}

/* Muz harflar: tepasi yorug‘, pasti ko‘kimtir */
.zh-ice, .zh h1 > span {
  position: relative;
  color: transparent;
  background: linear-gradient(#e9f8fb 8%, #a9d6e3 52%, #6fb0c4 92%);
  -webkit-background-clip: text;
  background-clip: text;
}
.zh h1 > span { padding: 0 0.06em 0.16em 0; margin-bottom: -0.16em; }

/* ---------- Bezatilgan archa ---------- */
.zh-fir {
  position: absolute;
  right: 5%;
  bottom: 6%;
  height: 60%;
  aspect-ratio: 100 / 160;
  animation: zh-hill 1.9s 0.2s var(--ease) both;
}
.zh .zh-fir svg { position: absolute; inset: 0; animation: none; }
.zh .zh-fir .zh-bulbs { animation: zh-bulb 2.4s ease-in-out infinite alternate; }
.zh .zh-fir .zh-bulbs:nth-of-type(3) { animation-delay: -0.8s; }
.zh .zh-fir .zh-bulbs:nth-of-type(4) { animation-delay: -1.6s; }
.zh .zh-fir .zh-star { transform-origin: 50% 7%; animation: zh-breathe 2.2s ease-in-out infinite alternate; }
@keyframes zh-bulb {
  0%, 25% { opacity: 0.25; }
  75%, 100% { opacity: 1; }
}

/* ---------- Yangi yil tabrigi ---------- */
.zh-hero { position: relative; }
[data-greet="true"] :is(.zh-moon, h1, .zh-bio, .zh-actions) { visibility: hidden; }
[data-greet="true"] :is(.zh-moon, .zh-moon-hint, h1 > span) { animation: none; }
.zh-bio, .zh-actions { animation: zh-name 1.1s 0.6s var(--ease) both; }
.zh-actions { animation-delay: 0.7s; }
.zh-sky > :is(.zh-moon, .zh-year) { grid-area: 1 / 1; }
.zh-year { position: absolute; z-index: 3; place-self: center; pointer-events: none; }
.zh-year > div:last-child {
  position: relative;
  display: flex;
  font-size: min(35vw, 27svh, 19rem);
  font-weight: 800;
  line-height: 0.95;
  letter-spacing: -0.05em;
}
.zh-digit {
  position: relative;
  display: grid;
  animation: zh-digit 1.2s calc(0.35s + var(--n) * 0.1s) var(--ease) both;
}
@keyframes zh-digit { from { opacity: 0; transform: translateY(90%); } }
.zh-digit > span { grid-area: 1 / 1; padding: 0.02em 0.05em 0.02em 0.02em; }
.zh-digit-old { transform-origin: 20% 100%; animation: zh-old 0.95s 1.55s cubic-bezier(0.5, 0, 0.9, 0.5) both; }
@keyframes zh-old {
  18% { transform: rotate(-7deg); }
  30% { transform: rotate(5deg); }
  to { opacity: 0; transform: translateY(210%) rotate(76deg); }
}
.zh-digit-new { animation: zh-new 0.75s 2s cubic-bezier(0.3, 0.9, 0.4, 1) both; }
@keyframes zh-new {
  from { opacity: 0; transform: translateY(-190%); }
  20% { opacity: 1; }
  58% { transform: translateY(5%); }
  78% { transform: translateY(-3%); }
}
.zh .zh-wish {
  position: absolute;
  z-index: 3;
  inset: 0 var(--edge) auto;
  font-size: min(12.4vw, 5.6rem);
  font-weight: 800;
  line-height: 1.02;
  letter-spacing: -0.05em;
  pointer-events: none;
}
.zh-wish > span { display: block; animation: zh-name 1s calc(2.3s + var(--n) * 0.14s) var(--ease) both; }
.zh-wish .zh-ice {
  display: inline-block;
  padding: 0 0.06em 0.18em 0;
  margin-bottom: -0.18em;
  background-image: linear-gradient(#fff3e2 10%, #ffd0a6 55%, #ff9a78 95%);
}
/* Yo‘qolish: qori to‘kiladi, raqam va harflar osmonga ko‘tarilib so‘nadi */
.zh-year > div:last-child, .zh .zh-wish { transition: opacity 0.7s ease-in, transform 0.95s cubic-bezier(0.6, 0, 0.9, 0.5); }
.zh-year[data-on="false"] > div:last-child { opacity: 0; transform: translateY(-46%) scale(1.12); }
.zh .zh-wish[data-on="false"] { opacity: 0; transform: translateY(-70px); }
.zh-sparks { position: absolute; z-index: -1; inset: -18% -30%; transition: opacity 0.5s; }
.zh-year[data-on="false"] .zh-sparks { opacity: 0; }
.zh-sparks > span {
  position: absolute;
  left: var(--x);
  top: var(--y);
  width: calc(var(--size) * 1svh);
  max-width: calc(var(--size) * 1.35vw);
  aspect-ratio: 1;
  margin: calc(var(--size) * -0.3vw);
}
.zh-sparks svg {
  position: absolute;
  inset: 0;
  fill: #fff;
  stroke: var(--tone);
  stroke-width: 0.9;
  stroke-linecap: round;
  opacity: 0;
  animation: zh-burst 1.7s var(--at) cubic-bezier(0.1, 0.8, 0.3, 1) backwards;
}
.zh-sparks svg:last-child { animation-duration: 1.35s; animation-delay: calc(var(--at) + 0.07s); }
.zh-sparks circle { stroke: none; fill: var(--tone); }
@keyframes zh-burst {
  0% { opacity: 0; transform: scale(0.04); }
  6% { opacity: 1; }
  55% { opacity: 1; }
  100% { opacity: 0; transform: translateY(9%) scale(1); }
}
.zh-sparks i {
  position: absolute;
  left: calc(50% - 1.5px);
  top: 50%;
  width: 3px;
  height: 46px;
  border-radius: 2px;
  background: linear-gradient(var(--tone), transparent);
  opacity: 0;
  animation: zh-rocket 0.6s calc(var(--at) - 0.56s) cubic-bezier(0.2, 0.7, 0.5, 1) backwards;
}
@keyframes zh-rocket {
  from { opacity: 0; transform: translateY(38svh); }
  12%, 90% { opacity: 1; }
  to { opacity: 0; transform: none; }
}

/* ---------- Pleyerlar ---------- */
.zh-glow {
  position: absolute;
  left: 50%;
  top: -4%;
  width: min(150%, 1000px);
  height: 118%;
  opacity: 0.5;
  transform: translateX(-50%) scale(0.92);
  transition: opacity 0.9s, transform 1.4s var(--ease);
  -webkit-mask-image: radial-gradient(closest-side, #000 20%, transparent);
  mask-image: radial-gradient(closest-side, #000 20%, transparent);
  pointer-events: none;
}
.zh-video:has([data-playing="true"]) .zh-glow { opacity: 0.8; transform: translateX(-50%); }
.zh-frame { box-shadow: 0 26px 50px -18px rgb(0 8 14 / 0.75); }
.zh .zh-frame::after {
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.22), inset 0 1.5px 0 rgb(255 255 255 / 0.5), inset 0 -60px 60px -50px rgb(4 20 28 / 0.55);
}
.zh .zh-slide video { user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.zh-fast, .zh-jump {
  position: absolute;
  z-index: 3;
  display: flex;
  align-items: center;
  color: var(--snow);
  font-weight: 600;
  pointer-events: none;
}
.zh-fast {
  top: 18px;
  left: calc(50% - 38px);
  justify-content: center;
  gap: 6px;
  width: 76px;
  height: 38px;
  border-radius: 19px;
  background: rgb(5 24 32 / 0.78);
  animation: zh-pop 0.35s var(--spring);
}
.zh-jump {
  inset: 0 0 0 48%;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  border-radius: 45% 28px 28px 45%;
  background: rgb(244 251 251 / 0.2);
  text-shadow: 0 1px 6px rgb(0 0 0 / 0.5);
  opacity: 0;
  animation: zh-jump 0.8s var(--ease);
}
.zh-jump[data-side="-1"] { inset: 0 48% 0 0; border-radius: 28px 45% 45% 28px; }
@keyframes zh-jump {
  from { opacity: 0; transform: scale(0.86); }
  25%, 60% { opacity: 1; transform: none; }
  to { opacity: 0; }
}

.zh-remote, .zh-card, .zh-tile {
  background: linear-gradient(168deg, #22616f, #13404d 46%, #0d3340);
  box-shadow: inset 0 0 0 1px rgb(214 238 243 / 0.12), inset 0 1px 0 rgb(255 255 255 / 0.28), 0 28px 50px -26px rgb(0 8 14 / 0.9);
}
.zh .zh-remote {
  position: relative;
  z-index: 2;
  margin-top: 26px;
  padding: 16px 18px 8px;
  border-radius: 32px;
}
.zh-remote-row .zh-icon { transition: transform 0.45s var(--spring), background-color 0.25s; }
.zh .zh-seek-track { inset: 15px 0; border-radius: 5px; background: rgb(4 24 32 / 0.6); }
.zh .zh-seek-fill > span { background: linear-gradient(90deg, #ffb08a, var(--red)); }
.zh .zh-seek-thumb::before {
  top: 9px;
  left: -11px;
  width: 22px;
  height: 22px;
  box-shadow: 0 0 0 5px rgb(255 107 74 / 0.32), 0 3px 8px rgb(0 10 16 / 0.5);
}
.zh .zh-play {
  position: relative;
  background: linear-gradient(160deg, #fff, var(--track, #d3edf2) 65%);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.9), 0 10px 22px -8px rgb(0 8 14 / 0.8);
}
.zh .zh-play-red { background: linear-gradient(160deg, #ffa487, var(--red) 65%); }
.zh-play::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px solid var(--track, var(--red));
  opacity: 0;
}
.zh-play[data-on="true"]::before { animation: zh-ring 2.4s ease-out infinite; }
@keyframes zh-ring {
  from { opacity: 0.75; transform: scale(1); }
  70%, to { opacity: 0; transform: scale(1.55); }
}
.zh-steps { display: flex; justify-content: center; }
.zh .zh-steps button { position: relative; width: 34px; height: 30px; }
.zh-steps button::before {
  content: "";
  position: absolute;
  inset: 12px 3px;
  border-radius: 3px;
  background: var(--snow);
  opacity: 0.25;
  transform: scaleX(0.3);
  transition: transform 0.5s var(--ease), opacity 0.3s;
}
.zh-steps [aria-current]::before { opacity: 1; transform: none; }

.zh-ridge { position: absolute; inset: -6% -10% 0 -2%; will-change: transform; }
.zh-ridge svg { width: 100%; height: 100%; }
.zh-tree { position: absolute; transform-origin: 50% 92%; }
.zh-tree svg { display: block; width: 100%; height: 100%; }
[data-playing="true"] .zh-tree { animation: zh-dance var(--beat) ease-in-out infinite alternate; }
@keyframes zh-dance {
  from { transform: skewX(-4deg) scale(1.08, 0.84); }
  to { transform: skewX(4deg) scale(0.94, 1.2); }
}
.zh .zh-view::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(transparent 62%, rgb(9 42 54 / 0.72));
  box-shadow: inset 0 1.5px 0 rgb(255 255 255 / 0.4);
  pointer-events: none;
}
.zh .zh-clock { left: auto; right: 66px; bottom: 6px; font-size: clamp(1.7rem, 8.5vw, 2.4rem); font-weight: 700; line-height: 1.2; letter-spacing: -0.04em; }
.zh .zh-clock-end { right: 20px; bottom: 13px; font-size: 0.94rem; font-weight: 500; letter-spacing: 0; }
.zh .zh-queue button { border-radius: 16px; transition: background-color 0.25s, transform 0.45s var(--spring); }
.zh .zh-queue button:active { transform: scale(0.98); }
.zh .zh-queue li { border: 0; }
.zh .zh-queue [aria-current] { background: rgb(214 238 243 / 0.1); }
.zh-queue [aria-current] .zh-queue-title { color: var(--tone); }

/* Kichik pleyer */
.zh-mini {
  position: fixed;
  z-index: 6;
  top: calc(10px + env(safe-area-inset-top));
  left: max(12px, 50% - 210px);
  right: max(12px, 50% - 210px);
  display: flex;
  align-items: center;
  height: 62px;
  padding: 0 6px 0 8px;
  border-radius: 31px;
  background: linear-gradient(168deg, #24636f, #0f3947);
  box-shadow: inset 0 0 0 1px rgb(214 238 243 / 0.16), inset 0 1px 0 rgb(255 255 255 / 0.3), 0 16px 34px -10px rgb(0 8 14 / 0.85);
  visibility: hidden;
  transform: translateY(-110px) scale(0.86);
  transition: transform 0.6s var(--spring), visibility 0s 0.6s;
}
.zh-mini[data-on="true"] { visibility: visible; transform: none; transition-delay: 0s; }
.zh .zh-mini-info { display: flex; flex: 1; align-items: center; gap: 11px; min-width: 0; height: 100%; text-align: left; }
.zh-mini-art { display: grid; flex: none; place-items: center; width: 46px; height: 46px; border-radius: 50%; }
.zh-mini-text { display: grid; min-width: 0; line-height: 1.3; }
.zh-mini-text b { font-weight: 600; }
.zh-mini-text > * { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.zh-mini-text span { color: var(--mist); font-size: 0.8rem; }
.zh .zh-mini .zh-play { width: 44px; height: 44px; }
.zh .zh-mini .zh-icon { width: 40px; height: 44px; }
.zh .zh-mini .zh-bars { width: 16px; height: 16px; }
[data-playing="true"] .zh-mini .zh-bars i { animation: zh-bar 0.9s ease-in-out infinite alternate; }
/* Ko‘rinmay turgan pleyer animatsiyasi ishlamaydi */
.zh .zh-mini[data-on="false"] :is(i, svg), .zh .zh-mini[data-on="false"] .zh-play::before { animation: none; transition: none; }

/* ---------- Tugma va kartalar ---------- */
.zh .zh-write, .zh .zh-call {
  box-shadow: inset 0 1.5px 0 rgb(255 255 255 / 0.55), inset 0 -10px 18px -10px rgb(150 40 20 / 0.35), 0 16px 30px -14px rgb(0 8 14 / 0.9);
}
.zh .zh-call { background: linear-gradient(#ffe3ca, var(--peach) 60%); }
/* ---------- Sayohat ---------- */
/* Sayohat paytida orqadagi sahifa dam oladi: butun kuch sahnaga */
.zh[data-away="ride"] :is(.zh-hero, .zh-video, .zh-yard, .zh-card, .zh-sky-snow, .zh-ground), .zh[data-away="ride"] :is(.zh-hero, .zh-video, .zh-yard, .zh-card) *, .zh[data-away="ride"] > .zh-snow { visibility: hidden; }
.zh[data-away="ride"] .zh-hero *, .zh[data-away="ride"] .zh-hero *::before, .zh[data-away="ride"] .zh-hero *::after, .zh[data-away="ride"] > .zh-snow span { animation-play-state: paused; }
.zh[data-away="ride"] .zh-video *, .zh[data-away="ride"] .zh-video *::before, .zh[data-away="ride"] .zh-video *::after, .zh[data-away="ride"] .zh-card *, .zh[data-away="ride"] .zh-card *::before, .zh[data-away="ride"] .zh-card *::after, .zh[data-away="ride"] .zh-mini *, .zh[data-away="ride"] .zh-mini *::before, .zh[data-away="ride"] .zh-mini *::after { animation: none !important; transition: none !important; }
.zh-trip {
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
  color: var(--snow);
  background: rgb(4 20 28 / 0.94);
}
.zh-trip::backdrop { background: none; }
.zh .zj-round {
  display: grid;
  flex: none;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgb(6 32 43 / 0.62);
  box-shadow: inset 0 0 0 1px rgb(214 238 243 / 0.2);
}

/* Savol */
.zj-ask {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 22px;
  width: min(820px, 100%);
  height: 100%;
  margin-inline: auto;
  padding: max(20px, env(safe-area-inset-top)) var(--edge) max(20px, env(safe-area-inset-bottom));
}
.zh .zj-ask > .zj-round { position: absolute; top: max(14px, env(safe-area-inset-top)); right: 16px; }
.zh .zj-ask h2 { font-size: clamp(1.9rem, 8.6vw, 3.4rem); font-weight: 800; letter-spacing: -0.05em; animation: zj-up 0.6s var(--ease) both; }
@keyframes zj-up { from { opacity: 0; transform: translateY(46px); } }
.zj-options { display: grid; gap: 16px; width: 100%; }
.zh .zj-options button {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  padding-bottom: 16px;
  overflow: hidden;
  border-radius: 30px;
  text-align: center;
  background: linear-gradient(168deg, #22616f, #0d3340);
  box-shadow: inset 0 0 0 1px rgb(214 238 243 / 0.16), inset 0 1px 0 rgb(255 255 255 / 0.3), 0 28px 50px -26px rgb(0 8 14 / 0.9);
  transition: transform 0.45s var(--spring);
  animation: zj-up 0.75s 0.08s var(--ease) both;
}
.zh .zj-options button + button { animation-delay: 0.17s; }
.zh .zj-options button:active { transform: scale(0.96); transition-duration: 0.08s; }
.zj-options b { margin-top: 12px; font-size: 1.5rem; font-weight: 700; line-height: 1.25; letter-spacing: -0.035em; }
.zj-options button > span:last-child { color: var(--mist); font-size: 0.94rem; }
.zj-mini {
  --base: 20%;
  --unit: min(48vw, 24svh, 250px);
  position: relative;
  display: block;
  height: min(25svh, 230px);
  overflow: hidden;
  background: linear-gradient(#123f5a, #a86f78 58%, #ffbf8e);
}
.zj-options [data-ride="car"] .zj-mini { background: linear-gradient(#082338, #1c5876 60%, #77b3c4); }
.zh .zj-plain { height: 48px; padding: 0 22px; color: var(--mist); font-weight: 500; text-decoration: underline; text-underline-offset: 5px; animation: zj-up 0.7s 0.28s var(--ease) both; }
@media (min-width: 640px) { .zj-options { grid-template-columns: 1fr 1fr; } .zj-mini { --unit: min(32vw, 34svh, 300px); height: min(34svh, 260px); } }

/* Sahna */
.zj {
  --base: 38svh;
  --unit: min(84vw, 44svh, 560px);
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: #06202b;
}
.zj-world, .zj-sky, .zj-stars, .zj-tint, .zj-shade { position: absolute; inset: 0; }
.zj-world { overflow: hidden; }
.zj-stars { width: 100%; height: 70%; }
.zj-sky { will-change: opacity; }
.zj-night { background: linear-gradient(#030d1a, #0a2b48 40%, #1f6079 64%); }
.zj-dusk { background: linear-gradient(#123a5a, #7c5d7c 30%, #f0906c 52%, #ffd092 64%); }
.zj-dawn { background: linear-gradient(#2d7396, #8fc4cf 34%, #ffd9b0 56%, #ffbd92 66%); opacity: 0; }
.zj-sun, .zj-moon { position: absolute; width: min(24vw, 17svh); aspect-ratio: 1; border-radius: 50%; will-change: transform; }
.zj-sun { left: 60%; top: 27%; background: #fff2d4; }
.zj-moon { left: 14%; top: 13%; background: radial-gradient(circle at 36% 40%, #d8e6ea 0 9%, transparent 10%), radial-gradient(circle at 62% 64%, #d8e6ea 0 13%, transparent 14%), #f6fbfc; transform: translateY(60svh); }
.zj-sun::before, .zj-moon::before {
  content: "";
  position: absolute;
  inset: -120%;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgb(255 226 170 / 0.6), rgb(255 210 150 / 0.16) 55%, transparent);
}
.zj-moon::before { background: radial-gradient(closest-side, rgb(205 235 246 / 0.4), transparent); }

/* Lentalar */
.zj-strip { position: absolute; left: 0; right: 0; height: var(--h); overflow: hidden; }
.zj-strip > span {
  --tile: calc(var(--h) * var(--ratio));
  position: absolute;
  top: 0;
  left: 0;
  width: calc(100% + var(--tile));
  height: 100%;
  background-repeat: repeat-x;
  background-size: var(--tile) 100%;
  animation: zj-go var(--go) linear infinite;
  will-change: transform;
}
@keyframes zj-go { to { transform: translate3d(calc(var(--tile) * -1), 0, 0); } }
.zj-far { --h: 27svh; bottom: calc(var(--base) + 4svh); }
.zj-tint { background: linear-gradient(transparent 30%, rgb(3 16 32 / 0.62) 55%); opacity: 0; will-change: opacity; }
.zj-shade { background: linear-gradient(rgb(3 16 26 / 0.45), transparent 16%, transparent 62%, rgb(5 24 32 / 0.9) 84%); }

/* Dengiz */
.zj[data-ride="ship"] .zj-far { bottom: calc(var(--base) + 8svh); opacity: 1; --h: 19svh; }
.zj-isles { --h: 13svh; bottom: calc(var(--base) + 8svh); }
.zj-sea { position: absolute; inset: auto 0 0; height: calc(var(--base) + 8.4svh); background: linear-gradient(#6fb0bd, #3d8598 14%, #0a2f3e 60%); }
.zj-path {
  position: absolute;
  top: 0;
  left: calc(60% + min(12vw, 8.5svh));
  width: min(46vw, 34svh);
  height: 18svh;
  transform: translateX(-50%);
  background: repeating-linear-gradient(rgb(255 226 170 / 0.95) 0 3px, transparent 3px 9px);
  -webkit-mask-image: radial-gradient(50% 100% at 50% 0, #000 20%, transparent);
  mask-image: radial-gradient(50% 100% at 50% 0, #000 20%, transparent);
}
.zj-moonpath { left: calc(14% + min(12vw, 8.5svh)); opacity: 0; background: repeating-linear-gradient(rgb(214 240 248 / 0.8) 0 2px, transparent 2px 9px); }
.zj-wave { --h: 14svh; }
@keyframes zj-swell { from { transform: translateY(-0.45svh); } to { transform: translateY(0.75svh); } }
.zj-w0 { bottom: calc(var(--base) - 8svh); opacity: 0.85; }
.zj-w1 { bottom: calc(var(--base) - 11svh); }
.zj-w2 { --h: 17svh; bottom: calc(var(--base) - 14svh); animation: zj-swell 4.6s ease-in-out infinite alternate; }
.zj-w3 { --h: 20svh; bottom: calc(var(--base) - 23svh); }
.zj-w4 { --h: 26svh; bottom: calc(var(--base) - 36svh); }
.zj-boat {
  position: absolute;
  left: calc(50% - var(--unit) / 2);
  bottom: calc(var(--base) - 1.500svh);
  width: var(--unit);
  transform-origin: 50% 82%;
  animation: zj-bob 5.4s ease-in-out infinite alternate;
  will-change: transform;
}
.zj-boat svg, .zj-car .zj-body { position: relative; display: block; width: 100%; }
@keyframes zj-bob {
  from { transform: translateY(-1.100svh) rotate(-2.4deg); }
  to { transform: translateY(0.9svh) rotate(2.2deg); }
}
.zj-mini .zj-boat { bottom: 12%; }
.zj-mini .zj-wave { --h: 70px; bottom: -14px; }
.zj-smoke { position: absolute; left: 33%; top: 18%; }
.zj-smoke i {
  position: absolute;
  width: calc(var(--unit) * 0.12);
  aspect-ratio: 1;
  border-radius: 50%;
  background: rgb(240 248 250 / 0.55);
  opacity: 0;
  animation: zj-go-smoke 4.2s linear infinite;
}
.zj-smoke i:nth-child(2) { animation-delay: -1.4s; }
.zj-smoke i:nth-child(3) { animation-delay: -2.8s; }
@keyframes zj-go-smoke {
  0% { opacity: 0; transform: translate(-50%, -30%) scale(0.35); }
  18% { opacity: 0.8; }
  100% { opacity: 0; transform: translate(-280%, -210%) scale(1.7); }
}
.zj-gulls { position: absolute; left: 22%; top: 25%; animation: zj-glide 19s ease-in-out infinite alternate; }
@keyframes zj-glide { from { transform: translate(-16vw, 3svh); } to { transform: translate(34vw, -5svh); } }
.zj-gull { position: absolute; width: 34px; animation: zj-flap 0.62s ease-in-out infinite alternate; }
.zj-gull:nth-child(2) { left: 46px; top: 26px; width: 25px; animation-duration: 0.54s; }
.zj-gull:nth-child(3) { left: -34px; top: 36px; width: 21px; animation-duration: 0.7s; }
.zj-gull svg { display: block; width: 100%; }
@keyframes zj-flap { from { transform: scaleY(1); } to { transform: scaleY(0.35) translateY(5px); } }
.zj-dolphin { position: absolute; right: 9%; bottom: calc(var(--base) - 1svh); width: min(19vw, 96px); opacity: 0; animation: zj-leap 13s 4s linear infinite; }
.zj-dolphin svg { display: block; width: 100%; }
@keyframes zj-leap {
  0% { opacity: 1; transform: translate(-90%, 60%) rotate(-48deg); }
  3% { transform: translate(-60%, -50%) rotate(-28deg); }
  6% { transform: translate(-15%, -100%) rotate(0deg); }
  9% { transform: translate(32%, -46%) rotate(32deg); }
  12% { opacity: 1; transform: translate(62%, 70%) rotate(54deg); }
  12.100%, 100% { opacity: 0; transform: translate(62%, 70%) rotate(54deg); }
}

/* Yo‘l */
.zj-city { --h: 25svh; bottom: calc(var(--base) + 3.500svh); }
.zj-side { --h: 19svh; bottom: calc(var(--base) + 3svh); }
.zj-road { position: absolute; inset: auto 0 0; height: calc(var(--base) + 4.200svh); background: linear-gradient(#e4f1f4 0 0.9svh, #49626c 0.9svh, #2a3f49 13svh, #1d3039); }
.zj-lane { --h: 1svh; bottom: calc(var(--base) - 6.500svh); opacity: 0.85; }
.zj-car { position: absolute; left: calc(47% - var(--unit) / 2); bottom: calc(var(--base) - 4svh); width: var(--unit); }
.zj-car .zj-body { animation: zj-go-shake 0.44s ease-in-out infinite alternate; }
@keyframes zj-go-shake { from { transform: translateY(0); } to { transform: translateY(1.1%); } }
.zj-wheel { position: absolute; left: 16.200%; bottom: 0.5%; width: 17.200%; animation: zj-go-wheel 0.55s linear infinite; will-change: transform; }
.zj-wheel + .zj-wheel { left: 67.700%; }
.zj-wheel svg { display: block; width: 100%; }
@keyframes zj-go-wheel { to { transform: rotate(360deg); } }
.zj-car::before { content: ""; position: absolute; inset: auto 2% -3%; height: 9%; border-radius: 50%; background: radial-gradient(closest-side, rgb(0 10 16 / 0.65), transparent); }
.zj-beam {
  position: absolute;
  left: 94%;
  top: 44%;
  width: 78%;
  height: 58%;
  clip-path: polygon(0 28%, 100% 0, 100% 100%, 0 46%);
  background: linear-gradient(90deg, rgb(255 244 200 / 0.72), rgb(255 244 200 / 0));
}
.zj-spray i { position: absolute; left: 8%; bottom: 2%; width: 7%; aspect-ratio: 1; border-radius: 50%; background: rgb(244 251 251 / 0.75); opacity: 0; animation: zj-go-spray 0.8s linear infinite; }
.zj-spray i:nth-child(2) { animation-delay: -0.27s; }
.zj-spray i:nth-child(3) { animation-delay: -0.54s; }
@keyframes zj-go-spray {
  0% { opacity: 0.8; transform: scale(0.3); }
  100% { opacity: 0; transform: translate(-330%, -90%) scale(1.5); }
}
.zj-bank { --h: 40svh; bottom: calc(var(--base) - 39svh); }
.zj-mini .zj-city { --h: 130px; bottom: 24%; }
.zj-mini .zj-road { height: 27%; background: linear-gradient(#e4f1f4 0 5px, #49626c 5px, #2a3f49); }
.zj-mini .zj-car { left: calc(50% - var(--unit) / 2); bottom: 9%; }

/* Boshqaruv */
.zj-top, .zj-panel { position: absolute; z-index: 2; left: 0; right: 0; transition: opacity 0.7s, transform 0.7s var(--ease); }
.zj-top { top: max(14px, env(safe-area-inset-top)); display: flex; gap: 10px; padding-inline: max(16px, env(safe-area-inset-left)); }
.zh .zj-change {
  display: flex;
  align-items: center;
  gap: 9px;
  height: 48px;
  margin-left: auto;
  padding: 0 20px 0 16px;
  border-radius: 24px;
  color: var(--ground);
  background: linear-gradient(#ffe3ca, var(--peach) 60%);
  font-weight: 600;
  white-space: nowrap;
}
.zj-panel { bottom: 0; width: min(100%, 560px); margin-inline: auto; padding: 0 24px max(24px, env(safe-area-inset-bottom)); }
.zj[data-idle="true"] :is(.zj-top, .zj-panel) { opacity: 0; pointer-events: none; }
.zj[data-idle="true"] .zj-panel { transform: translateY(26px); }
.zj-song { animation: zh-swap 0.6s var(--ease); }
.zh .zj-song h2 { font-size: clamp(1.8rem, 8vw, 2.6rem); font-weight: 800; }
.zj-song p { color: #d3e6e8; font-size: 1.06rem; }
.zj-panel .zh-seek { margin-top: 8px; color: var(--snow); }
.zj-keys { display: flex; align-items: center; justify-content: center; gap: 30px; margin-top: 4px; }
.zh .zj-keys .zh-play { width: 76px; height: 76px; }
.zh .zj-keys .zh-icon { width: 56px; height: 56px; }

/* Kartadagi "sayohatga qaytish" tugmasi */
.zh .zh-return {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: calc(100% - 28px);
  height: 54px;
  margin: 0 14px 14px;
  border-radius: 27px;
  color: var(--ground);
  background: linear-gradient(#ffe3ca, var(--peach) 60%);
  font-weight: 600;
  transition: transform 0.45s var(--spring);
}
.zh .zh-return:active { transform: scale(0.96); }

@media (max-height: 640px) and (orientation: portrait) { .zj-ask { gap: 12px; } .zj-mini { height: 21svh; } .zh .zj-options button { padding-bottom: 10px; } .zj-options b { margin-top: 7px; font-size: 1.25rem; } .zh .zj-plain { height: 40px; } .zh .zj-ask h2 { font-size: 1.6rem; } }
@media (max-width: 359px) { .zh .zj-change { padding: 0 14px 0 12px; font-size: 0.9rem; } .zj-panel { padding-inline: 16px; } }
@media (min-width: 900px) and (min-height: 501px) { .zj { --base: 33svh; --unit: min(46vw, 56svh, 680px); } .zj-panel { padding-bottom: 28px; } }
@media (orientation: landscape) and (max-height: 500px) {
  .zj { --base: 33svh; --unit: min(44vw, 68svh); }
  .zj-ask { gap: 10px; }
  .zh .zj-ask h2 { font-size: 1.6rem; }
  .zj-mini { height: 40svh; --unit: min(26vw, 40svh); }
  .zh .zj-options button { padding-bottom: 10px; }
  .zj-options b { margin-top: 6px; font-size: 1.2rem; }
  .zh .zj-plain { height: 40px; }
  .zj-panel { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; column-gap: 22px; width: min(100%, 860px); padding-bottom: 12px; }
  .zh .zj-song h2 { font-size: 1.3rem; }
  .zj-song p { font-size: 0.875rem; }
  .zj-panel .zh-seek, .zj-keys { margin-top: 0; }
  .zj-keys { gap: 8px; }
  .zh .zj-keys .zh-play { width: 58px; height: 58px; }
}

/* ---------- Ekran o‘lchamlari ---------- */
@media (max-width: 359px) {
  .zh { --edge: 14px; }
  .zh-write { font-size: 0.97rem; }
  .zh-body { gap: 60px; }
  .zh .zh-tile { padding-inline: 15px 8px; }
  .zh-box { background: var(--fill); }
  .zh-tile .zh-tile-note { max-width: 100%; }
  .zh-tile-note { font-size: 0.72rem; }
  .zh-deck { padding-left: 18px; gap: 0; }
  .zh .zh-deck .zh-play { width: 58px; height: 58px; }
}
@media (max-width: 599px) and (max-height: 600px) {
  .zh { --peaks: 270px; }
  .zh-sky { padding: 14px 20px 92px; }
}
@media (min-width: 600px) {
  .zh-sky { padding-bottom: 176px; }
  .zh-moon { width: min(48vw, 36svh, 440px); }
  .zh-intro { text-align: center; }
  .zh h1 { font-size: min(9.4vw, 8rem); }
  .zh h1 > span { display: inline-block; }
  .zh-bio, .zh-actions { justify-content: center; }
  .zh-video { --tall: min(64svh, 640px); }
  .zh-reel { gap: 24px; }
  .zh-yard .zh-nav { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px 16px; padding-inline: var(--edge); }
  .zh .zh-news { height: 300px; margin-bottom: 216px; font-size: 3rem; }
  .zh-yard-view > svg { height: 250px; }
  .zh-glow { bottom: 110px; }
  .zh .zh-yard .zh-fir { bottom: 130px; }
}
@media (min-width: 960px) {
  .zh-body { grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); align-items: center; gap: 96px 32px; padding-block: 72px 110px; }
  .zh h1 { font-size: min(7vw, 7.4rem); white-space: nowrap; }
  .zh-moon { width: min(40vw, 37svh, 440px); }
  .zh-sky { padding-bottom: 150px; }
  .zh .zh-news { grid-column: 1 / 4; height: 380px; margin-bottom: 70px; padding: 0 32px 28px 36px; font-size: 3.6rem; }
  .zh-summit > svg:last-child { width: 62px; }
  .zh .zh-yard .zh-fir { left: auto; right: max(calc(50% - 600px), 3%); bottom: 150px; height: 400px; }
  .zh-glow { left: auto; right: max(calc(50% - 680px), -40px); width: 520px; height: 460px; transform: none; }
  .zh .zh-tile { min-height: 164px; padding-left: 24px; }
  .zh-tile:nth-child(2) { grid-column: 1; }
  .zh-reel { -webkit-mask-image: linear-gradient(90deg, transparent, #000 12% 88%, transparent); mask-image: linear-gradient(90deg, transparent, #000 12% 88%, transparent); }
}
@media (min-width: 1500px) {
  .zh-sky { padding-bottom: 220px; }
  .zh-body { width: min(1400px, 100%); }
}
@media (orientation: landscape) and (max-height: 500px) {
  .zh-sky { padding: 16px 20px 46px; }
  .zh-moon { width: 36svh; }
  .zh-moon-hint { width: 36px; height: 36px; }
  .zh h1 { font-size: min(8.6vw, 15svh); }
  .zh-bio { margin-top: 8px; }
  .zh-actions { margin-top: 14px; }
  .zh-write, .zh-call { height: 46px; }
  .zh .zh-call { width: 46px; }
  .zh-intro { padding-bottom: 26px; }
  .zh-video { --tall: 62svh; }
  .zh-year > div:last-child { font-size: 46svh; }
  .zh .zh-wish { font-size: min(6.4vw, 15svh); }
  .zh-card { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); grid-template-rows: 1fr auto; max-width: 760px; }
  .zh-view { grid-row: 1 / 3; border-radius: 32px 0 0 32px; }
}

@media (prefers-reduced-motion: reduce) {
  .zh-snow, .zh-sky-snow, .zh-sparks, .zh-digit-old { display: none; }
  .zh *, .zh *::before, .zh *::after {
    animation: none !important;
    transition: none !important;
  }
}
`;

/* ==================== HOME ==================== */
export function Home() {
  const sky = useSnow();
  const video = useRef<HTMLVideoElement | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [links, linksSeen] = useSeen<HTMLElement>();
  const [phase, setPhase] = useState<"greet" | "leave" | "done">(NEW_YEAR && !greeted ? "greet" : "done");
  const greeting = phase === "greet";
  const state = greeting ? "off" : "on";

  // Tabrik o‘zi yo‘qoladi; ekranga bosish yoki sahifani surish uni darrov yopadi
  useEffect(() => {
    if (phase === "done") return;
    if (phase === "leave") {
      greeted = true;
      const end = window.setTimeout(() => setPhase("done"), 1300);
      return () => window.clearTimeout(end);
    }
    const leave = () => setPhase("leave");
    const onScroll = () => window.scrollY > 40 && leave();
    const timer = window.setTimeout(leave, GREETING_MS);
    window.addEventListener("pointerdown", leave);
    window.addEventListener("keydown", leave);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", leave);
      window.removeEventListener("keydown", leave);
      window.removeEventListener("scroll", onScroll);
    };
  }, [phase]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="zh">
      <style>{CSS}</style>
      <div ref={sky} className="zh-sky-snow" aria-hidden="true" />
      <FarSnow />
      <SnowGround />

      <main>
        <header className="zh-hero" data-greet={greeting}>
          <div className="zh-sky">
            <Scenery />
            <Portrait hidden={greeting} />
            {phase !== "done" && <YearDigits on={greeting} />}
          </div>

          <div className="zh-intro">
            <Lake />
            {phase !== "done" && <Wish on={greeting} />}
            <h1 data-state={state}>
              <span>
                Erkinov
                <SnowCap text />
              </span>{" "}
              <span>
                Ziyodullo
                <SnowCap text />
              </span>
            </h1>
            <div className="zh-bio">
              <p>Veb va mobil ilovalar yarataman</p>
              <Zap size={18} fill="currentColor" className="zh-zap" aria-hidden="true" />
              <span title="Nike">
                <SiNike size={24} />
              </span>
            </div>
            <div className="zh-actions" data-state={state}>
              <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" className="zh-write">
                <SnowCap max={13} />
                <Send size={20} /> Telegramda yozish
              </a>
              <a href={PHONE.url} className="zh-call" aria-label={`Qo‘ng‘iroq qilish: ${PHONE.label}`}>
                <SnowCap max={11} />
                <Phone size={22} />
              </a>
            </div>
          </div>
        </header>

        <div className="zh-body">
          <VideoPlayer video={video} audio={audio} />
          <MusicPlayer video={video} audio={audio} />
        </div>

        <div className="zh-yard">
          <Yard />
          <nav ref={links} aria-label="Havolalar" className="zh-nav" data-seen={linksSeen}>
            <Link to="/news" className="zh-news">
              <SnowCap max={16} />
              <Summit />
              <span>Men haqimda</span>
              <ArrowUpRight size={26} />
            </Link>
            {LINKS.map((l) => {
              const outside = l.url.startsWith("http");
              return (
                <a
                  key={l.name}
                  href={l.url}
                  className="zh-tile"
                  {...(outside && { target: "_blank", rel: "noopener noreferrer" })}
                >
                  <SnowCap max={14} />
                  <span className="zh-box" />
                  <span className="zh-lid" />
                  <Bow />
                  <l.icon size={26} strokeWidth={1.9} />
                  <span className="zh-tile-name">{l.name}</span>
                  <span className="zh-tile-note">{l.note}</span>
                </a>
              );
            })}
          </nav>
        </div>
      </main>
    </div>
  );
}

export default Home;
