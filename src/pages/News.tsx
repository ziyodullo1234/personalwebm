import { useEffect, useRef, useState } from "react";
import type { CSSProperties, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ExternalLink, Send } from "lucide-react";
import { FaJava } from "react-icons/fa";
import { SiDjango, SiFlutter, SiGo, SiHtml5, SiPython, SiReact } from "react-icons/si";

/* ==================== MA’LUMOTLAR ==================== */
const BIRTH = { year: 2005, month: 6, day: 29 }; // 29-iyun 2005
const TELEGRAM = "https://t.me/erkinovziyodullo";

const PROJECT = { name: "erkinov-ziyodullo.uz", url: "https://erkinov-ziyodullo.uz/" };

const SKILLS = [
  { name: "Python", note: "Dasturlash tili", icon: SiPython, color: "#3f86c4" },
  { name: "Django", note: "Sayt serveri", icon: SiDjango, color: "#1f8a62" },
  { name: "React", note: "Sayt interfeysi", icon: SiReact, color: "#2fa3bf" },
  { name: "Go", note: "Sayt serveri", icon: SiGo, color: "#0a93ad" },
  { name: "Java", note: "Dasturlash tili", icon: FaJava, color: "#e2553a" },
  { name: "Flutter", note: "Mobil ilovalar", icon: SiFlutter, color: "#4a78e0" },
  { name: "HTML", note: "Sahifa tuzilishi", icon: SiHtml5, color: "#ee7a34" },
];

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
      if (document.hidden) return;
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

