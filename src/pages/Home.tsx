import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CSSProperties, ChangeEvent, PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router-dom";
import {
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
  Volume1,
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
    ctx.fillStyle = shade ? "#aeb9e9" : "#f6fcfd";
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

const noise = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};

/* ==================== QOR KRISTALLI ==================== */
/* Haqiqiy qor parchasidek olti qirrali: bitta shox chiziladi, qolgani uning aksi.
   Har bir urug‘ (seed) boshqa parcha beradi. */
type Twig = [x1: number, y1: number, x2: number, y2: number, from: number, to: number, thick: number];
const TURNS = Array.from({ length: 12 }, (_, i) => {
  const a = (Math.floor(i / 2) * Math.PI) / 3;
  return [Math.cos(a), Math.sin(a), i % 2 ? -1 : 1];
});
const COS = 0.5; // shoxlar doim 60° burchak ostida
const SIN = Math.sqrt(3) / 2;

function crystal(seed: number): Twig[] {
  let n = seed * 7919 + 13;
  const any = (low: number, high: number) => {
    n = (n * 16807) % 2147483647;
    return low + ((n % 10007) / 10007) * (high - low);
  };
  any(0, 1);
  const twigs: Twig[] = [[0, 0, 1, 0, 0, 0.8, 1]];
  const count = Math.round(any(6, 9));
  const belly = any(0.3, 0.75); // qayeri eng keng
  for (let i = 0; i < count; i++) {
    const p = 0.16 + (0.76 * (i + any(0, 0.5))) / count;
    const wide = Math.max(0.05, (0.4 - Math.abs(p - belly) * 0.55) * any(0.55, 1));
    const long = Math.min(wide, p * 0.56, (1.02 - p) * 1.1);
    const at = p * 0.78;
    twigs.push([p, 0, p + long * COS, long * SIN, at, at + 0.2, 0.7]);
    for (let k = 1; k <= 3; k++) {
      const q = (k / 4) * long;
      const twig = (long - q) * any(0.3, 0.62);
      if (twig < 0.022) continue;
      const x = p + q * COS;
      const y = q * SIN;
      twigs.push([x, y, x + twig, y, at + 0.1, at + 0.24, 0.4]);
      twigs.push([x, y, x - twig * COS, y + twig * SIN, at + 0.12, at + 0.26, 0.4]);
    }
  }
  // O‘rtadagi olti burchakli plastinkalar
  for (const r of [any(0.07, 0.12), any(0.17, 0.25)]) twigs.push([r, 0, r * 0.75, (r * SIN) / 2, r, r + 0.18, 0.7]);
  return twigs;
}

/* Bir xil qalinlikdagi chiziqlar bitta yo‘lda chiziladi, shuning uchun o‘sish ham silliq */
function etch(ctx: CanvasRenderingContext2D, size: number, twigs: Twig[], t: number, fine = 1) {
  const mid = size / 2;
  const r = mid * 0.97;
  ctx.clearRect(0, 0, size, size);
  ctx.lineCap = "round";
  for (const thick of [1, 0.7, 0.4]) {
    ctx.beginPath();
    for (const [x1, y1, x2, y2, from, to, w] of twigs) {
      if (w !== thick || t <= from) continue;
      const k = 1 - (1 - Math.min(1, (t - from) / (to - from))) ** 3;
      const ex = x1 + (x2 - x1) * k;
      const ey = y1 + (y2 - y1) * k;
      for (const [c, s, m] of TURNS) {
        ctx.moveTo(mid + (x1 * c - y1 * m * s) * r, mid + (x1 * s + y1 * m * c) * r);
        ctx.lineTo(mid + (ex * c - ey * m * s) * r, mid + (ex * s + ey * m * c) * r);
      }
    }
    ctx.strokeStyle = `rgb(207 213 254 / ${0.16 + thick * 0.1})`;
    ctx.lineWidth = size * 0.0125 * thick * fine;
    ctx.stroke();
    ctx.strokeStyle = `rgb(246 250 255 / ${0.55 + thick * 0.4})`;
    ctx.lineWidth = Math.max(1, size * 0.0036 * thick * fine);
    ctx.stroke();
  }
}

