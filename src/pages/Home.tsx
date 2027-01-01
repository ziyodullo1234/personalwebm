import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ChangeEvent, PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  FastForward,
  Github,
  Instagram,
  Maximize2,
  Pause,
  Phone,
  Play,
  Rewind,
  Send,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { SiNike } from "react-icons/si";

import video0 from "./video.mp4";
import video1 from "./video1.mp4";
import video2 from "./video2.mp4";
import video3 from "./video3.mp4";
import video4 from "./video4.mp4";
import video5 from "./video5.mp4";
import video6 from "./video6.mp4";

import photo from "./rasm2.jpg";

const VIDEOS = [video0, video1, video2, video3, video4, video5, video6];
// Usti va osti bo‘sh videolar: katta ekranda faqat o‘rtadagi tasvir ko‘rinadi (eni / bo‘yi)
const CUTS: (number | null)[] = [1.8, null, 1.8, null, null, null, null];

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
      if (document.hidden || root.querySelector('[data-big="true"]')) return; // katta ekranda qor dam oladi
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

/* Katta ekran ortidagi sakkiz qirrali girih naqshi */
const GIRIH = Array.from({ length: 6 }, (_, n) => 97 * 0.765 ** n)
  .flatMap((r, n) => {
    const at = (k: number, R = r) =>
      `${(Math.cos((k * Math.PI) / 8) * R).toFixed(2)} ${(Math.sin((k * Math.PI) / 8) * R).toFixed(2)}`;
    const squares = [0, 2].map((k) => `M${[0, 4, 8, 12].map((i) => at(k + i)).join("L")}Z`);
    const ring = `M${Array.from({ length: 8 }, (_, i) => `${at(i * 2)}L${at(i * 2 + 1, r * 0.54)}`).join("L")}Z`;
    return n % 2 ? squares : [...squares, ring];
  })
  .join("");

type Voice = { level: () => number; tone: (n: number) => number; stop: () => void };
const TONES = 40; // ovoz shuncha balandlikka ajratiladi, har biri bitta nur

/* Tilovat ovozining kuchi (0..1). Tovush yo‘liga tegmaydi: faqat nusxasini eshitadi.
   Brauzer nusxa bermasa (iPhone), nur sokin nafas oladi */
function listen(video: HTMLVideoElement): Voice {
  const calmly: Voice = {
    level: () => 0.34 + 0.2 * Math.sin(video.currentTime * 1.9) + 0.12 * Math.sin(video.currentTime * 4.3),
    tone: (n) => (0.24 + 0.2 * Math.sin(video.currentTime * 2.1 + n * 0.5)) * (0.7 + 0.3 * Math.sin(n * 1.7)),
    stop: () => {},
  };
  const source = video as HTMLVideoElement & { captureStream?: () => MediaStream };
  if (!source.captureStream) return calmly;
  try {
    const stream = source.captureStream();
    stream.getVideoTracks().forEach((track) => track.stop());
    const tracks = stream.getAudioTracks();
    if (!tracks.length) return calmly;
    const ctx = new AudioContext();
    const ear = ctx.createAnalyser();
    ear.fftSize = 512;
    ctx.createMediaStreamSource(new MediaStream(tracks)).connect(ear);
    const wave = new Uint8Array(ear.fftSize);
    const tones = new Uint8Array(ear.frequencyBinCount);
    return {
      level: () => {
        if (ctx.state !== "running") return calmly.level();
        ear.getByteTimeDomainData(wave);
        ear.getByteFrequencyData(tones);
        let sum = 0;
        for (const v of wave) sum += (v - 128) ** 2;
        return Math.min(Math.sqrt(sum / wave.length) / 34, 1);
      },
      tone: (n) => (ctx.state === "running" ? (tones[n + 1] / 255) ** 1.6 : calmly.tone(n)),
      stop: () => {
        tracks.forEach((track) => track.stop());
        ctx.close().catch(() => {});
      },
    };
  } catch {
    return calmly;
  }
}

/* Tinglash manzarasi: tungi osmon, masjid va fonuslar */
const onion = (x: number, y: number, r: number) =>
  `M${x - r} ${y}Q${x - r * 1.24} ${y - r * 0.9} ${x - r * 0.52} ${y - r * 1.3}Q${x - r * 0.1} ${y - r * 1.52} ${x} ${y - r * 1.95}Q${x + r * 0.1} ${y - r * 1.52} ${x + r * 0.52} ${y - r * 1.3}Q${x + r * 1.24} ${y - r * 0.9} ${x + r} ${y}Z`;
const ogive = (x: number, y: number, w: number, h: number) =>
  `M${x - w / 2} ${y}V${y - h * 0.56}Q${x - w / 2} ${y - h * 0.82} ${x} ${y - h}Q${x + w / 2} ${y - h * 0.82} ${x + w / 2} ${y - h * 0.56}V${y}Z`;
const minaret = (x: number, top: number, w: number) =>
  `M${x - w / 2} 300V${top + 44}h${-w * 0.28}v-7h${w * 0.28}L${x - w * 0.36} ${top + 20}H${x + w * 0.36}L${x + w / 2} ${top + 37}h${w * 0.28}v7h${-w * 0.28}V300Z${onion(x, top + 21, w * 0.36)}M${x - 1} ${top + 12}V${top - 12}h2V${top + 12}Z`;