function Scenery() {
  return (
    <div className="zh-scene" aria-hidden="true">
      <svg className="zh-stars" viewBox="0 0 400 300" preserveAspectRatio="xMidYMin slice">
        {STARS.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity={0.25 + (i % 5) * 0.13} />
        ))}
      </svg>
      <span className="zh-aurora" />
      <span className="zh-aurora" />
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
      {RANGES.map((r) => (
        <div key={r.name} className={`zh-layer ${r.name}`}>
          <svg viewBox="0 0 1440 400" preserveAspectRatio="xMidYMax slice">
            <path d={r.d} fill={r.fill} />
          </svg>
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

/* ==================== YOSH ==================== */
/* Hisob O‘zbekiston vaqti bilan (UTC+5), shuning uchun hamma joyda bir xil ko‘rinadi */
function life() {
  const now = new Date(Date.now() + 5 * 3600_000);
  const year = now.getUTCFullYear();
  let years = year - BIRTH.year;
  let months = now.getUTCMonth() + 1 - BIRTH.month;
  let days = now.getUTCDate() - BIRTH.day;
  if (days < 0) {
    months--;
    days += new Date(Date.UTC(year, now.getUTCMonth(), 0)).getUTCDate();
  }
  if (months < 0) {
    years--;
    months += 12;
  }
  const birthday = (y: number) => Date.UTC(y, BIRTH.month - 1, BIRTH.day);
  const today = Date.UTC(year, now.getUTCMonth(), now.getUTCDate());
  const last = birthday(BIRTH.year + years);
  const next = birthday(BIRTH.year + years + 1);
  return {
    years,
    units: [
      { name: "oy", value: months },
      { name: "kun", value: days },
      { name: "soat", value: now.getUTCHours() },
      { name: "daqiqa", value: now.getUTCMinutes() },
      { name: "soniya", value: now.getUTCSeconds() },
    ],
    party: today === last,
    left: Math.round((next - today) / 86_400_000),
    share: (today - last) / (next - last),
  };
}

/* Raqam almashganda eskisi pastga tushadi, yangisi tepadan keladi */
function Digit({ value }: { value: string }) {
  const last = useRef(value);
  const old = last.current;
  useEffect(() => {
    last.current = value;
  }, [value]);
  return (
    <span className="zm-digit">
      <b key={value}>{value}</b>
      {old !== value && (
        <b key={`${old}-${value}`} className="zm-digit-old" aria-hidden="true">
          {old}
        </b>
      )}
    </span>
  );
}

function Age() {
  const [now, setNow] = useState(life);

  useEffect(() => {
    let timer = 0;
    // Har safar soniya aniq almashadigan lahzaga moslanadi
    const tick = () => {
      setNow(life());
      timer = window.setTimeout(tick, 1004 - (Date.now() % 1000));
    };
    tick();
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="zm-age" role="timer" aria-label="Hozirgi yoshim">
      <p className="zm-years">
        <span key={now.years} className="zh-ice">
          {now.years}
          <SnowCap text rate={1.6} fill={0.25} />
        </span>
        <span>yosh</span>
      </p>
      <ul>
        {now.units.map((u) => (
          <li key={u.name}>
            <SnowCap max={10} />
            <span className="zm-roll">
              {[...String(u.value).padStart(2, "0")].map((d, i) => (
                <Digit key={i} value={d} />
              ))}
            </span>
            <span>{u.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ==================== TUG‘ILGAN KUNGACHA YO‘L ==================== */
/* Tog‘ etagi — o‘tgan tug‘ilgan kun, bayroq — keyingisi. Qush yilning qancha qismi o‘tganini ko‘rsatadi */
const pathAt = (t: number) => [13 + t * 68, 80 - t * 63 + Math.sin(t * Math.PI) * 5];
const trail = (from: number, to: number) =>
  `M${Array.from({ length: 31 }, (_, i) => {
    const [x, y] = pathAt(from + ((to - from) * i) / 30);
    return `${(x * 4).toFixed(1)} ${(y * 2).toFixed(1)}`;
  }).join("L")}`;

const CLIMB_PINES = [
  [-52, 206, 44],
  [-18, 194, 58],
  [14, 184, 36],
  [404, 134, 34],
  [432, 146, 48],
  [470, 172, 60],
  [508, 196, 44],
  [118, 158, 26],
  [246, 128, 24],
]
  .map(([x, y, h]) => pine(x, y, h))
  .join("");

function Climb() {
  const [now, setNow] = useState(life);
  const bird = useRef<HTMLDivElement>(null);
  const { share, left, party } = now;
  const goal = party ? 1 : share;
  const [x, y] = pathAt(goal);

  useEffect(() => {
    const id = window.setInterval(() => setNow(life()), 60_000);
    return () => window.clearInterval(id);
  }, []);

  // Qush etakdan bugungi kungacha uchib chiqadi
  useEffect(() => {
    if (calm()) return;
    const run = bird.current?.animate(
      Array.from({ length: 33 }, (_, i) => {
        const [bx, by] = pathAt((goal * i) / 32);
        return { transform: `translate(${bx}%, ${by - Math.abs(Math.sin((i / 32) * Math.PI * 4)) * 9}%)` };
      }),
      { duration: 2600, delay: 900, easing: "cubic-bezier(0.45, 0, 0.2, 1)", fill: "backwards" },
    );
    return () => run?.cancel();
  }, [goal]);

  return (
    <div className="zm-climb">
      <svg viewBox="0 0 400 200" aria-hidden="true">
        <defs>
          <linearGradient id="zm-g-lit" x1="0" y1="30" x2="0" y2="205" gradientUnits="userSpaceOnUse">
            <stop stopColor="#fffaf4" />
            <stop offset=".28" stopColor="#c2dce1" />
            <stop offset=".62" stopColor="#3f7f8d" />
            <stop offset="1" stopColor="#0a2630" />
          </linearGradient>
          <linearGradient id="zm-g-dim" x1="0" y1="30" x2="0" y2="205" gradientUnits="userSpaceOnUse">
            <stop stopColor="#8db3c0" />
            <stop offset=".4" stopColor="#3c7685" />
            <stop offset="1" stopColor="#0a2630" />
          </linearGradient>
        </defs>
        <path
          fill="url(#zm-g-lit)"
          d="M-900 400L-420 262L-120 214L-40 196L20 172L52 158L92 142L128 118L186 101L226 78L262 52L312 30L336 58L366 74L398 112L450 140L520 190L700 240L1300 400Z"
        />
        <path
          fill="url(#zm-g-dim)"
          d="M312 30L336 58L366 74L398 112L450 140L520 190L700 240L1300 400H372L346 236L356 196L330 168L340 132L318 106L326 72Z"
        />
        <path fill="#071d26" d={CLIMB_PINES} />
        <path d={trail(goal, 1)} className="zm-trail" />
        <path d={trail(0, goal)} className="zm-trail zm-trail-done" />
        <path d="M326 34V-2" stroke="#f4fbfb" strokeWidth="2.5" strokeLinecap="round" />
        <path className="zm-flag" fill="#ff6b4a" d="M327 -2L352 6L327 14Z" />
      </svg>
      <div ref={bird} className="zm-flight" style={{ transform: `translate(${x}%, ${y}%)` }}>
        <Bird className="zm-bird" />
      </div>
      <p className="zm-left">
        {party ? (
          <b>Bugun tug‘ilgan kunim!</b>
        ) : (
          <>
            <b>{left} kun</b> qoldi tug‘ilgan kunimgacha
          </>
        )}
      </p>
    </div>
  );
}

/* ==================== DASTURLASH TILLARI (girlyanda) ==================== */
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
      { threshold: 0.2 },
    );
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

function Garland() {
  const [list, seen] = useSeen<HTMLUListElement>();

  // Sharga tegilsa, u tebranib ketadi va sekin tinchlanadi
  const push = (e: ReactPointerEvent<HTMLLIElement>) => {
    const toy = e.currentTarget.querySelector<HTMLElement>(".zm-toy");
    if (!toy || calm()) return;
    const box = e.currentTarget.getBoundingClientRect();
    const side = e.clientX < box.left + box.width / 2 ? -1 : 1;
    toy.animate(
      Array.from({ length: 25 }, (_, i) => {
        const t = i / 24;
        return { transform: `rotate(${(side * 24 * Math.sin(t * Math.PI * 7) * (1 - t) ** 1.6).toFixed(2)}deg)` };
      }),
      { duration: 2600 },
    );
  };

  return (
    <ul ref={list} className="zm-garland" data-seen={seen}>
      {SKILLS.map((s, i) => (
        <li key={s.name} style={cssVars({ "--tone": s.color, "--n": i })} onPointerDown={push}>
          <svg className="zm-wire" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 2Q50 40 100 2" />
          </svg>
          <div className="zm-toy">
            <span className="zm-ball">
              <SnowCap max={13} />
              <s.icon size={44} aria-hidden="true" />
            </span>
          </div>
          <b>{s.name}</b>
          <span>{s.note}</span>
        </li>
      ))}
    </ul>
  );
}

/* ==================== PAXTAOBOD (tungi qishloq) ==================== */
const valley = rolling(214, 15, 1.2);
const meadow = rolling(292, 12, 3.1);

/* Uy: devor, qorli tom, mo‘ri va yongan derazalar */
const HOUSES = [
  [96, 58],
  [238, 74],
  [372, 54],
  [500, 82],
  [664, 60],
  [800, 72],
  [930, 56],
  [1066, 84],
  [1216, 62],
  [1350, 74],
].map(([x, w]) => {
  const y = valley(x) + 8;
  const h = w * 0.52;
  return {
    wall: `M${x - w / 2} ${y - h}H${x + w / 2}V${y + 6}H${x - w / 2}Z`,
    chimney: `M${x + w * 0.2} ${y - h * 1.95}h${w * 0.13}v${h}h${-w * 0.13}Z`,
    roof: `M${x - w * 0.62} ${y - h + 3}L${x} ${y - h * 1.82}L${x + w * 0.62} ${y - h + 3}Q${x} ${y - h * 0.86} ${x - w * 0.62} ${y - h + 3}Z`,
    lights: [-0.27, 0.09].map((k) => `M${x + w * k} ${y - h * 0.72}h${w * 0.18}v${w * 0.2}h${-w * 0.18}Z`).join(""),
    smoke: [x + w * 0.26, y - h * 2],
  };
});
const VALLEY_PINES = forest(21, 30, 74, (x) => valley(x) - 2);
const MEADOW_PINES = [40, 150, 300, 420, 1020, 1130, 1290, 1400]
  .map((x, i) => pine(x, meadow(x) + 6, 92 + noise(i + 5) * 50))
  .join("");

function Village() {
  return (
    <section className="zm-village">
      <p>
        2005-yil 29-iyunda Andijon viloyatining Paxtaobod tumanida tug‘ilganman. Dasturchiman: veb va mobil ilovalar
        yarataman.
      </p>
      <div className="zm-valley">
        <svg viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <defs>
            <linearGradient id="zm-g-valley" x1="0" y1="200" x2="0" y2="330" gradientUnits="userSpaceOnUse">
              <stop stopColor="#8fbecb" />
              <stop offset="1" stopColor="#3d7787" />
            </linearGradient>
            <linearGradient id="zm-g-meadow" x1="0" y1="282" x2="0" y2="420" gradientUnits="userSpaceOnUse">
              <stop stopColor="#d9edf2" />
              <stop offset=".34" stopColor="#8dbac7" />
              <stop offset="1" stopColor="#0a2630" />
            </linearGradient>
            <radialGradient id="zm-g-hearth">
              <stop stopColor="#ffcf8a" stopOpacity=".62" />
              <stop offset="1" stopColor="#ffcf8a" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d={VALLEY_PINES} fill="#0f3a47" />
          <path d={hill(valley)} fill="url(#zm-g-valley)" />
          {HOUSES.map((h) => (
            <g key={h.wall}>
              <circle cx={h.smoke[0]} cy={h.smoke[1] + 66} r="74" fill="url(#zm-g-hearth)" />
              <path d={h.chimney} fill="#0c2c37" />
              <path d={h.wall} fill="#123f4c" />
              <path d={h.roof} fill="#f4fbfb" />
              <path d={h.lights} fill="#ffd98f" />
            </g>
          ))}
          <path d={MEADOW_PINES} fill="#0a2c37" />
          <path d={`${hill(meadow).slice(0, -5)}V421H0Z`} fill="url(#zm-g-meadow)" />
        </svg>
        <div className="zm-board">
          <SnowCap max={20} />
          <b>Paxtaobod</b>
          <span>Andijon viloyati</span>
        </div>
      </div>
    </section>
  );
}

/* ==================== LOYIHA (yer usti — React, yer osti — Go) ==================== */
/* So‘rov chap yo‘lakdan inga tushadi, javob o‘ng yo‘lakdan sahifaga chiqadi. Birliklar: 400 × 640 */
const curve = (p: number[]) =>
  Array.from({ length: 25 }, (_, i) => {
    const t = i / 24;
    const u = 1 - t;
    const at = (k: number) => u ** 3 * p[k] + 3 * u * u * t * p[k + 2] + 3 * u * t * t * p[k + 4] + t ** 3 * p[k + 6];
    return [at(0), at(1)];
  });
const DOWN = curve([92, 292, 34, 356, 26, 430, 112, 474]);
const RISE = curve([288, 474, 374, 430, 366, 356, 308, 292]);
const DOWN_PATH = "M92 292C34 356 26 430 112 474";
const RISE_PATH = "M288 474C374 430 366 356 308 292";

const surface = (x: number) => 292 + 7 * Math.sin(x / 92 + 0.4) + 4 * Math.sin(x / 41);
const SOIL_TOP = Array.from({ length: 141 }, (_, i) => {
  const x = -1200 + i * 20;
  return `L${x} ${surface(x).toFixed(1)}`;
}).join("");

const STONES = Array.from({ length: 74 }, (_, i) => {
  const x = -1180 + noise(i + 3) * 2760;
  const y = 336 + noise(i + 41) * 440;
  return { x, y, r: 4 + noise(i + 77) * 13, turn: noise(i + 12) * 180 };
}).filter((s) => s.x < 0 || s.x > 400 || s.y > 600);

const STEPS = {
  idle: "Tugmani bosing va sayt qanday ishlashini ko‘ring.",
  down: "So‘rov yer ostiga, serverga ketdi.",
  work: "Go so‘rovni o‘qib, javob tayyorlayapti.",
  up: "Javob tepaga qaytyapti.",
  done: "React javobni sahifada ko‘rsatdi.",
};
type Step = keyof typeof STEPS;

function Gopher() {
  return (
    <svg className="zm-gopher" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="33" cy="32" r="10" fill="#8a5638" />
      <circle cx="87" cy="32" r="10" fill="#8a5638" />
      <path fill="#b67a50" d="M20 122C15 66 24 18 60 18S105 66 100 122Z" />
      <ellipse cx="60" cy="100" rx="25" ry="26" fill="#e8c39b" />
      <circle cx="45" cy="50" r="13" fill="#fff" />
      <circle cx="75" cy="50" r="13" fill="#fff" />
      <circle cx="48" cy="52" r="5.500" fill="#2a1a16" />
      <circle cx="72" cy="52" r="5.500" fill="#2a1a16" />
      <circle cx="50" cy="50" r="1.800" fill="#fff" />
      <circle cx="74" cy="50" r="1.800" fill="#fff" />
      <path fill="#fff" d="M55 74h10v9q0 3-3 3h-4q-3 0-3-3Z" />
      <path stroke="#d8c3b0" strokeWidth="1.200" d="M60 75v11" />
      <ellipse cx="52.500" cy="70" rx="9.500" ry="7.500" fill="#f1d8b8" />
      <ellipse cx="67.500" cy="70" rx="9.500" ry="7.500" fill="#f1d8b8" />
      <ellipse cx="60" cy="63" rx="6.500" ry="4.800" fill="#4a2c22" />
      <path fill="#00a7c9" d="M19 90Q60 106 101 90L102 101Q60 119 18 101Z" />
      <path fill="#ffb84d" d="M29 35Q31 7 60 7T91 35Q60 25 29 35Z" />
      <circle cx="60" cy="20" r="7.500" fill="#c97a1e" />
      <circle cx="60" cy="20" r="5" fill="#fffbe0" />
    </svg>
  );
}

function Project() {
  const [box, seen] = useSeen<HTMLElement>();
  const packet = useRef<HTMLSpanElement>(null);
  const page = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const alive = useRef(true);
  const [step, setStep] = useState<Step>("idle");

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const wait = (ms: number) => new Promise((done) => window.setTimeout(done, ms));

  const travel = async (points: number[][]) => {
    if (calm() || !packet.current) return wait(500);
    const frames = points.map(([x, y], i) => ({
      transform: `translate(${(x / 4).toFixed(2)}%, ${(y / 6.4).toFixed(2)}%)`,
      opacity: i === 0 || i === points.length - 1 ? 0 : 1,
    }));
    await packet.current
      .animate(frames, { duration: 1150, easing: "cubic-bezier(0.5, 0, 0.4, 1)" })
      .finished.catch(() => {});
  };

  const send = async () => {
    if (busy.current) return;
    busy.current = true;
    const plan: [Step, () => Promise<unknown>][] = [
      ["down", () => travel(DOWN)],
      ["work", () => wait(1500)],
      ["up", () => travel(RISE)],
    ];
    for (const [name, run] of plan) {
      setStep(name);
      await run();
      if (!alive.current) return;
    }
    setStep("done");
    if (!calm()) {
      page.current?.animate([{ opacity: 0.75 }, { opacity: 0 }], { duration: 900, easing: "ease-out" });
    }
    busy.current = false;
  };

  return (
    <section ref={box} className="zm-project" data-seen={seen} data-step={step}>
      <div className="zm-project-in">
        <div className="zm-about">
          <h2>Mening loyiham</h2>
          <p>
            Bu saytni ikki qismdan yig‘dim. Siz ko‘radigan sahifalar <b>React</b>’da, ularning orqasidagi server esa{" "}
            <b>Go</b>’da yozilgan.
          </p>
        </div>

        <div className="zm-stage">
          <svg className="zm-soil" viewBox="0 0 400 640" aria-hidden="true">
            <defs>
              <linearGradient id="zm-g-soil" x1="0" y1="290" x2="0" y2="860" gradientUnits="userSpaceOnUse">
                <stop stopColor="#6b4a40" />
                <stop offset=".3" stopColor="#4a3230" />
                <stop offset=".72" stopColor="#2b2a30" />
                <stop offset="1" stopColor="#0a2630" />
              </linearGradient>
              <linearGradient id="zm-g-crust" x1="0" y1="286" x2="0" y2="330" gradientUnits="userSpaceOnUse">
                <stop stopColor="#f4fbfb" />
                <stop offset="1" stopColor="#a9ccd6" />
              </linearGradient>
              <radialGradient id="zm-g-room" cx="200" cy="452" r="172" gradientUnits="userSpaceOnUse">
                <stop stopColor="#ffe3b3" />
                <stop offset=".5" stopColor="#f3b877" />
                <stop offset="1" stopColor="#b5683f" />
              </radialGradient>
            </defs>
            <path fill="url(#zm-g-soil)" d={`M-1200 1200${SOIL_TOP}L1600 1200Z`} />
            {STONES.map((s) => (
              <ellipse
                key={s.x}
                cx={s.x}
                cy={s.y}
                rx={s.r}
                ry={s.r * 0.66}
                transform={`rotate(${s.turn} ${s.x} ${s.y})`}
                fill="#8b6a5c"
                opacity=".34"
              />
            ))}
            <path
              fill="url(#zm-g-crust)"
              d={`M-1200 300${SOIL_TOP}L1600 316${Array.from({ length: 71 }, (_, i) => `Q${1580 - i * 40} ${i % 2 ? 314 : 334} ${1560 - i * 40} 314`).join("")}Z`}
            />
            {[DOWN_PATH, RISE_PATH].map((d) => (
              <g key={d} fill="none" strokeLinecap="round">
                <path d={d} stroke="#2e1f20" strokeWidth="44" />
                <path d={d} stroke="#57392f" strokeWidth="34" />
                <path d={d} stroke="#ffdca8" strokeOpacity=".5" strokeWidth="2.500" strokeDasharray="0.1 11" />
              </g>
            ))}
            <path
              fill="url(#zm-g-room)"
              stroke="#2e1f20"
              strokeWidth="6"
              d="M52 470C48 402 104 366 200 364S352 402 348 470C347 516 322 536 272 538H128C78 536 53 516 52 470Z"
            />
            <path fill="#7a4630" d="M56 498Q200 484 344 498C338 526 316 537 272 538H128C84 537 62 526 56 498Z" />
            {/* Server javoni */}
            <path fill="#143c48" d="M80 412q0-7 7-7h42q7 0 7 7v94H80Z" />
            {[418, 440, 462, 484].map((y, i) => (
              <g key={y}>
                <path fill="#245f6e" d={`M86 ${y}h44v15h-44Z`} />
                <circle className="zm-led" cx="94" cy={y + 7.5} r="3" fill="#7dffc4" style={cssVars({ "--n": i })} />
                <path stroke="#0d2f3a" strokeWidth="2.500" d={`M106 ${y + 7.5}h18`} />
              </g>
            ))}
          </svg>

          <a href={PROJECT.url} target="_blank" rel="noopener noreferrer" className="zm-window">
            <SnowCap max={17} />
            <span className="zm-bar">
              <i />
              <i />
              <i />
              <span>{PROJECT.name}</span>
            </span>
            <span className="zm-screen">
              <SiReact className="zm-atom" aria-hidden="true" />
              <span>
                <b>React</b>
                Siz ko‘radigan qism
              </span>
              <span ref={page} className="zm-flash" />
            </span>
            <span className="zm-open">
              Saytni ko‘rish <ExternalLink size={19} aria-hidden="true" />
            </span>
          </a>

          <div className="zm-worker">
            <Gopher />
            <svg className="zm-desk" viewBox="0 0 120 60" aria-hidden="true">
              <path fill="#143c48" d="M34 8q0-5 5-5h42q5 0 5 5v32H34Z" />
              <circle cx="60" cy="22" r="5" fill="#6fe3f5" />
              <path fill="#5d3323" d="M6 40h108v8H6Z" />
              <path fill="#472518" d="M16 48h8v12h-8ZM96 48h8v12h-8Z" />
              <ellipse className="zm-paw" cx="28" cy="38" rx="9" ry="6.500" fill="#8a5638" />
              <ellipse className="zm-paw" cx="92" cy="38" rx="9" ry="6.500" fill="#8a5638" />
            </svg>
          </div>
          <p className="zm-label">
            <b>Go</b>
            Sayt serveri
          </p>
          <span ref={packet} className="zm-packet" aria-hidden="true" />
        </div>

        <div className="zm-demo">
          <p role="status">{STEPS[step]}</p>
          <button type="button" className="zm-send" onClick={send} aria-disabled={step !== "idle" && step !== "done"}>
            <SnowCap max={11} />
            So‘rov yuborish
          </button>
        </div>
      </div>
    </section>
  );
}

/* ==================== TONG ==================== */
function Dawn() {
  return (
    <section className="zm-dawn">
      <span className="zm-sunrise" aria-hidden="true" />
      <svg viewBox="0 0 1440 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        {FAR_PEAKS.map((p) => (
          <g key={p.body}>
            <path d={p.body} fill="url(#zh-g-lit)" />
            <path d={p.shade} fill="url(#zh-g-dim)" />
          </g>
        ))}
        {RANGES.map((r) => (
          <path key={r.name} d={r.d} fill={r.fill} />
        ))}
      </svg>
      <h2>Menga yozing</h2>
      <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" className="zm-write">
        <SnowCap max={13} />
        <Send size={20} aria-hidden="true" /> Telegramda yozish
      </a>
    </section>
  );
}

/* ==================== FUTBOL ==================== */
const pent = (cx: number, cy: number, r: number, turn: number) =>
  `M${Array.from({ length: 5 }, (_, i) => {
    const a = turn + (i * Math.PI * 2) / 5;
    return `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
  }).join("L")}Z`;
const UP = -Math.PI / 2;
const RIM = Array.from({ length: 5 }, (_, i) => UP + (i * Math.PI * 2) / 5);
const PATCHES =
  pent(50, 50, 17, UP) + RIM.map((a) => pent(50 + Math.cos(a) * 47, 50 + Math.sin(a) * 47, 16, a)).join("");
const SEAMS = RIM.map((a) => {
  const at = (r: number, turn = 0) => `${50 + Math.cos(a + turn) * r} ${50 + Math.sin(a + turn) * r}`;
  return `M${at(17)}L${at(32)}M${at(38, 0.36)}L${at(38, 0.9)}`;
}).join("");

const NET = [
  ...Array.from({ length: 19 }, (_, i) => `M${12 + i * 15.3} 6L${30 + i * 13.3} 124`),
  ...Array.from({ length: 8 }, (_, i) => `M${8 + i * 2.6} ${16 + i * 15}H${292 - i * 2.6}`),
].join("");

const STAND_PINES = Array.from({ length: 22 }, (_, i) => pine(i * 20 - 6, 118, 34 + noise(i + 31) * 40)).join("");

type Result = { key: number; goal: boolean };

function Pitch() {
  const goal = useRef<HTMLButtonElement>(null);
  const net = useRef<SVGPathElement>(null);
  const ball = useRef<HTMLSpanElement>(null);
  const keeper = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const alive = useRef(true);
  const [score, setScore] = useState({ goals: 0, shots: 0 });
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const shoot = async (e: ReactMouseEvent) => {
    const frame = goal.current;
    const b = ball.current;
    const k = keeper.current;
    if (busy.current || !frame || !b || !k) return;
    busy.current = true;

    const g = frame.getBoundingClientRect();
    const from = b.getBoundingClientRect();
    const bird = k.getBoundingClientRect();
    const inside = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
    // Klaviatura bilan bosilganda joy tasodifiy tanlanadi
    const aim = e.detail
      ? { x: (e.clientX - g.left) / g.width, y: (e.clientY - g.top) / g.height }
      : { x: Math.random(), y: Math.random() };
    const x = inside(aim.x, 0.09, 0.91);
    const y = inside(aim.y, 0.18, 0.84);

    // Darvozabon taxmin qilib bir tomonga sakraydi
    const guess = [0.2, 0.5, 0.8][Math.floor(Math.random() * 3)];
    const saved = Math.abs(guess - x) < 0.17;
    const kx = g.left + g.width * (saved ? x : guess) - (bird.left + bird.width / 2);
    const ky = saved ? g.top + g.height * y - (bird.top + bird.height / 2) : -g.height * 0.16;
    const lean = Math.sign(kx) * Math.min(62, Math.abs(kx) * 0.6);

    const dx = g.left + g.width * x - (from.left + from.width / 2);
    const dy = g.top + g.height * y - (from.top + from.height / 2);
    const small = 0.5;
    const speed = calm() ? 0.01 : 1;
    const flight = 560 * speed;

    const fly = b.animate(
      Array.from({ length: 21 }, (_, i) => {
        const t = i / 20;
        const lift = Math.sin(t * Math.PI) * g.height * 0.32;
        const bend = Math.sin(t * Math.PI) * dx * 0.16;
        return {
          transform: `translate(${dx * t + bend}px, ${dy * t - lift}px) rotate(${t * 560}deg) scale(${1 - (1 - small) * t})`,
        };
      }),
      { duration: flight, easing: "cubic-bezier(0.2, 0.7, 0.5, 1)", fill: "forwards" },
    );
    const dive = k.animate([{ transform: "none" }, { transform: `translate(${kx}px, ${ky}px) rotate(${lean}deg)` }], {
      duration: flight * 0.86,
      delay: flight * 0.14,
      easing: "cubic-bezier(0.2, 0.7, 0.3, 1)",
      fill: "forwards",
    });
    await fly.finished.catch(() => {});
    if (!alive.current) return;

    setScore((s) => ({ goals: s.goals + (saved ? 0 : 1), shots: s.shots + 1 }));
    setResult((r) => ({ key: (r?.key ?? 0) + 1, goal: !saved }));

    const end = `translate(${dx}px, ${dy}px) rotate(560deg) scale(${small})`;
    const floor = g.bottom - from.height * small * 0.5 - (from.top + from.height / 2);
    const after = saved
      ? // qaytgan to‘p oldinga dumalaydi
        [
          { transform: end },
          { transform: `translate(${dx * 1.35}px, ${-from.height * 0.2}px) rotate(120deg) scale(0.85)`, opacity: 0 },
        ]
      : [
          { transform: end, easing: "ease-in" },
          {
            transform: `translate(${dx}px, ${floor}px) rotate(640deg) scale(${small})`,
            easing: "ease-out",
            offset: 0.4,
          },
          {
            transform: `translate(${dx}px, ${floor - g.height * 0.1}px) rotate(690deg) scale(${small})`,
            easing: "ease-in",
            offset: 0.6,
          },
          { transform: `translate(${dx}px, ${floor}px) rotate(720deg) scale(${small})` },
        ];
    if (!saved) {
      net.current?.animate(
        [
          { transform: "none" },
          { transform: "scale(1.02, 1.09)" },
          { transform: "scale(0.995, 0.97)" },
          { transform: "none" },
        ],
        { duration: 620 * speed, easing: "ease-out" },
      );
    }
    const rest = b.animate(after, { duration: 900 * speed, fill: "forwards" });
    await rest.finished.catch(() => {});
    if (!alive.current) return;

    // Hamma o‘z joyiga qaytadi
    k.animate([{ transform: getComputedStyle(k).transform }, { transform: "none" }], {
      duration: 480 * speed,
      easing: "cubic-bezier(0.34, 1.4, 0.64, 1)",
    });
    dive.cancel();
    fly.cancel();
    rest.cancel();
    b.animate(
      [
        { transform: "translateY(-60px) scale(0.6)", opacity: 0 },
        { transform: "none", opacity: 1 },
      ],
      {
        duration: 420 * speed,
        easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
    );
    busy.current = false;
  };

  return (
    <div className="zm-pitch">
      <SnowCap max={20} />
      <div className="zm-field">
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="zm-g-snow" x1="0" y1="116" x2="0" y2="300" gradientUnits="userSpaceOnUse">
              <stop stopColor="#a5ccd6" />
              <stop offset=".4" stopColor="#dceef2" />
              <stop offset="1" stopColor="#8fbcc8" />
            </linearGradient>
          </defs>
          <path fill="#0d3542" d={STAND_PINES} />
          <path fill="url(#zm-g-snow)" d="M-300 118Q-100 110 60 115T340 114T700 118V300H-300Z" />
          <path
            fill="none"
            stroke="#4e8c9d"
            strokeOpacity=".5"
            strokeWidth="2.5"
            d="M-300 186H700M92 186L66 214H334L308 186M30 186L-26 262H426L370 186"
          />
          <ellipse cx="200" cy="262" rx="7" ry="2.6" fill="#4e8c9d" opacity=".6" />
        </svg>
        <span className="zm-lamp" />
        <span className="zm-lamp" />

        <button ref={goal} type="button" className="zm-goal" onClick={shoot} aria-label="Darvozaga zarba berish">
          <SnowCap max={11} />
          <svg viewBox="0 0 300 130" preserveAspectRatio="none" aria-hidden="true">
            <path ref={net} className="zm-net" d={NET} />
            <path className="zm-posts" d="M4 130V4H296V130" />
          </svg>
        </button>
        <span ref={keeper} className="zm-keeper">
          <Bird />
        </span>
        <span className="zm-shadow" />
        <span ref={ball} className="zm-football">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <clipPath id="zm-round">
              <circle cx="50" cy="50" r="48" />
            </clipPath>
            <circle cx="50" cy="50" r="48" fill="#fbfeff" />
            <g clipPath="url(#zm-round)">
              <path d={PATCHES} fill="#0d2f3a" />
              <path d={SEAMS} fill="none" stroke="#0d2f3a" strokeWidth="3" />
              <path d="M8 66A48 48 0 0 0 92 66A60 60 0 0 1 8 66Z" fill="#3b7183" opacity=".35" />
            </g>
          </svg>
        </span>
        {result && (
          <span key={result.key} className="zm-result" data-goal={result.goal} aria-hidden="true">
            {result.goal ? "Gol!" : "Qush ushladi!"}
          </span>
        )}
      </div>
      <p className="zm-score" role="status">
        <span>
          <b>{score.goals}</b> gol
        </span>
        <span>
          <b>{score.shots}</b> zarba
        </span>
      </p>
    </div>
  );
}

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

/* ---------- Osmon ---------- */
.zh-aurora {
  position: absolute;
  left: -20%;
  top: 4%;
  width: 140%;
  height: 34%;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgb(120 240 205 / 0.34), rgb(90 200 220 / 0.12) 55%, transparent);
  animation: zh-aurora 15s ease-in-out infinite alternate;
  will-change: transform, opacity;
}
.zh-aurora + .zh-aurora {
  top: 20%;
  left: 5%;
  height: 22%;
  background: radial-gradient(closest-side, rgb(150 215 255 / 0.32), transparent);
  animation-duration: 21s;
  animation-direction: alternate-reverse;
}
@keyframes zh-aurora {
  from { opacity: 0.45; transform: translate(-12%, 6%) rotate(-13deg) scaleX(0.8); }
  to { opacity: 1; transform: translate(12%, -6%) rotate(-7deg) scaleX(1.15); }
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

/* ---------- Umumiy ---------- */
.zm { --peaks: 300px; }
.zm b { font-weight: 700; }
.zm h2 {
  font-size: clamp(1.9rem, 7.6vw, 3.4rem);
  font-weight: 800;
  line-height: 1.08;
  letter-spacing: -0.045em;
  text-wrap: balance;
}
.zm .zm-back, .zm .zm-write {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  color: var(--ground);
  font-weight: 600;
  white-space: nowrap;
  box-shadow: inset 0 1.5px 0 rgb(255 255 255 / 0.55), inset 0 -10px 18px -10px rgb(150 40 20 / 0.35), 0 16px 30px -14px rgb(0 8 14 / 0.9);
  transition: transform 0.45s var(--spring);
}
.zm :is(.zm-back, .zm-write):active { transform: scale(0.95); transition-duration: 0.08s; }
.zm .zm-back {
  z-index: 3;
  align-self: flex-start;
  height: 50px;
  padding: 0 22px 0 16px;
  border-radius: 25px;
  background: linear-gradient(#ffe3ca, var(--peach) 60%);
}
.zm .zm-write {
  width: min(100%, 340px);
  height: 60px;
  margin-inline: auto;
  border-radius: 30px;
  background: linear-gradient(#ff8a68, var(--red) 60%);
  font-size: 1.06rem;
}
.zm-age li, .zm-hello, .zm-pitch {
  position: relative;
  background: linear-gradient(168deg, #22616f, #13404d 46%, #0d3340);
  box-shadow: inset 0 0 0 1px rgb(214 238 243 / 0.12), inset 0 1px 0 rgb(255 255 255 / 0.28), 0 28px 50px -26px rgb(0 8 14 / 0.9);
}

/* ---------- Bosh qism: yosh ---------- */
.zm-hero {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: min(100svh, 1100px);
  padding: max(28px, env(safe-area-inset-top)) var(--edge) 0;
  overflow: clip;
}
.zm .zh-scene { background: linear-gradient(#041821, #0f3f51 42%, #2f7480 66%, #c79d86 86%, #f3b88f 96%); }
.zm .zh-near, .zm .zh-front { display: none; }
.zm .zh-far { opacity: 0.6; }
.zm .zh-scene::after {
  content: "";
  position: absolute;
  inset: auto 0 0;
  height: 130px;
  background: linear-gradient(transparent, var(--ground) 92%);
}
.zm-intro {
  position: relative;
  z-index: 2;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding-block: 26px 22px;
}
.zm h1 { font-size: min(8.7vw, 5.4svh, 4rem); line-height: 1.05; letter-spacing: -0.045em; white-space: nowrap; }
.zm h1 > span { display: block; animation: zm-in 1.1s 0.15s var(--ease) both; }
@keyframes zm-in { from { opacity: 0; transform: translateY(50px); } }
.zm-age { width: min(100%, 620px); }
.zm-years {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 0.09em;
  font-size: min(46vw, 25svh, 17rem);
  font-weight: 800;
  line-height: 0.96;
  letter-spacing: -0.055em;
  animation: zm-in 1.2s 0.3s var(--ease) both;
}
.zm-years .zh-ice { padding: 0.02em 0.06em 0.02em 0.02em; background-image: linear-gradient(#fff3e2 10%, #ffd0a6 55%, #ff9a78 95%); }
.zm-years > span:last-child { font-size: 0.27em; letter-spacing: -0.04em; }
.zm-age ul { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; margin-top: 20px; animation: zm-in 1.2s 0.45s var(--ease) both; }
.zm-age li {
  display: grid;
  justify-items: center;
  padding: 11px 0 9px;
  border-radius: 20px;
  color: var(--mist);
  font-size: clamp(0.75rem, 3.2vw, 0.94rem);
  line-height: 1.3;
}
.zm-roll { display: flex; color: var(--snow); font-size: clamp(1.6rem, 7.4vw, 2.7rem); line-height: 1.15; }
.zm-digit { position: relative; display: block; width: 0.63em; height: 1.15em; overflow: hidden; text-align: center; }
.zm-digit b { position: absolute; inset: 0; animation: zm-roll-in 0.5s var(--ease); }
.zm-digit .zm-digit-old { opacity: 0; animation: zm-roll-out 0.5s var(--ease); }
@keyframes zm-roll-in { from { opacity: 0; transform: translateY(-85%); } }
@keyframes zm-roll-out {
  from { opacity: 1; transform: none; }
  to { opacity: 0; transform: translateY(85%); }
}

/* ---------- Cho‘qqiga yo‘l ---------- */
.zm-climb {
  position: relative;
  z-index: 1;
  flex: none;
  width: min(100%, 58svh, 640px);
  aspect-ratio: 2;
  animation: zm-rise 1.5s var(--ease) both;
}
@keyframes zm-rise { from { transform: translateY(60%); } }
.zm-climb > svg { position: absolute; inset: 0; overflow: visible; }
.zm-trail { fill: none; stroke: var(--red); stroke-width: 3.2; stroke-linecap: round; stroke-dasharray: 0.1 8; opacity: 0.6; }
.zm-trail-done { stroke-dasharray: none; opacity: 1; }
.zm-flag { transform-box: fill-box; transform-origin: 0 50%; }
.zm-flight { position: absolute; inset: 0; pointer-events: none; will-change: transform; }
.zm-bird { position: absolute; left: -24px; top: -46px; width: 48px; transform: scaleX(-1); }
.zm-left {
  position: absolute;
  z-index: 2;
  bottom: 9%;
  left: 50%;
  width: max-content;
  transform: translateX(-50%);
  font-size: 1rem;
}
.zm-left b { font-size: 1.3em; letter-spacing: -0.03em; }

/* ---------- Bo‘limlar ---------- */
.zm-body {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 104px;
  width: min(1120px, 100%);
  margin-inline: auto;
  padding: 40px var(--edge) 40px;
}
/* ---------- Paxtaobod ---------- */
.zm-body > section, .zm-village, .zm-project, .zm-dawn { position: relative; z-index: 2; }
.zm-village { padding-top: 64px; }
.zm .zm-village > p {
  width: min(100% - var(--edge) * 2, 25em);
  margin-inline: auto;
  font-size: clamp(1.4rem, 5.9vw, 2.3rem);
  font-weight: 500;
  line-height: 1.34;
  letter-spacing: -0.03em;
  text-wrap: pretty;
}
.zm-valley { position: relative; height: clamp(410px, 108vw, 540px); }
.zm-valley > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.zm-board {
  position: absolute;
  z-index: 1;
  left: 50%;
  bottom: 17%;
  display: grid;
  justify-items: center;
  width: min(74vw, 350px);
  padding: 20px 12px 18px;
  border-radius: 22px;
  color: var(--ground);
  background: linear-gradient(#ffe6d0, var(--peach) 70%);
  box-shadow: inset 0 0 0 5px var(--peach), inset 0 0 0 7px rgb(10 38 48 / 0.75), 0 24px 40px -18px rgb(0 8 14 / 0.9);
  transform: translateX(-50%);
}
.zm-board b { font-size: clamp(1.8rem, 8.4vw, 2.7rem); font-weight: 800; line-height: 1.12; letter-spacing: -0.045em; }
.zm-board > span { font-size: 1.05rem; font-weight: 500; }
.zm-board::before, .zm-board::after {
  content: "";
  position: absolute;
  z-index: -1;
  top: calc(100% - 2px);
  left: 17%;
  width: 14px;
  height: 62px;
  border-radius: 0 0 6px 6px;
  background: linear-gradient(90deg, #7c5a48, #4c352b);
}
.zm-board::after { left: auto; right: 17%; }

/* ---------- Loyiha ---------- */
.zm-project { overflow: clip; padding-top: 70px; }
.zm-project::after {
  content: "";
  position: absolute;
  z-index: 0;
  inset: auto 0 0;
  height: 130px;
  background: linear-gradient(rgb(10 38 48 / 0), var(--ground));
  pointer-events: none;
}
.zm-project-in { display: grid; justify-items: center; width: min(1120px, 100%); margin-inline: auto; padding-inline: var(--edge); }
.zm-about { width: 100%; }
.zm .zm-about p { max-width: 27em; margin-top: 14px; color: var(--mist); font-size: 1.12rem; text-wrap: pretty; }
.zm-about p b { color: var(--snow); }
.zm-stage { position: relative; width: min(100% + 24px, 440px); margin: 22px -12px 0; aspect-ratio: 400 / 572; }
.zm-soil { position: absolute; left: 0; top: 0; width: 100%; height: auto; overflow: visible; }
.zm .zm-window {
  position: absolute;
  z-index: 1;
  left: 8%;
  top: 3.4%;
  width: 84%;
  height: 48.4%;
  display: flex;
  flex-direction: column;
  border-radius: 24px 24px 14px 14px;
  background: linear-gradient(168deg, #22616f, #13404d 60%);
  box-shadow: inset 0 0 0 1px rgb(214 238 243 / 0.2), inset 0 1px 0 rgb(255 255 255 / 0.35), 0 0 70px -6px rgb(97 218 251 / 0.4);
  transition: transform 0.5s var(--spring);
}
.zm .zm-window:active { transform: scale(0.98); transition-duration: 0.08s; }
.zm-bar { flex: none; display: flex; align-items: center; gap: 6px; height: 46px; padding: 0 12px 0 16px; }
.zm-bar i { width: 9px; height: 9px; border-radius: 50%; background: var(--red); }
.zm-bar i:nth-child(2) { background: #ffd76a; }
.zm-bar i:nth-child(3) { background: #62d6a4; }
.zm-bar > span {
  flex: 1;
  min-width: 0;
  margin-left: 6px;
  padding: 3px 12px;
  border-radius: 14px;
  background: rgb(5 24 32 / 0.6);
  font-size: 0.95rem;
  text-align: center;
  white-space: nowrap;
}
.zm-screen {
  position: relative;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  margin-inline: 8px;
  border-radius: 14px 14px 0 0;
  overflow: hidden;
  background: radial-gradient(circle at 26% 50%, rgb(97 218 251 / 0.32), transparent 62%), #06202b;
  color: var(--mist);
  font-size: 0.95rem;
  line-height: 1.35;
}
.zm-screen b { display: block; color: #a8ecff; font-size: 2rem; line-height: 1.15; letter-spacing: -0.045em; }
.zm .zm-atom { width: 34%; max-width: 116px; height: auto; color: #61dafb; animation: zm-spin 16s linear infinite; will-change: transform; }
@keyframes zm-spin { to { transform: rotate(360deg); } }
.zm-flash { position: absolute; inset: 0; background: #ffe3b3; opacity: 0; }
.zm-open {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  height: 54px;
  margin: 0 8px 8px;
  border-radius: 0 0 9px 9px;
  color: var(--ground);
  background: linear-gradient(#ffe3ca, var(--peach) 60%);
  font-size: 1.1rem;
  font-weight: 700;
}
.zm-led { animation: zm-led 1.9s calc(var(--n) * -0.6s) steps(2, jump-none) infinite alternate paused; }
.zm-project[data-step="work"] .zm-led { animation-duration: 0.16s; animation-play-state: running; }
@keyframes zm-led { from { opacity: 1; } to { opacity: 0.2; } }
.zm-worker { position: absolute; left: 35%; top: 69.4%; width: 27%; pointer-events: none; }
.zm-gopher { display: block; width: 100%; height: auto; transform-origin: 50% 100%; }
.zm-desk { position: absolute; left: -4%; bottom: -21%; width: 108%; height: auto; }
.zm-project[data-step="work"] .zm-gopher { animation: zm-type 0.3s ease-in-out infinite alternate; }
@keyframes zm-type { from { transform: scaleY(0.97) rotate(-1.5deg); } to { transform: scaleY(1.02) rotate(1.5deg); } }
.zm-project[data-step="work"] .zm-paw { animation: zm-paw 0.13s ease-in-out infinite alternate; }
.zm-project[data-step="work"] .zm-paw + .zm-paw { animation-delay: -0.13s; }
@keyframes zm-paw { to { transform: translateY(-6px); } }
.zm .zm-label { position: absolute; left: 64.5%; top: 72%; width: 20%; color: #43200f; font-size: clamp(0.84rem, 3.7vw, 1rem); font-weight: 600; line-height: 1.25; }
.zm-label b { display: block; font-size: 2.1em; font-weight: 800; line-height: 1.1; letter-spacing: -0.04em; }
.zm-packet { position: absolute; z-index: 2; left: 0; top: 0; width: 100%; aspect-ratio: 400 / 640; opacity: 0; pointer-events: none; }
.zm-packet::before {
  content: "";
  position: absolute;
  left: -13px;
  top: -13px;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 6px rgb(97 218 251 / 0.4), 0 0 34px 12px rgb(97 218 251 / 0.75);
}
.zm-project[data-step="up"] .zm-packet::before { box-shadow: 0 0 0 6px rgb(255 208 122 / 0.45), 0 0 34px 12px rgb(255 190 100 / 0.8); }
.zm-demo { position: relative; z-index: 1; display: grid; justify-items: center; gap: 16px; width: 100%; padding-block: 6px 130px; text-align: center; }
.zm .zm-demo p { min-height: 3em; max-width: 19em; display: grid; align-items: end; font-size: 1.12rem; font-weight: 500; }
.zm .zm-send {
  position: relative;
  height: 58px;
  padding: 0 34px;
  border-radius: 29px;
  color: #06202b;
  background: linear-gradient(#a6eefb, #4cc9e2 65%);
  box-shadow: inset 0 1.5px 0 rgb(255 255 255 / 0.7), 0 16px 30px -14px rgb(0 8 14 / 0.9);
  font-size: 1.1rem;
  font-weight: 700;
  transition: transform 0.45s var(--spring), opacity 0.3s;
}
.zm .zm-send:active { transform: scale(0.95); transition-duration: 0.08s; }
.zm .zm-send[aria-disabled="true"] { opacity: 0.55; cursor: default; }

/* ---------- Tong ---------- */
.zm-dawn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 22px;
  height: 680px;
  padding: 150px var(--edge) 0;
  overflow: clip;
  background: linear-gradient(var(--ground), #14475a 28%, #4b8893 48%, #e0a88c 68%, #ffd3a4 82%);
}
.zm-dawn > svg { position: absolute; z-index: -1; inset: auto 0 -1px; width: 100%; height: 330px; }
.zm-dawn h2 { text-align: center; }
.zm-sunrise {
  position: absolute;
  z-index: -1;
  left: 50%;
  bottom: 190px;
  width: 150px;
  height: 150px;
  margin-left: -75px;
  border-radius: 50%;
  background: #fff3d6;
  box-shadow: 0 0 60px 20px rgb(255 226 170 / 0.75), 0 0 180px 90px rgb(255 190 130 / 0.45);
}
/* Quyosh va tog‘lar surish bilan birga siljiydi (brauzer o‘zi, JavaScriptsiz) */
@supports (animation-timeline: view()) {
  .zm-sunrise { animation: zm-sunrise linear both; animation-timeline: view(); animation-range: entry 20% contain 100%; }
  .zm .zh-far { animation: zm-drift linear both; animation-timeline: scroll(); animation-range: 0 100vh; }
  .zm .zh-aurora { animation-timeline: auto; }
}
@keyframes zm-sunrise { from { transform: translateY(190px); } }
@keyframes zm-drift { to { transform: translateY(90px); } }

/* ---------- Girlyanda ---------- */
.zm-garland { display: flex; flex-wrap: wrap; row-gap: 40px; }
.zm .zm-garland { margin: 34px calc(var(--edge) * -1) 0; }
.zm-garland li { flex: 0 0 25%; position: relative; display: grid; justify-items: center; color: var(--mist); font-size: clamp(0.75rem, 3.2vw, 0.94rem); text-align: center; cursor: pointer; }
.zm-garland li:nth-child(n + 5) { flex-basis: 33.333%; }
.zm-garland li:nth-child(n + 5) .zm-ball { width: min(26vw, 124px); }
.zm-garland li > b { margin-top: 12px; color: var(--snow); font-size: 1.12rem; line-height: 1.3; }
.zm-wire { position: absolute; top: 0; left: 0; width: 100%; height: 34px; }
.zm-wire path { fill: none; stroke: #6d9aa6; stroke-width: 2.5; vector-effect: non-scaling-stroke; }
.zm-toy { position: relative; z-index: 1; padding-top: 58px; transform-origin: 50% 26px; }
.zm-toy::before {
  content: "";
  position: absolute;
  top: 27px;
  left: calc(50% - 1px);
  width: 2px;
  height: 26px;
  background: #cfe3e8;
}
.zm-ball {
  position: relative;
  display: grid;
  place-items: center;
  width: min(20.5vw, 124px);
  aspect-ratio: 1;
  border-radius: 50%;
  background:
    radial-gradient(circle at 32% 24%, rgb(255 255 255 / 0.75), rgb(255 255 255 / 0) 26%),
    radial-gradient(circle at 50% 42%, transparent 48%, rgb(0 14 24 / 0.42) 100%),
    var(--tone);
  box-shadow: 0 22px 26px -14px rgb(0 8 14 / 0.85);
}
.zm-ball::before {
  content: "";
  position: absolute;
  top: -9px;
  width: 24px;
  height: 14px;
  border-radius: 5px 5px 2px 2px;
  background: linear-gradient(90deg, #ffe9b0, #dfa24d);
}
.zm-ball > svg { color: #fff; width: 46%; height: 46%; }
.zm-garland .zm-ball { transform: translateY(-46px) scale(0.3); opacity: 0; }
.zm-garland[data-seen="true"] .zm-ball { transform: none; opacity: 1; transition: transform 0.9s calc(var(--n) * 0.09s) var(--spring), opacity 0.2s calc(var(--n) * 0.09s); }

.zm .zm-hello {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 34px;
  margin-top: 64px;
  padding: 26px 26px 28px;
  border-radius: 32px;
}
.zm-hello > .zh-ice { font-size: clamp(3.4rem, 17vw, 6rem); font-weight: 800; line-height: 1.1; letter-spacing: -0.055em; padding-right: 0.06em; }
.zm-hello p { max-width: 24em; color: var(--mist); }
.zm-hello p b { display: block; color: var(--snow); font-size: 1.4rem; line-height: 1.3; letter-spacing: -0.03em; }

/* ---------- Futbol ---------- */
.zm-keep { white-space: nowrap; }
.zm-sport h2 { font-size: clamp(1.7rem, 9.4vw, 4.6rem); line-height: 1.04; }
.zm-sport h2 .zh-ice { display: block; padding: 0.04em 0.05em 0.16em 0; background-image: linear-gradient(#fff3e2 10%, #ffd0a6 55%, #ff9a78 95%); }
.zm .zm-sport > p { margin-top: 8px; color: var(--mist); font-size: 1.06rem; }
.zm-pitch { margin-top: 44px; border-radius: 32px; }
.zm-field {
  position: relative;
  overflow: hidden;
  aspect-ratio: 1 / 1.06;
  border-radius: 32px 32px 0 0;
  background: linear-gradient(#06202b, #17586a 40%);
  isolation: isolate;
}
.zm-field > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.zm-lamp { position: absolute; top: 5%; left: 6%; width: 40px; height: 14px; border-radius: 4px; background: #fffbe9; }
.zm-lamp + .zm-lamp { left: auto; right: 6%; }
.zm-lamp::before {
  content: "";
  position: absolute;
  inset: -90px -110px;
  background: radial-gradient(closest-side, rgb(255 246 214 / 0.55), rgb(255 246 214 / 0.12) 45%, transparent);
}
.zm .zm-goal { position: absolute; left: 13%; right: 13%; top: 25%; height: 37.5%; cursor: crosshair; }
.zm-goal svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.zm-net { fill: rgb(6 32 43 / 0.16); stroke: rgb(255 255 255 / 0.62); stroke-width: 1.2; transform-origin: 50% 0; }
.zm-posts { fill: none; stroke: #fff; stroke-width: 7; stroke-linejoin: round; }
.zm-keeper { position: absolute; left: 41.5%; top: 45%; width: 17%; pointer-events: none; }
.zm-keeper svg { display: block; width: 100%; }
.zm-football, .zm-shadow { position: absolute; left: 42.5%; bottom: 7%; width: 15%; aspect-ratio: 1; pointer-events: none; }
.zm-football { will-change: transform; }
.zm-football svg { display: block; width: 100%; height: 100%; }
.zm-shadow { bottom: 5%; aspect-ratio: 4; border-radius: 50%; background: radial-gradient(closest-side, rgb(8 44 58 / 0.6), transparent); }
.zm-result {
  position: absolute;
  z-index: 3;
  inset: 6% 0 auto;
  color: var(--snow);
  font-size: clamp(2rem, 9vw, 4rem);
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.05em;
  text-align: center;
  text-shadow: 0 4px 18px rgb(0 14 22 / 0.7);
  pointer-events: none;
  opacity: 0;
  animation: zm-result 1.5s var(--ease);
}
.zm-result[data-goal="true"] { color: #ffd76a; font-size: clamp(3.4rem, 17vw, 6.4rem); }
@keyframes zm-result {
  from { opacity: 0; transform: scale(0.4) rotate(-6deg); }
  18%, 74% { opacity: 1; transform: none; }
  to { opacity: 0; transform: translateY(-24px); }
}
.zm .zm-score { display: flex; justify-content: center; gap: 44px; padding: 14px 24px 18px; color: var(--mist); }
.zm-score b { margin-right: 4px; color: var(--snow); font-size: 1.9rem; line-height: 1.2; letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }

/* ---------- Ekran o‘lchamlari ---------- */
@media (max-width: 599px) { .zm { --peaks: 225px; } }
@media (max-width: 359px) { .zm { --edge: 14px; } .zm-age ul { gap: 6px; } }
@media (max-width: 599px) and (max-height: 600px) {
  .zm { --peaks: 170px; }
  .zm-hero { padding-top: 22px; }
  .zm-intro { padding-block: 14px 10px; }
  .zm-age ul { margin-top: 14px; }
  .zm-climb { width: 46svh; }
  .zm-left { font-size: 0.94rem; bottom: 5%; }
}
@media (min-width: 720px) {
  .zm-project { --s: 380px; }
  .zm-project-in { grid-template: calc(var(--s) * 0.6) auto / minmax(0, 1fr) var(--s); column-gap: 44px; justify-items: start; }
  .zm-about { align-self: center; }
  .zm-stage { grid-area: 1 / 2 / 3 / 3; width: var(--s); margin: 0 0 140px; }
  .zm-demo { justify-items: start; align-content: start; padding-block: calc(var(--s) * 0.28) 60px; text-align: left; }
  .zm-garland li:nth-child(n) { flex: 1 1 0; }
  .zm-garland li:nth-child(n) .zm-ball { width: min(10.5vw, 118px); }
  .zm-field { aspect-ratio: 16 / 9; }
  .zm .zm-goal { left: 25%; right: 25%; top: 17%; height: 49%; }
  .zm-keeper { left: 45%; top: 40%; width: 10%; }
  .zm-football, .zm-shadow { left: 45.75%; width: 8.5%; }
  .zm-sport { text-align: center; }
  .zm .zm-score { gap: 64px; }
}
@media (min-width: 960px) {
  .zm-body { gap: 140px; padding-top: 110px; }
  .zm-valley { height: 560px; }
  .zm-project { --s: 500px; padding-top: 90px; }
  .zm .zm-about p, .zm .zm-demo p { font-size: 1.35rem; }
  .zm .zm-hello { padding: 34px 44px; }
}
/* Yonboshlatilgan telefon: yosh chapda, tog‘ o‘ngda */
@media (orientation: landscape) and (max-height: 500px) {
  .zm { --peaks: 130px; }
  .zm-hero { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); column-gap: 30px; align-items: end; padding-top: 18px; }
  .zm .zm-back { position: absolute; top: 18px; right: var(--edge); height: 44px; }
  .zm-intro { height: 100%; padding-block: 0 36px; }
  .zm h1 { font-size: min(4.4vw, 10svh); }
  .zm-years { font-size: 38svh; }
  .zm-age ul { margin-top: 12px; }
  .zm-roll { font-size: 1.7rem; }
  .zm-climb { width: 100%; }
}

@media (prefers-reduced-motion: reduce) {
  .zh-snow, .zh-sky-snow { display: none; }
  .zh *, .zh *::before, .zh *::after { animation: none !important; transition: none !important; }
}
`;

/* ==================== SAHIFA ==================== */
export default function News() {
  const sky = useSnow();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="zh zm">
      <style>{CSS}</style>
      <div ref={sky} className="zh-sky-snow" aria-hidden="true" />
      <FarSnow />
      <SnowGround />

      <main>
        <header className="zm-hero">
          <Scenery />
          <Link to="/" className="zm-back">
            <SnowCap max={12} />
            <ArrowLeft size={20} /> Bosh sahifa
          </Link>
          <div className="zm-intro">
            <h1>
              <span>
                Erkinov Ziyodullo
                <SnowCap text rate={1.6} />
              </span>
            </h1>
            <Age />
          </div>
          <Climb />
        </header>

        <Village />
        <Project />

        <div className="zm-body">
          <section>
            <h2>Biladigan dasturlash tillarim</h2>
            <Garland />
            <div className="zm-hello">
              <SnowCap max={16} />
              <span className="zh-ice" lang="en">
                Hello!
                <SnowCap text rate={1.6} />
              </span>
              <p>
                <b>Ingliz tili</b>
                Chet tillaridan ingliz tilini bilaman.
              </p>
            </div>
          </section>

          <section className="zm-sport">
            <h2>
              <span className="zh-ice">
                “Futbolsiz hayot <span className="zm-keep">bo‘lmaydi-da!”</span>
                <SnowCap text rate={1.6} />
              </span>
            </h2>
            <p>Eng sevimli sport turim futbol. Darvozaga bosing va gol uring.</p>
            <Pitch />
          </section>
        </div>
        <Dawn />
      </main>
    </div>
  );
}