/* Ekranga kirganda markazidan o‘sib chiqadi, keyin tayyor rasm bo‘lib turadi */
function Crystal({ seed, className, time = 2600 }: { seed: number; className: string; time?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const twigs = crystal(seed);
    let raf = 0;
    let t = 0;
    const fit = () => {
      const size = Math.round(Math.min(cv.clientWidth * Math.min(window.devicePixelRatio, 2), 1000));
      if (!size || cv.width === size) return;
      cv.width = cv.height = size;
      etch(ctx, size, twigs, t);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(cv);
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        t = calm() ? 1.3 : Math.max(0, (now - start) / time) * 1.3;
        etch(ctx, cv.width, twigs, t);
        if (t < 1.3) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    io.observe(cv);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [seed, time]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

/* ==================== PROFIL RASMI ==================== */
// Rasm to‘liq ko‘rinadi, faqat burchaklari muzdek kesilgan. Bosilganda burchaklar ochilib to‘ldiriladi
const CUT = "polygon(12% 0%, 88% 0%, 100% 9%, 100% 91%, 88% 100%, 12% 100%, 0% 91%, 0% 9%)";
const OPEN_STATE = {
  transform: "translate(0px, 0px) scale(1)",
  clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 100% 100%, 100% 100%, 0% 100%, 0% 100%, 0% 0%)",
};
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

function Portrait() {
  const face = useRef<HTMLSpanElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const drag = useRef<{ id: number; x: number; y: number; at: number } | null>(null);
  const closing = useRef(false);
  const [open, setOpen] = useState(false);

  // Katta rasmni kichik rasm ustiga aniq tushiradigan holat
  const thumbState = () => {
    const t = face.current!.getBoundingClientRect();
    const img = image.current!;
    return {
      transform: `translate(${t.left - img.offsetLeft}px, ${t.top - img.offsetTop}px) scale(${t.width / img.offsetWidth})`,
      clipPath: CUT,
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
    <>
      <div className="zh-heart">
        <span className="zh-halo-ring" />
        <div className="zh-sixfold">
          <Crystal seed={41} className="zh-crystal" />
        </div>
        <button
          type="button"
          className="zh-gem"
          aria-haspopup="dialog"
          aria-label="Rasmni to‘liq ko‘rish"
          onClick={show}
          data-open={open}
        >
          <span className="zh-facet" />
          <i className="zh-beam" aria-hidden="true" />
          <span ref={face} className="zh-gem-face">
            <img src={photo} alt="Erkinov Ziyodullo" decoding="async" />
          </span>
        </button>
        <span className="zh-ledge">
          <SnowCap max={14} />
        </span>
        <span className="zh-look" aria-hidden="true">
          <Maximize2 size={18} />
        </span>
      </div>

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
    </>
  );
}

/* ==================== QUTB YOG‘DUSI ==================== */
/* Parda bir marta chiziladi, keyin faqat suriladi: telefonga yengil */
function Aurora({ seed, className }: { seed: number; className: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const { width: w, height: h } = ctx.canvas;
    const ray = document.createElement("canvas");
    ray.width = 1;
    ray.height = 128;
    const r = ray.getContext("2d")!;
    const tone = r.createLinearGradient(0, 128, 0, 0);
    tone.addColorStop(0, "rgb(214 236 255 / 0)");
    tone.addColorStop(0.16, "rgb(206 236 255 / 0.95)");
    tone.addColorStop(0.34, "rgb(112 176 255 / 0.72)");
    tone.addColorStop(0.64, "rgb(160 120 255 / 0.42)");
    tone.addColorStop(1, "rgb(255 170 220 / 0)");
    r.fillStyle = tone;
    r.fillRect(0, 0, 1, 128);
    ctx.clearRect(0, 0, w, h);
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const base = h * (0.74 + 0.13 * Math.sin(u * 6.1 + seed) + 0.07 * Math.sin(u * 13.7 + seed * 2.3));
      const tall = h * (0.5 + 0.14 * Math.sin(u * 9.3 + seed * 1.7) + 0.06 * Math.sin(u * 41 + seed));
      const fold =
        0.5 +
        0.22 * Math.sin(u * 37 + seed * 3.1) +
        0.16 * Math.sin(u * 91 + seed * 5.3) +
        0.14 * Math.sin(u * 173 + seed);
      ctx.globalAlpha = Math.max(0.08, fold) * Math.sin(Math.PI * u) ** 0.8;
      ctx.drawImage(ray, x, base - tall, 1, tall);
    }
  }, [seed]);

  return <canvas ref={ref} width={480} height={220} className={`zh-aurora ${className}`} aria-hidden="true" />;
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
              fill={i % 4 ? "#ebeefe" : "#ffe7ae"}
            />
          ))}
        </svg>
      ))}
      <span className="zh-meteor" />
      {[0, 1, 2].map((n) => (
        <span key={n} className="zh-dove" style={cssVars({ "--n": n })}>
          <svg viewBox="0 0 60 44">
            <path
              fill="#d7ddf3"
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
              <stop stopColor="#173cc6" />
              <stop offset=".7" stopColor="#031a7c" />
              <stop offset="1" stopColor="#001161" />
            </linearGradient>
            <linearGradient id="zh-g-lit-win" x1="0" y1="170" x2="0" y2="300" gradientUnits="userSpaceOnUse">
              <stop stopColor="#b9722f" />
              <stop offset=".55" stopColor="#f0b25c" />
              <stop offset="1" stopColor="#fff0c4" />
            </linearGradient>
          </defs>
          <path d={FAR_CITY} fill="#041c81" />
          <path d={MOSQUE} fill="url(#zh-g-mosque)" />
          <path fill="none" stroke="#ffdc9c" strokeWidth="2.400" strokeLinecap="round" d="M727 -14A8 8 0 1 1 718 -19" />
          <path d={LIT} fill="url(#zh-g-lit-win)" />
          <path
            fill="none"
            stroke="#001369"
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

/* Ovoz balandligi 0..1. iPhone saytga volume ni o‘zgartirtirmaydi, u yerda ovoz kuchaytirgich (gain) orqali o‘tadi */
let hall: AudioContext | null = null;
const gains = new WeakMap<HTMLMediaElement, GainNode>();
function loudness(v: HTMLMediaElement, x: number) {
  v.volume = x;
  if (Math.abs(v.volume - x) < 0.02 && !gains.has(v)) return;
  let gain = gains.get(v);
  try {
    hall ??= new AudioContext();
    if (!gain) {
      gain = hall.createGain();
      hall.createMediaElementSource(v).connect(gain).connect(hall.destination);
      gains.set(v, gain);
    }
    gain.gain.setTargetAtTime(x, hall.currentTime, 0.03);
    hall.resume().catch(() => {});
  } catch {
    /* brauzer bermasa, ovoz telefon tugmasi bilan boshqariladi */
  }
}

function VideoPlayer() {
  const video = useRef<HTMLVideoElement | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const halo = useRef<HTMLSpanElement>(null);
  const petals = useRef<HTMLSpanElement>(null);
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
  const [loud, setLoud] = useState(1);
  const loudNow = useRef(1); // keyingi videolar ham shu balandlikda boshlanadi
  const [knob, setKnob] = useState(0); // 0 — ovoz surgichi yopiq, aks holda oxirgi tegilgan payt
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
    if (loudNow.current < 1) loudness(v, loudNow.current);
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
    v.muted = loudNow.current === 0;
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
      // Kristall sekin aylanadi, ovoz balandlaganda yoyilib yorishadi
      if (petals.current) {
        petals.current.style.transform = `rotate(${((now / 450) % 360).toFixed(3)}deg) scale(${(0.9 + level * 0.3).toFixed(4)})`;
        petals.current.style.opacity = (0.3 + level * 0.7).toFixed(3);
      }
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

  const setVolume = (x: number) => {
    const v = video.current;
    if (!v) return;
    loudNow.current = x;
    setLoud(x);
    loudness(v, x);
    v.muted = x === 0;
    if (knob) setKnob(Date.now());
  };
  const unmute = () => {
    setVolume(loudNow.current || 0.5);
  };
  // Surgichga tegilmasa, o‘zi yopilib o‘rniga yana video vaqti chiqadi
  useEffect(() => {
    if (!knob) return;
    const id = window.setTimeout(setKnob, 4500, 0);
    return () => window.clearTimeout(id);
  }, [knob]);
  const heard = muted ? 0 : Math.round(loud * 100);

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
              <span ref={petals} className="zh-bloom">
                <Crystal key={index} seed={index * 2 + 60} className="zh-crystal" time={3200} />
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
                    onPlay={(e) => {
                      if (i !== index) return;
                      if (gains.has(e.currentTarget)) hall?.resume().catch(() => {});
                      setPlaying(true);
                    }}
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
            <button type="button" onClick={unmute} className="zh-unmute">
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
          <span className="zh-shelf">
            <SnowCap max={13} />
          </span>
          <div className="zh-line" data-knob={knob > 0}>
            <Seek key={index} media={video} src={VIDEOS[index]} />
            <div className="zh-seek zh-loud" style={cssVars({ "--v": heard })}>
              <span>Ovoz</span>
              <div className="zh-seek-bar">
                <span className="zh-seek-track">
                  <span className="zh-seek-fill">
                    <span />
                  </span>
                </span>
                <span className="zh-seek-thumb" />
                <input
                  id="zh-loud"
                  type="range"
                  min={0}
                  max={100}
                  value={heard}
                  aria-label="Ovoz balandligi"
                  aria-valuetext={`${heard} foiz`}
                  onChange={(e) => setVolume(Number(e.target.value) / 100)}
                />
              </div>
              <span>{heard}%</span>
            </div>
          </div>
          <div className="zh-remote-row">
            <button
              type="button"
              onClick={() => setKnob(knob ? 0 : Date.now())}
              aria-label="Ovoz balandligini sozlash"
              aria-expanded={knob > 0}
              aria-controls="zh-loud"
              className="zh-icon"
            >
              {heard === 0 ? <VolumeX size={22} /> : heard < 50 ? <Volume1 size={22} /> : <Volume2 size={22} />}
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

/* ==================== USLUBLAR ==================== */
const CSS = `
@import url("https://fonts.googleapis.com/css2?family=Geologica:wght@400..800&display=swap");

.zh {
  --ground: #06186c;
  --deep: #011261;
  --line: rgb(209 217 248 / 0.14);
  --snow: #f4fbfb;
  --mist: #9daadc;
  --peach: #ffd0a6;
  --red: #e0e3fe;
  --display: var(--font-display, "Unbounded"), system-ui, sans-serif;
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
  --spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --edge: 20px;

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
html:has(.zh) { background: #00136b; }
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

/* ---------- Kristall va olti burchak (ikkala sahifada bir xil) ---------- */
.zh { --hexa: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%); }
/* Yo‘nilgan muz: olti qirra, har biri yorug‘likni o‘zicha qaytaradi */
.zh-facet { position: absolute; inset: 0; clip-path: var(--hexa); background: conic-gradient(from 30deg, #2c49c9 0 60deg, #2139ad 0 120deg, #1a2f96 0 180deg, #2640b8 0 240deg, #3a5ae0 0 300deg, #5577f2 0); }
.zh-ledge { position: absolute; z-index: 2; top: 0; left: 25%; width: 50%; height: 30px; pointer-events: none; }
.zh-crystal { position: absolute; top: 50%; left: 50%; width: var(--w); height: var(--w); margin: calc(var(--w) / -2) 0 0 calc(var(--w) / -2); pointer-events: none; }
.zh-halo-ring { position: absolute; top: 50%; left: 50%; width: 100%; aspect-ratio: 1; margin: -50% 0 0 -50%; border-radius: 50%; background: radial-gradient(closest-side, transparent 60%, rgb(160 190 255 / 0.3) 92%, transparent); opacity: 0; pointer-events: none; animation: zh-shine 7s 2.6s cubic-bezier(0.3, 0.5, 0.4, 1) infinite; }
@keyframes zh-shine { 0% { opacity: 0; transform: scale(0.7); } 18% { opacity: 1; } 70%, 100% { opacity: 0; transform: scale(2.7); } }
.zh-sixfold { position: absolute; inset: 0; }
@supports (animation-timeline: scroll()) {
  @media (prefers-reduced-motion: no-preference) {
    .zh-sixfold { animation: zh-sixfold linear both; animation-timeline: scroll(root); animation-range: 0 110vh; }
  }
}
@keyframes zh-sixfold { to { transform: rotate(60deg) scale(1.2); } }

/* ---------- Bosh qism ---------- */
.zh-hero { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: max(100svh, 640px); padding: max(64px, env(safe-area-inset-top)) var(--edge) 40px; overflow: clip; background: radial-gradient(64vmax 52vmax at 50% 36%, #2b49d2, rgb(43 73 210 / 0) 100%), linear-gradient(#050f52, var(--ground)); }
.zh-hero::after { content: ""; position: absolute; inset: auto 0 0; height: 90px; background: linear-gradient(transparent, var(--ground)); pointer-events: none; }
/* Kristall shoxlari ism ustiga chiqmasin: oraliq uning bo‘yiga qarab olinadi */
.zh-hero { --core: min(60vw, 33svh); gap: calc(var(--core) * 0.31); }
.zh-heart { position: relative; flex: none; width: var(--core); }
.zh-heart .zh-crystal { width: 216%; height: auto; aspect-ratio: 1; margin: -108% 0 0 -108%; }
.zh-heart .zh-ledge { left: 12%; width: 76%; }
.zh-gem, .zh-gem-face { --cut: polygon(12% 0%, 88% 0%, 100% 9%, 100% 91%, 88% 100%, 12% 100%, 0% 91%, 0% 9%); }
.zh-gem .zh-facet { clip-path: none; }
.zh .zh-gem { position: relative; display: block; width: 100%; aspect-ratio: 3 / 4; clip-path: var(--cut); cursor: zoom-in; animation: zh-gem-in 1.5s var(--ease) both; }
@keyframes zh-gem-in { from { opacity: 0; transform: scale(0.5) rotate(-24deg); } }
/* Rasm qirrasi bo‘ylab nur aylanadi */
.zh .zh-gem .zh-facet { background: conic-gradient(from 40deg, #7f9bff 0 50deg, #4a6af0 0 140deg, #3350d6 0 180deg, #5d7cff 0 230deg, #8ea8ff 0 270deg, #c3d1ff 0 320deg, #e6edff 0); }
.zh-beam { position: absolute; top: 50%; left: 50%; width: 130%; aspect-ratio: 1; margin: -65% 0 0 -65%; background: conic-gradient(transparent 0 62%, rgb(255 255 255 / 0.25) 74%, #fff 84%, #ffdc9c 87%, transparent 88%); animation: zh-orbit 9s linear infinite; }
.zh-gem-face::after { content: ""; position: absolute; inset: -10% auto -10% -70%; width: 50%; background: linear-gradient(90deg, transparent, rgb(255 255 255 / 0.3) 55%, rgb(255 255 255 / 0.06) 58%, rgb(255 255 255 / 0.14) 76%, transparent); animation: zh-sheen 10s 2s cubic-bezier(0.5, 0, 0.3, 1) infinite; }
@keyframes zh-sheen { 0% { transform: skewX(-20deg); } 35%, 100% { transform: translateX(460%) skewX(-20deg); } }
.zh-gem-face { position: absolute; inset: 3.6%; overflow: hidden; clip-path: var(--cut); }
.zh-gem-face img { display: block; width: 100%; height: 100%; object-fit: cover; }
.zh-gem[data-open="true"] .zh-gem-face { visibility: hidden; }
.zh .zh-look { position: absolute; z-index: 3; right: -7%; bottom: 5%; display: grid; place-items: center; width: 52px; height: 45px; clip-path: var(--hexa); color: var(--ground); background: var(--snow); pointer-events: none; animation: zh-pop 0.6s 1.4s var(--spring) both; }
@keyframes zh-pop { from { transform: scale(0); } }
/* ---------- Qutb yog‘dusi ---------- */
.zh-lights { position: absolute; inset: 0; pointer-events: none; -webkit-mask-image: linear-gradient(#000 60%, transparent); mask-image: linear-gradient(#000 60%, transparent); }
.zh-aurora { position: absolute; pointer-events: none; }
.zh-aurora-far { top: -12%; left: -50%; width: 200%; height: 66%; opacity: 0.75; animation: zh-curtain 19s ease-in-out infinite alternate; }
.zh-aurora-near { top: 4%; left: -60%; width: 220%; height: 74%; opacity: 0.9; animation: zh-curtain 13s ease-in-out -5s infinite alternate-reverse; }
.zh-aurora-low { z-index: -1; top: -34%; left: calc(50% - 75vw); width: 150vw; height: 130%; opacity: 0.7; animation: zh-curtain 16s ease-in-out -3s infinite alternate; }
@keyframes zh-curtain { from { transform: translateX(-11%) skewX(-7deg) scaleY(0.88); } to { transform: translateX(11%) skewX(7deg) scaleY(1.1); } }
.zh-intro { position: relative; z-index: 2; display: grid; justify-items: center; width: 100%; max-width: 460px; text-align: center; }
.zh h1 { color: #c9d8ff; font-size: min(13.4vw, 7.4svh, 4rem); font-weight: 700; line-height: 1.04; letter-spacing: -0.05em; }
.zh h1 > span { position: relative; display: table; margin-inline: auto; animation: zh-name 1.1s 0.5s var(--ease) both; }
.zh h1 > span + span { animation-delay: 0.62s; }
/* Harflar yuqoridan yorug‘, pastga qarab ko‘karib boradi */
.zh h1 > span { color: transparent; background: linear-gradient(172deg, #fff 22%, #dbe5ff 46%, #a9c0ff 60%, #8ea8ff 86%); -webkit-background-clip: text; background-clip: text; }
@keyframes zh-name { from { opacity: 0; transform: translateY(60%); } }
.zh-bio { display: flex; align-items: center; gap: 9px; margin-top: 14px; font-size: clamp(0.94rem, 4vw, 1.15rem); }
.zh-bio span { display: grid; }
.zh-zap { color: var(--peach); }
.zh-actions { display: flex; gap: 10px; width: 100%; margin-top: 24px; }
.zh-write, .zh-call { position: relative; display: flex; align-items: center; justify-content: center; gap: 10px; height: 60px; border-radius: 20px; font-size: 1.06rem; font-weight: 600; }
.zh .zh-write { flex: 1; color: #10207a; }
.zh .zh-call { width: 66px; }
/* Tugma va pleyer ham yo‘nilgan muzdan: qirrasi alohida, yuzi alohida qatlam */
.zh :is(.zh-write, .zh-call, .zh-remote) { --c: 15px; isolation: isolate; border-radius: 0; background: none; box-shadow: none; }
.zh :is(.zh-write, .zh-call, .zh-remote)::before, .zh :is(.zh-write, .zh-call, .zh-remote)::after { content: ""; position: absolute; z-index: -1; inset: 0; clip-path: polygon(var(--c) 0, calc(100% - var(--c)) 0, 100% var(--c), 100% calc(100% - var(--c)), calc(100% - var(--c)) 100%, var(--c) 100%, 0 calc(100% - var(--c)), 0 var(--c)); }
.zh :is(.zh-write, .zh-call, .zh-remote)::after { --c: 13px; inset: 4px; }
.zh .zh-write::before { background: linear-gradient(100deg, #b9ccff 50%, #9db6fb 50%); }
.zh .zh-write::after { background: linear-gradient(105deg, #fff 30%, #e4ecff 30% 72%, #d3dfff 72%); }
.zh .zh-call::before { background: linear-gradient(#8ea8ff 50%, #4a6af0 50%); }
.zh .zh-call::after { background: linear-gradient(105deg, #5577f2 50%, #3a5ae0 50%); }
.zh-shelf { position: absolute; z-index: 2; top: 0; left: var(--c); right: var(--c); height: 30px; pointer-events: none; }

/* Bosilganda darrov javob beradi, qo‘yib yuborilganda prujinadek qaytadi */
.zh :is(.zh-write, .zh-call, .zh-icon, .zh-play, .zh-unmute) {
  transition: transform 0.45s var(--spring);
}
.zh :is(.zh-write, .zh-call, .zh-icon, .zh-play, .zh-unmute):active {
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
.zh-seek-track { position: absolute; inset: 17px 0; overflow: hidden; border-radius: 3px; background: #253b97; }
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
  background: radial-gradient(120% 70% at 50% 42%, #0a2184, #021469 62%, #00105e);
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
  box-shadow: 0 10px 22px -8px rgb(0 12 80 / 0.9);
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
.zh .zh-ayat [lang="ar"] { color: #ffe3ae; font-family: "Amiri", "Noto Naskh Arabic", "Geeza Pro", serif; font-size: clamp(1.45rem, min(7.6vw, 4.6svh), 2.5rem); line-height: 1.7; text-shadow: 0 2px 14px rgb(0 16 94 / 0.8); }
.zh-ayat p + p { font-size: clamp(0.94rem, 2svh, 1.16rem); font-weight: 500; line-height: 1.4; text-shadow: 0 1px 10px rgb(0 16 94 / 0.9); }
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

html:has(.zh-lightbox[open]) { overflow: hidden; }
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
  background: rgb(1 17 92 / 0.95);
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
.zh-frame { box-shadow: 0 26px 50px -18px rgb(0 12 80 / 0.75); }
.zh .zh-frame::after {
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.22), inset 0 1.5px 0 rgb(255 255 255 / 0.5), inset 0 -60px 60px -50px rgb(0 16 94 / 0.55);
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
  background: rgb(1 18 97 / 0.78);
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
  background: linear-gradient(168deg, #1531a0, #0b2285 46%, #061b7b);
  box-shadow: inset 0 0 0 1px rgb(209 217 248 / 0.12), inset 0 1px 0 rgb(255 255 255 / 0.28), 0 28px 50px -26px rgb(0 12 80 / 0.9);
}
.zh .zh-remote {
  position: relative;
  z-index: 2;
  margin-top: 26px;
  padding: 16px 18px 8px;
  border-radius: 32px;
}
.zh-remote-row .zh-icon { transition: transform 0.45s var(--spring), background-color 0.25s; }
.zh .zh-seek-track { inset: 15px 0; border-radius: 5px; background: rgb(0 17 97 / 0.6); }
.zh .zh-seek-fill > span { background: var(--red); }
.zh .zh-seek-thumb::before {
  top: 9px;
  left: -11px;
  width: 22px;
  height: 22px;
  box-shadow: 0 0 0 5px rgb(224 227 254 / 0.3), 0 3px 8px rgb(0 13 81 / 0.5);
}
.zh .zh-play {
  position: relative;
  background: linear-gradient(160deg, #fff, var(--track, #cdd6f8) 65%);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.9), 0 10px 22px -8px rgb(0 12 80 / 0.8);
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

/* ---------- Yangi ko‘rinish: pleyer ---------- */
.zh-back { --w: min(190vw, 1300px, 108svh); top: 42%; z-index: -1; opacity: 0.3; }
/* Ovoz surgichi video vaqti o‘rnida ochiladi, pleyer balandligi o‘zgarmaydi */
.zh-line { display: grid; }
.zh-line > * { grid-area: 1 / 1; min-width: 0; transition: opacity 0.25s, transform 0.4s var(--ease), visibility 0s; }
.zh-line[data-knob="false"] > .zh-loud, .zh-line[data-knob="true"] > :first-child { visibility: hidden; opacity: 0; transition: opacity 0.2s, transform 0.4s var(--ease), visibility 0s 0.25s; }
.zh-line[data-knob="false"] > .zh-loud { transform: translateY(12px); }
.zh-line[data-knob="true"] > :first-child { transform: translateY(-12px); }
.zh-loud .zh-seek-fill { transform: translateX(calc(var(--v) * 1% - 100%)); }
.zh-loud .zh-seek-fill > span { transform: translateX(calc(100% - var(--v) * 1%)); }
.zh-loud .zh-seek-thumb { transform: translateX(calc(var(--v) * 1%)); }
.zh .zh-icon[aria-expanded="true"] { color: #10207a; background: var(--snow); }
.zh .zh-remote { --c: 26px; padding: 18px 20px 10px; }
.zh .zh-remote::before { background: conic-gradient(from 45deg, #3f5fe0 0 45deg, #2b47c4 0 135deg, #22399f 0 180deg, #3552d2 0 225deg, #5171ee 0 270deg, #7f9bff 0 315deg, #9db6fb 0); }
.zh .zh-remote::after { --c: 24px; background: linear-gradient(112deg, #2139ad 34%, #1b3099 34% 70%, #172a8a 70%); }
/* Ijro tugmasi: olti qirrali muz */
.zh .zh-play-red { isolation: isolate; width: 82px; height: 71px; border-radius: 0; background: none; box-shadow: none; }
.zh .zh-play-red::after { content: ""; position: absolute; z-index: -1; inset: 0; clip-path: var(--hexa); background: conic-gradient(from 30deg, #cfdcff 0 60deg, #b0c5ff 0 120deg, #9db6fb 0 180deg, #b9ccff 0 240deg, #dbe5ff 0 300deg, #fff 0); }
.zh .zh-play-red::before { z-index: -2; border: 0; border-radius: 0; clip-path: var(--hexa); background: #9db6fb; }
.zh-bloom { --d: max(165vw, 116svh); opacity: 0.3; will-change: transform, opacity; }
.zh-bloom .zh-crystal { width: 100%; height: 100%; margin: 0; inset: 0; }

/* ---------- Havolalar: olti burchakli uya ---------- */
.zh-comb { --u: min(1vw, 6.4px); position: relative; z-index: 2; width: calc(var(--u) * 92); height: calc(var(--u) * 121); margin: 0 auto calc(110px + env(safe-area-inset-bottom)); }
.zh .zh-cell { position: absolute; left: calc(var(--x) * var(--u)); top: calc(var(--y) * var(--u)); width: calc(var(--k) * var(--u)); aspect-ratio: 1 / 0.866; transition: transform 0.45s var(--spring); }
.zh .zh-cell:active { transform: scale(0.94); transition-duration: 0.08s; }
/* Uyadan navbat bilan yorug‘lik to‘lqini o‘tadi */
.zh-cell .zh-facet::after { content: ""; position: absolute; inset: 0 auto 0 -60%; width: 50%; background: linear-gradient(90deg, transparent, rgb(255 255 255 / 0.34), transparent); animation: zh-sheen 7s calc(var(--c) * 0.28s) cubic-bezier(0.5, 0, 0.3, 1) infinite; }
.zh-cell:not(.zh-about) .zh-facet { background: conic-gradient(from 30deg, #3a5ae0 0 60deg, #2b47c4 0 120deg, #2139ad 0 180deg, #3350d6 0 240deg, #4a6af0 0 300deg, #7390ff 0); }
.zh-cell-in { position: absolute; inset: 0; display: grid; align-content: center; justify-items: center; gap: 3px; clip-path: var(--hexa); text-align: center; line-height: 1.25; }
.zh-cell-in b { font-size: clamp(1.02rem, calc(var(--u) * 4.5), 1.4rem); font-weight: 700; }
.zh-cell-in span { font-size: clamp(0.72rem, calc(var(--u) * 3), 0.95rem); }
.zh-cell-in svg { margin-bottom: 5px; }
.zh-about .zh-facet { background: conic-gradient(from 30deg, #cfdcff 0 60deg, #b0c5ff 0 120deg, #9db6fb 0 180deg, #b9ccff 0 240deg, #dbe5ff 0 300deg, #eef3ff 0); }
.zh .zh-about { color: #10207a; }
.zh-about b { font-family: var(--display); font-size: clamp(1.5rem, calc(var(--u) * 7.2), 2.9rem); line-height: 1.05; letter-spacing: -0.05em; }
.zh-about .zh-crystal { --w: 112%; width: 112%; height: auto; aspect-ratio: 1; margin: -56% 0 0 -56%; -webkit-mask-image: radial-gradient(closest-side, transparent 62%, #000 82%); mask-image: radial-gradient(closest-side, transparent 62%, #000 82%); }
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .zh .zh-cell { animation: zh-cell-in linear both; animation-timeline: view(); animation-range: entry 0% entry 90%; }
  }
}
@keyframes zh-cell-in { from { translate: var(--from) 60px; rotate: var(--lean); scale: 0.7; } }

/* ---------- Ekran o‘lchamlari ---------- */
@media (max-width: 359px) { .zh { --edge: 14px; } .zh-write { font-size: 0.98rem; } .zh-bio { gap: 7px; font-size: 0.86rem; white-space: nowrap; } .zh-cell-in span { font-size: 0.64rem; letter-spacing: -0.02em; } }
@media (min-width: 600px) { .zh { --edge: 28px; } .zh-hero { --core: min(50vw, 33svh); } .zh-video { --tall: min(66svh, 660px); } .zh-reel { gap: 24px; } }
@media (min-width: 960px) {
  .zh-aurora-far { left: -20%; width: 140%; }
  .zh-aurora-near { left: -25%; width: 150%; }
  .zh-hero { flex-direction: row-reverse; justify-content: center; gap: clamp(150px, 20vw, 330px); min-height: max(100svh, 600px); background: radial-gradient(56vmax 50vmax at 69% 48%, #2b49d2, rgb(43 73 210 / 0) 100%), linear-gradient(#050f52, var(--ground)); }
  .zh-heart { width: min(29vw, 50svh); }
  .zh-heart .zh-crystal { width: 224%; margin: -112% 0 0 -112%; }
  .zh-intro { width: auto; max-width: none; justify-items: start; text-align: left; }
  .zh h1 { font-size: min(6vw, 15svh); }
  .zh h1 > span { margin-inline: 0; }
  .zh-bio { margin-top: 24px; font-size: 1.3rem; }
  .zh-actions { width: 400px; margin-top: 34px; }
  .zh-body { padding-block: 60px 120px; }
  .zh-reel { -webkit-mask-image: linear-gradient(90deg, transparent, #000 12% 88%, transparent); mask-image: linear-gradient(90deg, transparent, #000 12% 88%, transparent); }
  /* Uya yonma-yon besh ustunga yoyiladi */
  .zh-comb { --u: min(1vw, 15px); width: calc(var(--u) * 87); height: calc(var(--u) * 31); margin-bottom: 150px; }
  .zh .zh-cell { left: calc(var(--c) * 16.2 * var(--u)); top: calc(var(--r) * 9.4 * var(--u)); width: calc(var(--u) * 21); }
  .zh-cell-in b { font-size: clamp(1.1rem, calc(var(--u) * 1.6), 1.6rem); }
  .zh-cell-in span { font-size: clamp(0.8rem, calc(var(--u) * 1.05), 1.05rem); }
  .zh-about b { font-size: calc(var(--u) * 2.9); }
}
@media (hover: hover) { .zh .zh-cell:hover { transform: translateY(-8px); } }
@media (min-width: 1500px) { .zh-body { width: min(1400px, 100%); } }
@media (orientation: landscape) and (max-height: 500px) {
  .zh { --edge: max(20px, env(safe-area-inset-left)); }
  .zh-hero { flex-direction: row-reverse; gap: 12vw; min-height: 100svh; padding-block: 20px; }
  .zh-heart { width: min(26vw, 58svh); }
  .zh-intro { width: 330px; justify-items: start; text-align: left; }
  .zh h1 { font-size: 13svh; }
  .zh h1 > span { margin-inline: 0; }
  .zh-actions { margin-top: 14px; }
  .zh-bio { font-size: 0.94rem; white-space: nowrap; }
  .zh-write, .zh-call { height: 48px; }
  .zh-video { --tall: 62svh; }
}

@media (prefers-reduced-motion: reduce) {
  .zh-snow, .zh-sky-snow { display: none; }
  .zh *, .zh *::before, .zh *::after { animation: none !important; transition: none !important; }
}
`;

/* ==================== HOME ==================== */
/* Havolalar uyadagi o‘rni: telefonda --x, --y va o‘lcham --k, kompyuterda ustun --c va qator --r */
const SPOTS = [
  [0, 0, 0, 1, -1],
  [52, 0, 1, 0, 1],
  [0, 86.4, 3, 0, -1],
  [52, 86.4, 4, 1, 1],
].map(([x, y, c, r, side]) =>
  cssVars({
    "--x": x,
    "--y": y,
    "--k": 40,
    "--c": c,
    "--r": r,
    "--from": `${side * 90}px`,
    "--lean": `${side * 40}deg`,
  }),
);
const MIDDLE = cssVars({ "--x": 18, "--y": 36.3, "--k": 56, "--c": 2, "--r": 1, "--from": "0px", "--lean": "0deg" });

export function Home() {
  const sky = useSnow();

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
        <header className="zh-hero">
          <div className="zh-lights" aria-hidden="true">
            <Aurora seed={2} className="zh-aurora-far" />
            <Aurora seed={5} className="zh-aurora-near" />
          </div>
          <Portrait />
          <div className="zh-intro">
            <h1>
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
              <Zap size={17} fill="currentColor" className="zh-zap" aria-hidden="true" />
              <span title="Nike">
                <SiNike size={24} />
              </span>
            </div>
            <div className="zh-actions">
              <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" className="zh-write">
                <span className="zh-shelf">
                  <SnowCap max={13} />
                </span>
                <Send size={20} /> Telegramda yozish
              </a>
              <a href={PHONE.url} className="zh-call" aria-label={`Qo‘ng‘iroq qilish: ${PHONE.label}`}>
                <span className="zh-shelf">
                  <SnowCap max={13} />
                </span>
                <Phone size={22} />
              </a>
            </div>
          </div>
        </header>

        <div className="zh-body">
          <Crystal seed={23} className="zh-crystal zh-back" />
          <VideoPlayer />
        </div>

        <nav className="zh-comb" aria-label="Havolalar">
          <Aurora seed={9} className="zh-aurora-low" />
          <Link to="/news" className="zh-cell zh-about" style={MIDDLE}>
            <span className="zh-facet" />
            <span className="zh-cell-in">
              <Crystal seed={8} className="zh-crystal" />
              <b>
                Men
                <br />
                haqimda
              </b>
            </span>
            <span className="zh-ledge">
              <SnowCap max={13} />
            </span>
          </Link>
          {LINKS.map((l, i) => (
            <a
              key={l.name}
              href={l.url}
              className="zh-cell"
              style={SPOTS[i]}
              {...(l.url.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
            >
              <span className="zh-facet" />
              <span className="zh-cell-in">
                <l.icon size={28} strokeWidth={2} />
                <b>{l.name}</b>
                <span>{l.note}</span>
              </span>
              <span className="zh-ledge">
                <SnowCap max={11} />
              </span>
            </a>
          ))}
        </nav>
      </main>
    </div>
  );
}

export default Home;