const FAR_CITY = [
  ...[90, 250, 395, 1045, 1190, 1350].map(
    (x, i) => `${onion(x, 236, 34 + (i % 3) * 8)}M${x - 62} 300V232H${x + 62}V300Z`,
  ),
  ...[170, 330, 1110, 1270].map((x, i) => minaret(x, 120 + (i % 2) * 22, 15)),
].join("");
const MOSQUE = [
  "M470 300V206H970V300ZM590 206V172H850V206Z",
  onion(720, 174, 84),
  onion(566, 207, 36),
  onion(874, 207, 36),
  "M718 24V-8h4V24Z",
  minaret(486, 48, 26),
  minaret(954, 48, 26),
].join("");
const LIT = [
  ogive(720, 300, 62, 104),
  ...[612, 654, 786, 828].map((x) => ogive(x, 290, 26, 54)),
  ...[528, 568, 872, 912].map((x) => ogive(x, 290, 24, 48)),
  ...[640, 680, 760, 800].map((x) => ogive(x, 198, 13, 20)),
].join("");

const Lantern = () => (
  <svg viewBox="0 0 60 200" aria-hidden="true">
    <path stroke="#d9a75a" strokeWidth="1.600" d="M30 0V104" />
    <path fill="#b57c35" d="M24 104Q30 96 36 104L40 112H20Z" />
    <path fill="#e8bb6c" d="M14 126Q16 112 30 110T46 126Z" />
    <path fill="#ffe7ae" d="M13 127H47L50 150L42 174H18L10 150Z" />
    <path fill="#fff8df" d="M24 129H36L38 150L34 172H26L22 150Z" />
    <path
      fill="none"
      stroke="#a86f2e"
      strokeWidth="2.200"
      d="M13 127H47L50 150L42 174H18L10 150ZM22 127L20 150L25 174M38 127L40 150L35 174M10 150H50"
    />
    <path fill="#e8bb6c" d="M17 174H43L36 183H24Z" />
    <path stroke="#d9a75a" strokeWidth="2" strokeLinecap="round" d="M30 183V196M26 186V193M34 186V193" />
  </svg>
);

const LANTERNS = [0, 1, 2, 3];

function Night({ light }: { light: (n: number) => (el: HTMLElement | null) => void }) {
  return (
    <div className="zh-night" aria-hidden="true">
      {[0, 1, 2].map((n) => (
        <svg key={n} className="zh-twinkle" viewBox="0 0 400 300" preserveAspectRatio="xMidYMin slice">
          {Array.from({ length: 24 }, (_, i) => (
            <circle
              key={i}
              cx={noise(n * 50 + i + 3) * 400}
              cy={noise(n * 90 + i + 7) * 270}
              r={0.35 + noise(n + i * 3) * 0.75}
              fill={i % 4 ? "#eaf6ff" : "#ffe7ae"}
            />
          ))}
        </svg>
      ))}
      <span className="zh-meteor" />
      {[0, 1, 2].map((n) => (
        <span key={n} className="zh-dove" style={cssVars({ "--n": n })}>
          <svg viewBox="0 0 60 44">
            <path
              fill="#dcebee"
              d="M4 27Q14 21 26 22Q38 20 46 17Q50 14 53 17L58 19L53 21Q48 30 34 31Q20 32 12 29L2 33Z"
            />
          </svg>
          <svg className="zh-wing" viewBox="0 0 60 44">
            <path fill="#ffffff" d="M24 24Q18 10 6 2Q28 4 41 23Q33 28 24 24Z" />
          </svg>
        </span>
      ))}
      <svg className="zh-hilol" viewBox="0 0 100 100">
        <path fill="#ffe9b8" d="M62 8A44 44 0 1 0 92 66A36 36 0 1 1 62 8Z" />
      </svg>
      <div className="zh-mosque">
        <span ref={light(0)} className="zh-mosque-glow" />
        <svg viewBox="0 -20 1440 320" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="zh-g-mosque" x1="0" y1="0" x2="0" y2="300" gradientUnits="userSpaceOnUse">
              <stop stopColor="#2b8f98" />
              <stop offset=".7" stopColor="#0b333f" />
              <stop offset="1" stopColor="#041820" />
            </linearGradient>
            <linearGradient id="zh-g-lit-win" x1="0" y1="170" x2="0" y2="300" gradientUnits="userSpaceOnUse">
              <stop stopColor="#b9722f" />
              <stop offset=".55" stopColor="#f0b25c" />
              <stop offset="1" stopColor="#fff0c4" />
            </linearGradient>
          </defs>
          <path d={FAR_CITY} fill="#0d3a46" />
          <path d={MOSQUE} fill="url(#zh-g-mosque)" />
          <path fill="none" stroke="#ffdc9c" strokeWidth="2.400" strokeLinecap="round" d="M727 -14A8 8 0 1 1 718 -19" />
          <path d={LIT} fill="url(#zh-g-lit-win)" />
          <path
            fill="none"
            stroke="#061f29"
            strokeWidth="3"
            d={`${ogive(720, 300, 44, 86)}${ogive(720, 300, 24, 62)}`}
          />
        </svg>
        <span ref={light(1)} className="zh-mosque-lit">
          <svg viewBox="0 -20 1440 320" preserveAspectRatio="xMidYMax slice">
            <path d={LIT} fill="#ffe3a4" />
          </svg>
        </span>
      </div>
      {LANTERNS.map((n) => (
        <div key={n} className="zh-fonus">
          <span ref={light(n + 2)} />
          <Lantern />
        </div>
      ))}
    </div>
  );
}

/* Oltin nur zarralari: sekin ko‘tariladi, ovoz kuchaysa yorishib tezlashadi */
function motes(canvas: HTMLCanvasElement, keepOff: () => [DOMRect | undefined, DOMRect | undefined]) {
  const ctx = canvas.getContext("2d");
  const k = Math.min(window.devicePixelRatio || 1, 1.5);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = w * k;
  canvas.height = h * k;
  const dot = document.createElement("canvas");
  dot.width = dot.height = 48;
  const pen = dot.getContext("2d");
  if (!ctx || !pen) return null;
  const shine = pen.createRadialGradient(24, 24, 0, 24, 24, 24);
  shine.addColorStop(0, "rgb(255 250 228)");
  shine.addColorStop(0.16, "rgb(255 226 150 / 0.9)");
  shine.addColorStop(0.45, "rgb(255 196 104 / 0.22)");
  shine.addColorStop(1, "rgb(255 190 100 / 0)");
  pen.fillStyle = shine;
  pen.fillRect(0, 0, 48, 48);
  const count = Math.round(Math.min(Math.max((w * h) / 7500, 34), 90));
  const all = Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    near: 0.3 + Math.random() ** 2 * 0.9,
    seed: Math.random() * 7,
  }));
  let [video, words] = keepOff();
  const rays = new Float32Array(TONES);
  let calmIn = 0;
  const sparks: { x: number; y: number; vx: number; vy: number; life: number; size: number }[] = [];
  // Video chetidagi nuqta: t 0..1 bo‘ylab aylanadi, n — tashqariga yo‘nalish
  const edge = (r: DOMRect, t: number) => {
    let d = t * 2 * (r.width + r.height);
    if (d < r.width) return { x: r.left + d, y: r.top, nx: 0, ny: -1 };
    d -= r.width;
    if (d < r.height) return { x: r.right, y: r.top + d, nx: 1, ny: 0 };
    d -= r.height;
    if (d < r.width) return { x: r.right - d, y: r.bottom, nx: 0, ny: 1 };
    return { x: r.left, y: r.bottom - (d - r.width), nx: -1, ny: 0 };
  };
  const burst = (count: number) => {
    if (!video || sparks.length > 90) return;
    for (let i = 0; i < count; i++) {
      const p = edge(video, Math.random());
      const push = 30 + Math.random() * 110;
      const side = (Math.random() - 0.5) * 70;
      sparks.push({
        x: p.x,
        y: p.y,
        vx: p.nx * push + p.ny * side,
        vy: p.ny * push + p.nx * side,
        life: 1,
        size: 7 + Math.random() * 14,
      });
    }
  };
  // Nur toji: ovozning har bir balandligi video atrofida alohida nur bo‘lib uzayadi
  const crown = (dt: number, level: number, tone: (n: number) => number) => {
    if (!video) return;
    for (let n = 0; n < TONES; n++) {
      const now = tone(n);
      rays[n] += (now - rays[n]) * (1 - Math.exp(-dt * (now > rays[n] ? 16 : 5)));
    }
    const round = 30;
    const gap = 9;
    const limit = 34;
    calmIn = Math.min(1, calmIn + dt / 0.9);
    ctx.beginPath();
    const ray = (x: number, y: number, nx: number, ny: number, from: number) => {
      const long = 2 + rays[Math.min(TONES - 1, Math.floor(from * TONES))] * limit;
      ctx.moveTo(x + nx * gap, y + ny * gap);
      ctx.lineTo(x + nx * (gap + long), y + ny * (gap + long));
    };
    const flat = video.width / 2 - round;
    for (let d = 5; d < flat; d += 10) {
      for (const side of [-1, 1]) {
        const x = video.left + video.width / 2 + side * d;
        ray(x, video.top, 0, -1, d / flat);
        if (!words) ray(x, video.bottom, 0, 1, d / flat);
      }
    }
    const tall = video.height / 2 - round;
    for (let d = 5; d < tall; d += 10) {
      for (const side of [-1, 1]) {
        const y = video.top + video.height / 2 + side * d;
        ray(video.left, y, -1, 0, d / tall);
        ray(video.right, y, 1, 0, d / tall);
      }
    }
    ctx.lineCap = "round";
    ctx.strokeStyle = "#ffeabf";
    ctx.lineWidth = 2.5;
    ctx.globalAlpha = (0.4 + level * 0.6) * calmIn;
    ctx.stroke();
  };
  let tick = 0;
  const within = (r: DOMRect | undefined, x: number, y: number, gap: number) =>
    r && x > r.left - gap && x < r.right + gap && y > r.top - gap && y < r.bottom + gap;
  const draw = (now: number, dt: number, level: number, tone: ((n: number) => number) | null, settled: boolean) => {
    if (tick++ % 8 === 0) [video, words] = keepOff();
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (settled) crown(dt, level, tone ?? (() => 0));
    else calmIn = 0;
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.life -= dt / 1.7;
      if (s.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      const slow = Math.exp(-dt * 1.8);
      s.vx *= slow;
      s.vy = s.vy * slow - 16 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (within(words, s.x, s.y, 8)) continue;
      ctx.globalAlpha = Math.min(1, s.life * 1.6);
      ctx.drawImage(dot, s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
    }
    for (const m of all) {
      m.y -= (7 + level * 46) * m.near * dt;
      m.x += Math.sin(now / 1900 + m.seed) * 9 * m.near * dt;
      if (m.y < -20) {
        m.y = h + 20;
        m.x = Math.random() * w;
      }
      if (within(words, m.x, m.y, 8)) continue; // oyat ustiga nuqta tushmasin
      const fade = Math.min(1, m.y / (h * 0.25), (h + 20 - m.y) / 120);
      const twinkle = 0.55 + 0.45 * Math.sin(now / 900 + m.seed * 5);
      ctx.globalAlpha = Math.max(0, fade * twinkle * (0.45 + level * 0.55) * (within(video, m.x, m.y, 0) ? 0.3 : 1));
      const size = (9 + 17 * m.near) * (1 + level * 0.5);
      ctx.drawImage(dot, m.x - size / 2, m.y - size / 2, size, size);
    }
  };
  return { draw, burst };
}

/* ==================== VIDEO (3D karusel) ==================== */
/* Bosilganda video katta ekranda ochiladi. U yerda: bir bosish — to‘xtatish, ikki marta bosish — 5 soniya, bosib turish — 2 barobar tezlik */
const JUMP = 5;

function VideoPlayer() {
  const video = useRef<HTMLVideoElement | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const halo = useRef<HTMLSpanElement>(null);
  const girih = useRef<HTMLSpanElement>(null);
  const waves = useRef<(HTMLSpanElement | null)[]>([]);
  const was = useRef<DOMRect | null>(null); // video katta ekrandan oldin turgan joy
  const [big, setBig] = useState(false);
  const [rest, setRest] = useState(false); // tinglayotganda tugmalar yashirinadi
  const woke = useRef(false); // shu bosish tugmalarni qaytardi, videoni to‘xtatmaydi
  const voice = useRef<Voice | null>(null);
  const dust = useRef<HTMLCanvasElement>(null);
  const ayat = useRef<HTMLDivElement>(null);
  const lights = useRef<(HTMLElement | null)[]>([]);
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
      const cut = CUTS[index];
      const tall = cut ? v.videoWidth / cut : v.videoHeight;
      ctx.drawImage(v, 0, (v.videoHeight - tall) / 2, v.videoWidth, tall, 0, 0, 12, 16);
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

  const open = () => {
    const v = video.current;
    if (!v) return;
    was.current = v.getBoundingClientRect();
    stopped.current = false;
    v.muted = false;
    v.play().catch(() => {});
    const hold = section.current?.parentElement;
    if (hold) hold.style.minHeight = `${hold.offsetHeight}px`;
    setBig(true);
    if (!calm()) navigator.vibrate?.([22, 50, 14]);
  };

  // Butun bo‘lim eng ustki qatlamga chiqadi: video qayta yuklanmaydi, ovoz uzilmaydi
  useLayoutEffect(() => {
    const box = section.current;
    const v = items.current[index];
    const slide = v?.closest<HTMLElement>(".zh-slide");
    if (!big || !box || !v || !slide || !reel.current) return;
    const hold = box.parentElement;
    const line = reel.current;
    const centre = () =>
      line.scrollTo({ left: slide.offsetLeft + slide.offsetWidth / 2 - line.clientWidth / 2, behavior: "instant" });
    if (box.showPopover) {
      box.setAttribute("popover", "auto");
      box.showPopover();
    }
    const onToggle = (e: Event) => (e as ToggleEvent).newState === "closed" && setBig(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setBig(false);
    box.addEventListener("toggle", onToggle);
    window.addEventListener("keydown", onKey);
    centre();
    box.querySelector<HTMLElement>(".zh-shut")?.focus({ preventScroll: true });

    const from = was.current;
    const to = v.getBoundingClientRect();
    if (from && to.width && !calm()) {
      const dx = from.left + from.width / 2 - to.left - to.width / 2;
      const dy = from.top + from.height / 2 - to.top - to.height / 2;
      line.animate(
        [{ transform: `translate(${dx}px, ${dy}px) scale(${from.width / to.width})` }, { transform: "none" }],
        { duration: 620, easing: EASE },
      );
      // Ochilganda ekran bir titrab, tinchiydi
      const quake = Array.from({ length: 13 }, (_, i) => {
        const force = 4 * (1 - i / 12) ** 1.6;
        const side = i % 2 ? 1 : -1;
        return {
          transform: `translate(${side * force}px, ${side * force * -0.5}px) rotate(${side * force * 0.07}deg)`,
        };
      });
      box.querySelector(".zh-stage")?.animate(quake, { duration: 760, delay: 260 });
      waves.current.forEach((ring, i) =>
        ring?.animate(
          [
            { transform: "scale(0.5)", opacity: 0.9 },
            { transform: "scale(2.1)", opacity: 0 },
          ],
          { duration: 1300, delay: 240 + i * 170, easing: "ease-out" },
        ),
      );
    }
    return () => {
      box.removeEventListener("toggle", onToggle);
      window.removeEventListener("keydown", onKey);
      if (box.hasAttribute("popover")) {
        if (box.matches(":popover-open")) box.hidePopover();
        box.removeAttribute("popover");
      }
      hold?.style.removeProperty("min-height");
      requestAnimationFrame(() => {
        const now = video.current?.closest<HTMLElement>(".zh-slide");
        if (now)
          line.scrollTo({ left: now.offsetLeft + now.offsetWidth / 2 - line.clientWidth / 2, behavior: "instant" });
      });
    };
    // Katta ekranda keyingi videoga o‘tilganda qayta ochilmasin
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [big]);

  // Tilovat ovozini tinglash
  useEffect(() => {
    const v = items.current[index];
    if (!big || !playing || !v || calm()) return;
    const ear = listen(v);
    voice.current = ear;
    return () => {
      voice.current = null;
      ear.stop();
    };
  }, [big, playing, index]);

  // Nur, fonuslar, zarralar va video tilovat bilan birga sokin nafas oladi
  useEffect(() => {
    if (!big || calm()) return;
    let raf = 0;
    let level = 0;
    let slow = 0;
    let last = 0;
    let before = 0;
    let ring = 0;
    let drift: ReturnType<typeof motes> = null;
    let shown: HTMLVideoElement | null = null;
    let arrive = 0;
    const prepare = () => {
      drift =
        dust.current &&
        motes(dust.current, () => [video.current?.getBoundingClientRect(), ayat.current?.getBoundingClientRect()]);
    };
    prepare();
    window.addEventListener("resize", prepare);
    const step = (now: number) => {
      const dt = Math.min((now - (before || now)) / 1000, 0.05);
      before = now;
      const loud = voice.current ? (video.current?.muted ? 0.3 : voice.current.level()) : 0.08;
      // Kadr chastotasi 60 yoki 120 bo‘lsa ham harakat bir xil
      level += (loud - level) * (1 - Math.exp(-dt * (loud > level ? 7 : 1.8)));
      slow += (level - slow) * (1 - Math.exp(-dt * 0.9));
      if (halo.current) {
        halo.current.style.transform = `scale(${(0.88 + level * 0.26).toFixed(3)})`;
        halo.current.style.opacity = (0.22 + level * 0.5).toFixed(3);
      }
      if (girih.current) girih.current.style.opacity = (0.08 + level * 0.3).toFixed(3);
      lights.current.forEach((el, n) => {
        if (el) el.style.opacity = (0.28 + level * 0.72 * (0.8 + 0.2 * Math.sin(now / 700 + n * 2))).toFixed(3);
      });
      if (stage.current) {
        const float = Math.sin(now / 2600) * 3;
        stage.current.style.transform = `translateY(${float.toFixed(2)}px) scale(${(1 + slow * 0.022).toFixed(4)})`;
      }
      // Yangi video o‘rniga kelganda atrofidan uchqun sochiladi
      if (shown !== video.current) {
        shown = video.current;
        arrive = now + 850;
      }
      if (arrive && now > arrive) {
        arrive = 0;
        drift?.burst(60);
      }
      const ear = voice.current;
      const tone = ear && (video.current?.muted ? (n: number) => 0.16 + 0.1 * Math.sin(now / 600 + n) : ear.tone);
      drift?.draw(now, dt, level, tone, !arrive);
      if (voice.current && level > slow + 0.08 && now - last > 1700) {
        last = now;
        ring = (ring + 1) % 3;
        drift?.burst(12);
        waves.current[ring]?.animate(
          [
            { transform: "scale(0.6)", opacity: 0.12 + level * 0.3 },
            { transform: "scale(2)", opacity: 0 },
          ],
          { duration: 4200, easing: "cubic-bezier(0.2, 0.6, 0.4, 1)" },
        );
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", prepare);
      stage.current?.style.removeProperty("transform");
    };
  }, [big]);

  // To‘rt soniya tegilmasa, tugmalar yashirinadi va faqat tilovat qoladi
  useEffect(() => {
    const box = section.current;
    setRest(false);
    if (!big || !playing || !box) return;
    let timer = 0;
    let hidden = false;
    const wake = (e?: Event) => {
      if (e?.type === "pointerdown") woke.current = hidden;
      if (hidden) setRest(false);
      hidden = false;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        hidden = true;
        setRest(true);
      }, 4000);
    };
    const names = ["pointerdown", "pointermove", "keydown"];
    names.forEach((name) => window.addEventListener(name, wake, true));
    wake();
    return () => {
      window.clearTimeout(timer);
      names.forEach((name) => window.removeEventListener(name, wake, true));
    };
  }, [big, playing, section]);

  const onTap = (i: number, x: number, at: number, box: DOMRect) => {
    if (i !== index) return goTo(i);
    const t = tap.current;
    if (t.held) return;
    if (!big) return open();
    if (woke.current) {
      woke.current = false;
      return;
    }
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
    <div className="zh-hold">
      <section
        ref={section}
        aria-label="Video"
        className="zh-video"
        data-seen={seen}
        data-big={big}
        data-rest={big && rest}
      >
        {big && (
          <button type="button" className="zh-shut" onClick={() => setBig(false)} aria-label="Katta ekranni yopish">
            <X size={24} />
          </button>
        )}
        {big && (
          <Night
            light={(n) => (el) => {
              lights.current[n] = el;
            }}
          />
        )}
        <div ref={stage} className="zh-stage">
          {big && (
            <div className="zh-nur" aria-hidden="true">
              <span ref={halo} className="zh-halo" />
              <span ref={girih} className="zh-girih">
                <svg viewBox="-100 -100 200 200">
                  <path d={GIRIH} fill="none" stroke="#ffdc9c" strokeWidth="0.3" />
                </svg>
              </span>
              {[0, 1, 2].map((n) => (
                <span
                  key={n}
                  ref={(el) => {
                    waves.current[n] = el;
                  }}
                  className="zh-wave"
                />
              ))}
            </div>
          )}
          <canvas ref={glow} width={12} height={16} className="zh-glow" aria-hidden="true" />
          <div ref={reel} className="zh-reel" onScroll={onScroll} onTouchMove={onSwipe} onWheel={onSwipe}>
            {VIDEOS.map((src, i) => (
              <div
                key={i}
                className="zh-slide"
                data-cut={CUTS[i] !== null}
                style={CUTS[i] ? cssVars({ "--cut": CUTS[i] }) : undefined}
                data-active={i === index}
                data-playing={i === index && playing}
              >
                <span className="zh-ring" aria-hidden="true">
                  <i />
                </span>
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

        {big && <canvas ref={dust} className="zh-motes" aria-hidden="true" />}
        {big && CUTS[index] !== null && (
          <div ref={ayat} className="zh-ayat">
            <p lang="ar" dir="rtl">
              أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ
            </p>
            <p>Ogoh bo‘ling, Allohni zikr qilish bilan qalblar orom olur.</p>
            <p>Ra’d surasi, 28-oyat</p>
          </div>
        )}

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
            <button
              type="button"
              onClick={big ? fullscreen : open}
              aria-label="Videoni katta ekranda ochish"
              className="zh-icon"
            >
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
        <p className="zh-credit">
          <BookOpen size={20} aria-hidden="true" />
          <span>
            <b>Taniqli qorilar tilovati.</b> Videolar ochiq manbalardan olingan, huquqlari o‘z egalariga tegishli.
          </span>
        </p>
      </section>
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
      <span className="zh-hearth" />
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
.zh-hold { min-width: 0; }
.zh-video {
  --tall: min(64svh, 600px);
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
.zh .zh-seek-bar:has(input:focus-visible) { outline: 3px solid var(--snow); outline-offset: 3px; border-radius: 10px; }


/* ---------- Katta ekran ---------- */
html:has(.zh-video[data-big="true"]) { overflow: hidden; }
.zh-video[data-big="true"] {
  --tall: calc(100svh - 168px - env(safe-area-inset-top) - env(safe-area-inset-bottom));
  position: fixed;
  z-index: 40;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: 100%;
  height: 100%;
  max-width: none;
  max-height: none;
  margin: 0;
  padding: env(safe-area-inset-top) 0 env(safe-area-inset-bottom);
  border: 0;
  overflow: hidden;
  color: var(--snow);
  background: radial-gradient(120% 70% at 50% 42%, #12404c, #07202a 62%, #04151c);
}
[data-big="true"] .zh-stage { will-change: transform; }
[data-big="true"] .zh-reel { height: var(--tall); padding-top: 0; }
[data-big="true"] .zh-slide { --wide: min(var(--tall) * var(--ratio), 94cqw); opacity: 0.25; }
[data-big="true"] .zh-slide[data-active="true"] { opacity: 1; }
[data-big="true"] .zh-slide .zh-cap, [data-big="true"] .zh-steps { display: none; }
.zh .zh-video[data-big="true"] .zh-remote { flex: none; margin-top: 16px; padding-bottom: 12px; }
.zh .zh-shut {
  position: absolute;
  z-index: 6;
  top: calc(14px + env(safe-area-inset-top));
  right: 14px;
  display: grid;
  place-items: center;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  color: var(--ground);
  background: var(--snow);
  box-shadow: 0 10px 22px -8px rgb(0 8 14 / 0.9);
}
@media (min-width: 600px) { .zh-video[data-big="true"] { --tall: calc(100svh - 204px); } }
@media (orientation: landscape) and (max-height: 500px) {
  .zh .zh-video[data-big="true"] { --tall: calc(100svh - 20px); flex-direction: row; align-items: center; padding-inline: env(safe-area-inset-left) max(16px, env(safe-area-inset-right)); }
  [data-big="true"] .zh-stage { flex: 1; min-width: 0; container-type: inline-size; }
  .zh .zh-video[data-big="true"] .zh-remote { width: 300px; margin: 60px 0 0; }
}
.zh-nur { position: absolute; left: 50%; top: 50%; width: 0; height: 0; pointer-events: none; }
.zh-nur > * { position: absolute; width: var(--d); height: var(--d); left: calc(var(--d) / -2); top: calc(var(--d) / -2); border-radius: 50%; }
.zh-halo { --d: max(150vw, 120svh); background: radial-gradient(closest-side, rgb(255 205 120 / 0.55), rgb(255 190 110 / 0.16) 52%, transparent); opacity: 0.4; will-change: transform, opacity; }
.zh-girih { --d: max(128vw, 118svh); opacity: 0.3; will-change: opacity; }
.zh .zh-girih svg { display: block; width: 100%; height: 100%; animation: zh-spin 160s linear infinite; }
@keyframes zh-spin { to { transform: rotate(360deg); } }
.zh-wave { --d: max(70vw, 76svh); border: 2px solid #ffdc9c; opacity: 0; will-change: transform, opacity; }

/* ---------- Tinglash manzarasi ---------- */
@font-face {
  font-family: "Amiri";
  font-weight: 400;
  font-display: swap;
  src: url("https://fonts.gstatic.com/s/amiri/v30/J7aRnpd8CGxBHpUrtLMA7w.woff2") format("woff2");
  unicode-range: U+0600-06FF, U+200C-200E, U+FB50-FDFF, U+FE70-FEFC;
}
.zh-night { position: absolute; inset: 0; overflow: hidden; pointer-events: none; animation: zh-dusk 1.1s ease-out both; }
@keyframes zh-dusk { from { opacity: 0; } }
.zh-night svg { display: block; }
.zh .zh-twinkle { position: absolute; inset: 0; width: 100%; height: 52%; animation: zh-twinkle 5s ease-in-out infinite alternate; }
.zh .zh-twinkle:nth-child(2) { animation-duration: 7s; animation-delay: -3s; }
.zh .zh-twinkle:nth-child(3) { animation-duration: 9s; animation-delay: -6s; }
@keyframes zh-twinkle { from { opacity: 0.25; } to { opacity: 1; } }
.zh-hilol { position: absolute; top: calc(6% + env(safe-area-inset-top)); left: 50%; width: clamp(46px, 11svh, 92px); margin-left: clamp(-46px, -5.5svh, -23px); transform: rotate(-14deg); filter: drop-shadow(0 0 20px rgb(255 226 160 / 0.6)); }
.zh-mosque { position: absolute; inset: auto 0 0; height: clamp(190px, 36svh, 360px); }
.zh-mosque svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.zh-mosque-lit { position: absolute; inset: 0; opacity: 0.3; will-change: opacity; }
.zh-mosque-glow { position: absolute; left: 50%; bottom: -30%; width: max(150%, 900px); height: 170%; transform: translateX(-50%); background: radial-gradient(closest-side, rgb(255 200 116 / 0.5), rgb(255 190 110 / 0.14) 55%, transparent); opacity: 0.4; will-change: opacity; }
.zh-fonus { position: absolute; top: -8px; left: 5%; width: clamp(44px, 12svmin, 74px); transform-origin: 50% 0; animation: zh-sway 6.5s ease-in-out infinite alternate; }
.zh-fonus + .zh-fonus { left: 21%; width: clamp(34px, 8.6svmin, 54px); animation-duration: 5.3s; animation-delay: -2s; }
.zh-fonus + .zh-fonus + .zh-fonus { left: 72%; animation-duration: 6s; animation-delay: -4s; }
.zh-fonus + .zh-fonus + .zh-fonus + .zh-fonus { left: 86%; width: clamp(44px, 12svmin, 74px); animation-duration: 7.4s; animation-delay: -1s; }
.zh-fonus > span { position: absolute; left: -110%; right: -110%; bottom: -24%; aspect-ratio: 1; background: radial-gradient(closest-side, rgb(255 212 130 / 0.75), rgb(255 190 100 / 0.18) 50%, transparent); opacity: 0.5; will-change: opacity; }
.zh-fonus svg { position: relative; width: 100%; height: auto; }
@keyframes zh-sway { from { transform: rotate(-4.5deg); } to { transform: rotate(4.5deg); } }
.zh-halo { --d: max(118vw, 84svh); }
.zh-girih { -webkit-mask-image: radial-gradient(closest-side, #000 30%, transparent 88%); mask-image: radial-gradient(closest-side, #000 30%, transparent 88%); }
[data-big="true"] .zh-slide:not([data-active="true"]) { opacity: 0.1; }
.zh-motes { position: absolute; z-index: 2; inset: 0; width: 100%; height: 100%; pointer-events: none; }
[data-big="true"] .zh-stage { z-index: 1; }
/* Yozuvli chetlari bo‘sh videolarda faqat tasvirning o‘zi qoladi, bo‘sh joyga manzara chiqadi */
[data-big="true"] .zh-slide { --shape: var(--cut, var(--ratio)); aspect-ratio: var(--shape); }
[data-big="true"] .zh-slide[data-cut="true"] { --wide: min(var(--tall) * var(--room) * var(--shape), 94cqw); }
.zh-video[data-big="true"] { --room: 0.58; --cutw: min(var(--tall) * var(--room) * 1.8, 94vw); }
.zh-ayat {
  position: absolute;
  z-index: 3;
  top: calc(env(safe-area-inset-top) + var(--tall) / 2 + var(--cutw) / 3.6 + 30px);
  left: 50%;
  width: min(92vw, 720px);
  transform: translateX(-50%);
  text-align: center;
  pointer-events: none;
  animation: zh-dusk 1.6s 0.5s ease-out both;
}
.zh .zh-ayat p { margin: 0; text-wrap: balance; }
.zh .zh-ayat [lang="ar"] { color: #ffe3ae; font-family: "Amiri", "Noto Naskh Arabic", "Geeza Pro", serif; font-size: clamp(1.45rem, min(7.6vw, 4.6svh), 2.5rem); line-height: 1.7; text-shadow: 0 2px 14px rgb(4 21 28 / 0.8); }
.zh-ayat p + p { font-size: clamp(0.94rem, 2svh, 1.16rem); font-weight: 500; line-height: 1.4; text-shadow: 0 1px 10px rgb(4 21 28 / 0.9); }
.zh .zh-ayat p + p + p { margin-top: 3px; color: var(--mist); font-size: 0.82rem; }
/* Tinglayotganda tugmalar chekinadi, tegilsa qaytadi */
.zh .zh-video[data-big="true"] :is(.zh-remote, .zh-shut) { z-index: 6; transition: opacity 0.5s, transform 0.7s var(--ease), visibility 0s; }
.zh .zh-video[data-big="true"][data-rest="true"] :is(.zh-remote, .zh-shut) { visibility: hidden; opacity: 0; transition: opacity 0.9s, transform 0.9s var(--ease), visibility 0s 0.9s; }
.zh .zh-video[data-big="true"][data-rest="true"] .zh-remote { transform: translateY(26px); }
/* Manba */
.zh .zh-credit { display: flex; gap: 12px; align-items: flex-start; width: min(100% - var(--edge) * 2, 430px); margin: 20px auto 0; color: var(--mist); font-size: 0.95rem; line-height: 1.45; text-wrap: pretty; }
.zh-credit svg { flex: none; margin-top: 1px; color: #ffdc9c; }
.zh-credit b { color: var(--snow); font-weight: 600; }
.zh-video[data-big="true"] .zh-credit { display: none; }
/* Ijro etilayotgan video hoshiyasida oltin nur aylanadi */
.zh-ring { position: absolute; inset: -3px; border-radius: 31px; overflow: hidden; opacity: 0; transition: opacity 0.9s; pointer-events: none; }
.zh-slide[data-playing="true"] .zh-ring { opacity: 1; }
.zh-ring i { position: absolute; top: 50%; left: 50%; width: max(160%, 92svh); aspect-ratio: 1; margin: calc(max(160%, 92svh) / -2) 0 0 calc(max(160%, 92svh) / -2); background: conic-gradient(rgb(255 220 156 / 0.18), transparent 12% 24%, rgb(255 196 104 / 0.85) 44%, #fff6dc 49%, rgb(255 220 156 / 0.18) 50%, transparent 62% 74%, rgb(255 196 104 / 0.85) 94%, #fff6dc 99%, rgb(255 220 156 / 0.18)); }
.zh-slide[data-playing="true"] .zh-ring i { animation: zh-orbit 7s linear infinite; }
@keyframes zh-orbit { to { transform: rotate(1turn); } }
/* Kaptarlar va uchar yulduz */
.zh-dove { position: absolute; top: calc(19% + var(--n) * 3.4%); left: -70px; width: calc(40px - var(--n) * 7px); opacity: 0.92; animation: zh-dove 30s linear calc(2.5s + var(--n) * 0.9s) infinite both; }
.zh-dove svg { position: absolute; top: 0; left: 0; width: 100%; height: auto; }
@keyframes zh-dove { 0% { transform: translate(0, 30px); } 14% { transform: translate(38vw, -12px); } 24% { transform: translate(68vw, 8px); } 38%, 100% { transform: translate(calc(100vw + 150px), -50px); } }
.zh-wing { transform-origin: 50% 57%; animation: zh-flap 0.42s ease-in-out calc(var(--n) * -0.15s) infinite alternate; }
@keyframes zh-flap { from { transform: scaleY(1); } to { transform: scaleY(-0.5); } }
.zh-meteor { position: absolute; top: 5%; left: 78%; width: 130px; height: 2px; border-radius: 2px; background: linear-gradient(90deg, #fff, rgb(255 236 190 / 0.5) 30%, transparent); opacity: 0; animation: zh-meteor 13s ease-in 4s infinite; }
@keyframes zh-meteor { 0% { opacity: 0; transform: rotate(-28deg) translateX(0); } 2% { opacity: 1; } 8%, 100% { opacity: 0; transform: rotate(-28deg) translateX(-460px); } }
/* Ijro paytida video atrofidagi oltin nur sokin nafas oladi */
.zh-slide::before { content: ""; position: absolute; inset: -40px; border-radius: 68px; background: radial-gradient(closest-side, rgb(255 205 124 / 0.75) 70%, transparent); opacity: 0; transition: opacity 1.2s; pointer-events: none; }
.zh-slide[data-playing="true"]::before { opacity: 0.35; animation: zh-orom 7s ease-in-out infinite alternate; }
@keyframes zh-orom { from { opacity: 0.16; transform: scale(0.97); } to { opacity: 0.5; transform: scale(1.03); } }
@media (max-width: 599px) { .zh-fonus { left: 2%; } .zh-fonus + .zh-fonus { left: 20%; } .zh-fonus + .zh-fonus + .zh-fonus { left: 68%; } .zh-fonus + .zh-fonus + .zh-fonus + .zh-fonus { left: 84%; } }
@media (orientation: landscape) and (max-height: 500px) {
  .zh-video[data-big="true"] { --room: 0.9; }
  .zh-ayat { display: none; }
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
.zh-hearth { position: absolute; left: 50%; bottom: 250px; width: 420px; height: 300px; transform: translateX(-50%); background: radial-gradient(closest-side, rgb(255 217 143 / 0.4), transparent); }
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

.zh-remote {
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

/* ---------- Tugma va kartalar ---------- */
.zh .zh-write, .zh .zh-call {
  box-shadow: inset 0 1.5px 0 rgb(255 255 255 / 0.55), inset 0 -10px 18px -10px rgb(150 40 20 / 0.35), 0 16px 30px -14px rgb(0 8 14 / 0.9);
}
.zh .zh-call { background: linear-gradient(#ffe3ca, var(--peach) 60%); }
/* ---------- Ekran o‘lchamlari ---------- */
@media (max-width: 359px) {
  .zh { --edge: 14px; }
  .zh-write { font-size: 0.97rem; }
  .zh-body { gap: 60px; }
  .zh .zh-tile { padding-inline: 15px 8px; }
  .zh-box { background: var(--fill); }
  .zh-tile .zh-tile-note { max-width: 100%; }
  .zh-tile-note { font-size: 0.72rem; }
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
  .zh-hearth { bottom: 110px; }
  .zh .zh-yard .zh-fir { bottom: 130px; }
}
@media (min-width: 960px) {
  .zh-body { padding-block: 72px 110px; }
  .zh h1 { font-size: min(7vw, 7.4rem); white-space: nowrap; }
  .zh-moon { width: min(40vw, 37svh, 440px); }
  .zh-sky { padding-bottom: 150px; }
  .zh .zh-news { grid-column: 1 / 4; height: 380px; margin-bottom: 70px; padding: 0 32px 28px 36px; font-size: 3.6rem; }
  .zh-summit > svg:last-child { width: 62px; }
  .zh .zh-yard .zh-fir { left: auto; right: max(calc(50% - 600px), 3%); bottom: 150px; height: 400px; }
  .zh-hearth { left: auto; right: max(calc(50% - 680px), -40px); width: 520px; height: 460px; transform: none; }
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
          <VideoPlayer />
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
