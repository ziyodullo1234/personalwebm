import { useLayoutEffect, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, FormEvent, PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ExternalLink, Send, Undo2, X } from "lucide-react";
import { FaJava } from "react-icons/fa";
import { SiDjango, SiFlutter, SiGo, SiHtml5, SiPython, SiReact } from "react-icons/si";

/* ==================== MA’LUMOTLAR ==================== */
const BIRTH = { year: 2005, month: 6, day: 29 }; // 29-iyun 2005
const TELEGRAM = "https://t.me/erkinovziyodullo";

// Loyiha saytining kichik rasmi (alohida fayl bo‘lmasin deb shu yerda)
const SHOT =
  "data:image/webp;base64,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";

const PROJECT = { name: "erkinov-ziyodullo.uz", url: "https://erkinov-ziyodullo.uz/", shot: SHOT };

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
      if (document.hidden || root.querySelector('.zm-studio[data-open="true"]')) return; // chizayotganda qor dam oladi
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

/* ==================== MUZLAGAN OYNA: barmoq bilan artiladi ==================== */
/* Barmoq izi: “Hello!” bitta-bitta chiziq bilan yoziladi. Birliklar: 260 × 120 */
const SCRIBBLE = [
  "M22 20Q19 60 21 101",
  "M62 15Q59 58 63 99",
  "M21 62Q40 54 62 57",
  "M79 77Q99 78 104 66Q104 51 91 52Q75 57 78 80Q84 103 109 90",
  "M129 14Q124 60 130 99",
  "M152 11Q147 58 153 98",
  "M190 53Q170 54 170 78Q174 101 193 97Q211 91 208 70Q203 54 188 54",
  "M238 14Q235 46 236 73",
  "M236 97V98",
];
const WALL_LIGHTS = [
  [70, 52],
  [104, 66],
  [140, 72],
  [176, 66],
  [210, 52],
  [244, 66],
  [280, 72],
  [316, 66],
  [350, 52],
];

/* Oyna ortidagi issiq xona */
function Room() {
  return (
    <svg className="zm-room" viewBox="0 0 400 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="zm-g-wall" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#c8643a" />
          <stop offset="1" stopColor="#f0a35c" />
        </linearGradient>
        <radialGradient id="zm-g-fire">
          <stop stopColor="#ffe9a8" stopOpacity=".95" />
          <stop offset="1" stopColor="#ffb45c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path fill="url(#zm-g-wall)" d="M-100 -40H500V214H-100Z" />
      <path fill="#7c3a26" d="M-100 212H500V300H-100Z" />
      <path fill="#96492e" d="M-100 212H500V218H-100Z" />
      <circle cx="206" cy="160" r="150" fill="url(#zm-g-fire)" />
      <path fill="none" stroke="#7c3a26" strokeWidth="2" d="M70 48Q140 92 210 48Q280 92 350 48" />
      {WALL_LIGHTS.map(([x, y], i) => (
        <circle key={x} cx={x} cy={y} r="5.500" fill={["#ffe9a8", "#9fe6f5", "#ff6b4a"][i % 3]} />
      ))}
      <path fill="#8b3f2c" d="M134 112H278V214H134Z" />
      <path
        fill="#6e2f22"
        d="M134 128H162V140H134ZM250 128H278V140H250ZM134 158H156V170H134ZM256 158H278V170H256ZM134 188H162V200H134ZM250 188H278V200H250Z"
      />
      <path fill="#fff1e2" d="M124 100H288V114H124Z" />
      <path fill="#35160f" d="M164 214V160Q164 136 206 136T248 160V214Z" />
      <path
        fill="#ff6b4a"
        d="M180 210Q172 188 188 176Q188 186 194 186Q194 164 210 152Q208 170 218 176Q222 172 221 166Q238 186 231 210Z"
      />
      <path
        fill="#ffd76a"
        d="M192 210Q186 196 197 188Q200 194 203 192Q203 180 210 174Q210 186 217 191Q223 200 219 210Z"
      />
      <path stroke="#7a4a2c" strokeWidth="8" strokeLinecap="round" d="M176 211L234 205M180 205L232 212" />
      <path fill="#e04a35" d="M148 114h17v22q9 2 9 9t-9 7h-9q-8 0-8-9ZM244 114h17v22q9 2 9 9t-9 7h-9q-8 0-8-9Z" />
      <path fill="#fbfdfd" d="M146 112h21v8h-21ZM242 112h21v8h-21Z" />
      <path fill="#1c8f6b" d="M138 72h13v28h-13Z" />
      <path fill="#2a7482" d="M152 67h11v33h-11Z" />
      <path fill="#ffd0a6" d="M164 75h12v25h-12Z" />
      <path fill="#fbfdfd" d="M238 84h22v10q0 6-6 6h-10q-6 0-6-6Z" />
      <path fill="none" stroke="#fbfdfd" strokeWidth="3" d="M260 87q8 0 7 5t-8 5" />
      <path d={pine(64, 214, 142)} fill="#176a58" transform="translate(-26 0) scale(1.4 1)" />
      {[
        [62, 108, 0],
        [52, 130, 1],
        [76, 136, 2],
        [44, 158, 2],
        [66, 160, 0],
        [88, 168, 1],
        [34, 186, 1],
        [58, 188, 2],
        [84, 192, 0],
      ].map(([x, y, c]) => (
        <circle key={y} cx={x} cy={y} r="4.500" fill={["#ffd76a", "#ff7a5c", "#9fe6f5"][c]} />
      ))}
      <path fill="#ffe9a8" d="M64 62L68 73L79 76L68 79L64 90L60 79L49 76L60 73Z" />
      <path fill="#2a7482" d="M312 214V168Q312 138 340 138T372 168V214Z" />
      <path fill="#1e5d6a" d="M296 184Q296 172 308 172T320 184V204H364V184Q364 172 376 172T388 184V222H296Z" />
      <path fill="#3d93a2" d="M318 190H366V206H318Z" />
      <path fill="#4b2317" d="M302 222h8v12h-8ZM374 222h8v12h-8Z" />
      <path fill="#fff1e2" d="M110 228Q206 212 300 228Q206 246 110 228Z" />
      <path
        fill="#3a2a2a"
        d="M184 228Q182 210 200 210Q218 209 222 220Q228 232 212 233H190Q184 233 184 228ZM186 213L184 203L192 208L200 202L200 213Q199 220 192 220T186 213Z"
      />
      <path fill="none" stroke="#3a2a2a" strokeWidth="4" strokeLinecap="round" d="M218 229Q236 230 234 220" />
    </svg>
  );
}

function FrostWindow() {
  const [box, seen] = useSeen<HTMLDivElement>();
  const glass = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);
  const idle = useRef(0);
  const size = useRef(1);

  /* Barmoq tekkan joydagi qirovni eritadi */
  const wipe = (x: number, y: number, r: number, from = last.current) => {
    const ctx = glass.current?.getContext("2d");
    if (!ctx) return;
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const a = from ?? { x, y };
    for (const [w, o] of [
      [2.3, 0.3],
      [2, 0.55],
      [1.6, 1],
    ]) {
      ctx.strokeStyle = `rgb(0 0 0 / ${o})`;
      ctx.lineWidth = r * w;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(x + 0.01, y);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
  };

  useEffect(() => {
    const cv = glass.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    let raf = 0;
    let dead = false;

    /* Qirov: oqish parda va qirralardan o‘sgan muz naqshlari */
    const freeze = () => {
      const { clientWidth: w, clientHeight: h } = cv;
      const k = Math.min(window.devicePixelRatio || 1, 2);
      size.current = k;
      cv.width = Math.round(w * k);
      cv.height = Math.round(h * k);
      ctx.scale(k, k);
      const veil = ctx.createRadialGradient(w / 2, h * 0.56, h * 0.1, w / 2, h / 2, Math.max(w, h) * 0.66);
      veil.addColorStop(0, "rgb(120 172 188 / 0.93)");
      veil.addColorStop(0.6, "rgb(158 203 216 / 0.96)");
      veil.addColorStop(1, "rgb(222 241 246 / 0.99)");
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, w, h);
      ctx.lineCap = "round";
      const grow = (x: number, y: number, angle: number, length: number, depth: number) => {
        const x2 = x + Math.cos(angle) * length;
        const y2 = y + Math.sin(angle) * length;
        ctx.lineWidth = depth * 0.55;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        if (depth < 2) return;
        for (let i = 1; i <= 5; i++) {
          const t = i / 5.5;
          for (const side of [-1, 1])
            grow(x + (x2 - x) * t, y + (y2 - y) * t, angle + side * 1.05, length * 0.4 * (1.12 - t), depth - 1);
        }
      };
      ctx.strokeStyle = "rgb(255 255 255 / 0.5)";
      const ring = 2 * (w + h);
      for (let i = 0; i < 26; i++) {
        let at = ((i + noise(i + 4) * 0.8) / 26) * ring;
        let [x, y] = [0, 0];
        if (at < w) x = at;
        else if ((at -= w) < h) [x, y] = [w, at];
        else if ((at -= h) < w) [x, y] = [w - at, h];
        else y = h - (at - w);
        const inward = Math.atan2(h / 2 - y, w / 2 - x) + (noise(i + 70) - 0.5) * 0.9;
        grow(x, y, inward, h * (0.16 + noise(i + 20) * 0.17), 3);
      }
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = `rgb(255 255 255 / ${0.12 + noise(i) * 0.3})`;
        ctx.beginPath();
        ctx.arc(noise(i + 200) * w, noise(i + 400) * h, 0.6 + noise(i + 600) * 1.6, 0, 7);
        ctx.fill();
      }
    };

    /* “Hello!” ko‘z oldida yoziladi */
    const write = (slow: boolean) => {
      const { clientWidth: w, clientHeight: h } = cv;
      const k = Math.min((w * 0.8) / 260, (h * 0.66) / 120);
      const ox = (w - 258 * k) / 2;
      const oy = (h - 116 * k) / 2;
      const paths = SCRIBBLE.map((d) => {
        const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
        p.setAttribute("d", d);
        return { p, length: p.getTotalLength() };
      });
      const total = paths.reduce((sum, p) => sum + p.length, 0);
      let done = 0;
      let index = 0;
      let spent = 0;
      let before: { x: number; y: number } | null = null;
      const move = (goal: number) => {
        while (done <= goal && index < paths.length) {
          const { p, length } = paths[index];
          const at = Math.min(done - spent, length);
          const q = p.getPointAtLength(at);
          const now = { x: ox + q.x * k, y: oy + q.y * k };
          wipe(now.x, now.y, 6.4 * k, before);
          before = now;
          if (at >= length) {
            spent += length;
            index += 1;
            before = null;
          }
          done = Math.max(done, Math.min(done + 3, spent + (paths[index]?.length ?? 0)));
          if (before && done - spent >= length) done = spent + length;
        }
      };
      if (!slow) return move(total + 1);
      let start = 0;
      const step = (now: number) => {
        if (dead) return;
        start ||= now;
        const t = Math.min((now - start) / 2300, 1);
        move(t * (total + 1));
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    freeze();
    if (seen) write(!calm());

    /* Artib bo‘lingach, sovuq oynani asta qayta qoplaydi */
    const refreeze = () => {
      if (dead) return;
      cancelAnimationFrame(raf);
      const fade = calm() ? 0 : 900;
      const ghost = cv.animate([{ opacity: 1 }, { opacity: 0 }], { duration: fade, fill: "forwards" });
      ghost.onfinish = () => {
        if (dead) return;
        freeze();
        write(false);
        ghost.cancel();
        cv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: fade * 2, easing: "ease-out" });
      };
    };
    cv.addEventListener("refreeze", refreeze);
    let width = cv.clientWidth;
    const watch = new ResizeObserver(() => {
      if (cv.clientWidth === width) return;
      width = cv.clientWidth;
      cancelAnimationFrame(raf);
      freeze();
      if (seen) write(false);
    });
    watch.observe(cv);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(idle.current);
      watch.disconnect();
      cv.removeEventListener("refreeze", refreeze);
    };
  }, [seen]);

  const rub = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (e.type === "pointermove" && !last.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    const now = { x: e.clientX - r.left, y: e.clientY - r.top };
    wipe(now.x, now.y, Math.max(20, r.width * 0.052));
    last.current = now;
    window.clearTimeout(idle.current);
  };
  const rest = () => {
    if (!last.current) return;
    last.current = null;
    window.clearTimeout(idle.current);
    idle.current = window.setTimeout(() => glass.current?.dispatchEvent(new Event("refreeze")), 7000);
  };

  return (
    <div className="zm-english">
      <div ref={box} className="zm-frost">
        <SnowCap max={16} />
        <div className="zm-pane">
          <Room />
          <canvas
            ref={glass}
            role="img"
            aria-label="Muzlagan oynaga barmoq bilan “Hello!” deb yozilgan"
            onPointerDown={rub}
            onPointerMove={rub}
            onPointerUp={rest}
            onPointerCancel={rest}
            onPointerLeave={rest}
          />
        </div>
        <span className="zm-sill" aria-hidden="true">
          <SnowCap max={12} />
        </span>
      </div>
      <div>
        <h2>Ingliz tili</h2>
        <p>Chet tillaridan ingliz tilini bilaman. Oynani barmog‘ingiz bilan arting, ichkarida issiq xona bor.</p>
      </div>
    </div>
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

/* Mo‘rilardan chiqqan tutun: ikki qatlam navbat bilan ko‘tariladi */
const SMOKE = [0, 1].map((n) =>
  HOUSES.filter((_, i) => i % 2 === n)
    .map(({ smoke: [x, y] }) => `M${x - 4} ${y}q-9 -15 2 -27t-1 -28q-8 -13 3 -25q13 11 7 25t1 28t-3 27Z`)
    .join(""),
);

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
        {SMOKE.map((d) => (
          <svg
            key={d}
            className="zm-smoke"
            viewBox="0 0 1440 420"
            preserveAspectRatio="xMidYMax slice"
            aria-hidden="true"
          >
            <path d={d} fill="#d6eef3" />
          </svg>
        ))}
        <div className="zm-board">
          <SnowCap max={20} />
          <b>Paxtaobod</b>
          <span>Andijon viloyati</span>
        </div>
      </div>
    </section>
  );
}

/* ==================== SALOVAT VA TASBEH ==================== */
const SALAWAT = [
  {
    name: "Salovat",
    arab: "اللَّهُمَّ صَلِّ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِ سَيِّدِنَا مُحَمَّدٍ",
    read: "Allohumma solli ala sayyidina Muhammadin va ala ali sayyidina Muhammad.",
    mean: "Allohim, sayyidimiz Muhammadga va u zotning oilalariga salovat yo‘lla.",
  },
  {
    name: "Salovat va salom",
    arab: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ",
    read: "Allohumma solli va sallim ala nabiyyina Muhammad.",
    mean: "Allohim, payg‘ambarimiz Muhammadga salovat va salom yo‘lla.",
  },
  {
    name: "Qisqa salovat",
    arab: "صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ",
    read: "Sollallohu alayhi va sallam.",
    mean: "Alloh u zotga salovat va salom yo‘llasin.",
  },
  {
    name: "Ibrohimiya",
    arab: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ. اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ",
    read: "Allohumma solli ala Muhammadin va ala ali Muhammad, kama sollayta ala Ibrohima va ala ali Ibrohim, innaka hamidum majid. Allohumma barik ala Muhammadin va ala ali Muhammad, kama barokta ala Ibrohima va ala ali Ibrohim, innaka hamidum majid.",
    mean: "Allohim, Ibrohimga va uning oilasiga salovat yo‘llaganingdek, Muhammadga va u zotning oilasiga ham salovat yo‘lla. Albatta, Sen maqtovga loyiq va ulug‘san. Allohim, Ibrohimga va uning oilasiga barakot berganingdek, Muhammadga va u zotning oilasiga ham barakot ber. Albatta, Sen maqtovga loyiq va ulug‘san.",
  },
];

const BEADS = 33;
const BEAD_SPOTS = Array.from({ length: BEADS }, (_, i) => {
  const a = ((i + 0.5) / BEADS) * Math.PI * 2 - Math.PI / 2;
  return [150 + Math.cos(a) * 128, 150 + Math.sin(a) * 128];
});

/* Madrasa: o‘rtada peshtoq, ikki yonida feruza gumbaz va minoralar */
const dome = (x: number, y: number, r: number) =>
  `M${x - r} ${y}Q${x - r * 1.22} ${y - r * 0.9} ${x - r * 0.5} ${y - r * 1.28}Q${x - r * 0.1} ${y - r * 1.5} ${x} ${y - r * 1.86}Q${x + r * 0.1} ${y - r * 1.5} ${x + r * 0.5} ${y - r * 1.28}Q${x + r * 1.22} ${y - r * 0.9} ${x + r} ${y}Z`;
const arch = (x: number, y: number, w: number, h: number) =>
  `M${x - w / 2} ${y}V${y - h * 0.58}Q${x - w / 2} ${y - h * 0.82} ${x} ${y - h}Q${x + w / 2} ${y - h * 0.82} ${x + w / 2} ${y - h * 0.58}V${y}Z`;
const MADRASA_PINES = forest(51, 24, 62, () => 262);

function Madrasa() {
  return (
    <svg className="zm-madrasa" viewBox="0 0 1440 340" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="zm-g-dome" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#7fe0de" />
          <stop offset=".45" stopColor="#2aa3ab" />
          <stop offset="1" stopColor="#145d6a" />
        </linearGradient>
        <linearGradient id="zm-g-brick" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#d9a877" />
          <stop offset="1" stopColor="#8d5f48" />
        </linearGradient>
        <radialGradient id="zm-g-lamp">
          <stop stopColor="#ffdc9c" stopOpacity=".7" />
          <stop offset="1" stopColor="#ffdc9c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="zm-g-yardsnow" x1="0" y1="262" x2="0" y2="340" gradientUnits="userSpaceOnUse">
          <stop stopColor="#d9edf2" />
          <stop offset=".4" stopColor="#7fb0be" />
          <stop offset="1" stopColor="#0a2630" />
        </linearGradient>
      </defs>
      <path d={MADRASA_PINES} fill="#0f3a47" />
      <circle cx="720" cy="196" r="250" fill="url(#zm-g-lamp)" />
      {[566, 874].map((x) => (
        <g key={x}>
          <path fill="url(#zm-g-brick)" d={`M${x - 13} 278L${x - 9} 74H${x + 9}L${x + 13} 278Z`} />
          <path
            fill="#2aa3ab"
            d={`M${x - 11.6} 210h23.200v9h-23.200ZM${x - 10.8} 168h21.600v9h-21.600ZM${x - 10} 126h20v9h-20Z`}
          />
          <path fill="#f4fbfb" d={`M${x - 15} 74h30v-7h-30Z`} />
          <path fill="url(#zm-g-dome)" d={dome(x, 67, 10)} />
        </g>
      ))}
      {[640, 800].map((x) => (
        <g key={x}>
          <path fill="url(#zm-g-brick)" d={`M${x - 46} 278V176H${x + 46}V278Z`} />
          <path fill="#1b7a84" d={`M${x - 30} 176V152H${x + 30}V176Z`} />
          <path fill="url(#zm-g-dome)" d={dome(x, 153, 33)} />
          <path
            fill="none"
            stroke="#0f4f5c"
            strokeOpacity=".55"
            strokeWidth="2"
            d={`M${x} 92V153M${x - 4} 103Q${x - 18} 122 ${x - 15} 153M${x + 4} 103Q${x + 18} 122 ${x + 15} 153`}
          />
          <path
            fill="#f4fbfb"
            d={`M${x - 18} 111Q${x - 6} 104 ${x} 91Q${x + 6} 104 ${x + 18} 111Q${x + 8} 109 ${x + 3} 115T${x - 9} 112T${x - 18} 111Z`}
          />
          <path fill="#ffdc9c" d={arch(x + (x < 720 ? -14 : 14), 278, 34, 66)} />
        </g>
      ))}
      <path fill="url(#zm-g-brick)" d="M662 278V112H778V278Z" />
      <path fill="none" stroke="#2aa3ab" strokeWidth="6" d="M671 278V121H769V278" />
      <path fill="#f4fbfb" d="M658 112Q690 101 720 107T782 112V117H658Z" />
      <path fill="#1b7a84" d={arch(720, 278, 80, 142)} />
      <path fill="#ffdc9c" d={arch(720, 278, 62, 120)} />
      <path fill="#fff3d6" d={arch(720, 278, 34, 78)} />
      <path fill="url(#zm-g-yardsnow)" d="M0 276Q180 256 380 268T720 274T1080 266T1440 272V341H0Z" />
      <path fill="#ffdc9c" opacity=".5" d="M690 276H750L784 312H656Z" />
    </svg>
  );
}

const MEMORY = "zm-salovat";
const PRAISE = ["Barakalla!", "Mashaalloh!", "Alloh qabul qilsin!", "Ofarin, davom eting!", "Qalbingiz nurga to‘lsin!"];
const SPARKS = Array.from({ length: 14 }, (_, i) => i);

function Salawat() {
  const [pick, setPick] = useState(0);
  const [count, setCount] = useState(0);
  const { arab, read, mean } = SALAWAT[pick];
  const lit = count ? ((count - 1) % BEADS) + 1 : 0;
  const [said, setSaid] = useState(0); // shu safar aytilgani: maqtov shunga qarab chiqadi
  const sparks = useRef<HTMLSpanElement>(null);
  const whole = said > 0 && count % BEADS === 0;
  const praise = whole
    ? `Barakalla! ${count} ta bo‘ldi`
    : said
      ? PRAISE[Math.floor((said - 1) / 3) % PRAISE.length]
      : "Salovat ayting va donani bosing";

  // Sanoq shu telefonda saqlanadi: qaytib kelganda davom etadi
  useEffect(() => {
    try {
      setCount(Math.max(0, Math.floor(Number(localStorage.getItem(MEMORY)) || 0)));
    } catch {
      /* xotira yopiq bo‘lsa, sanoq 0 dan boshlanadi */
    }
  }, []);

  const save = (n: number) => {
    setCount(n);
    try {
      localStorage.setItem(MEMORY, String(n));
    } catch {
      /* saqlanmasa ham sanash ishlayveradi */
    }
  };

  const next = () => {
    save(count + 1);
    setSaid(said + 1);
    const full = (count + 1) % BEADS === 0;
    if (!calm()) {
      // Yulduzchalar tasbih o‘rtasidan har tomonga sochiladi
      [...(sparks.current?.children ?? [])].forEach((star, i) => {
        const turn = ((i + Math.random() * 0.8) / SPARKS.length) * Math.PI * 2;
        const far = (full ? 190 : 110) + Math.random() * 70;
        const x = Math.cos(turn) * far;
        const y = Math.sin(turn) * far;
        star.animate(
          [
            { transform: "translate(0, 0) scale(0.2)", opacity: 0 },
            { transform: `translate(${x * 0.55}px, ${y * 0.55}px) scale(1) rotate(50deg)`, opacity: 1, offset: 0.35 },
            { transform: `translate(${x}px, ${y}px) scale(0) rotate(140deg)`, opacity: 0 },
          ],
          { duration: full ? 1700 : 950, easing: "cubic-bezier(0.15, 0.7, 0.4, 1)" },
        );
      });
    }
    navigator.vibrate?.((count + 1) % BEADS ? 12 : [40, 60, 40]);
  };

  return (
    <section className="zm-salawat">
      <svg className="zm-crescent" viewBox="0 0 100 100" aria-hidden="true">
        <path fill="#ffe9b8" d="M62 8A44 44 0 1 0 92 66A36 36 0 1 1 62 8Z" />
      </svg>
      <div className="zm-salawat-in">
        <div>
          <h2>Salovat ayting</h2>
          <p className="zm-hadith">
            “Kim menga bir marta salovat aytsa, Alloh unga o‘n marta salovat yo‘llaydi.”
            <span>Hadis, Imom Muslim rivoyati</span>
          </p>
          <div className="zm-picks" role="group" aria-label="Salovatni tanlash">
            {SALAWAT.map((s, i) => (
              <button key={s.name} type="button" aria-pressed={i === pick} onClick={() => setPick(i)}>
                {s.name}
              </button>
            ))}
          </div>
          <div key={pick} className="zm-verse" data-long={arab.length > 200}>
            <p lang="ar" dir="rtl" className="zm-arab">
              {arab}
            </p>
            <p className="zm-read">{read}</p>
            <p className="zm-mean">{mean}</p>
          </div>
        </div>

        <div className="zm-tasbih" data-whole={whole}>
          <p className="zm-praise" aria-live="polite">
            <span key={praise} data-said={said > 0}>
              {praise}
            </span>
          </p>
          <button type="button" onClick={next} aria-label={`Salovat aytdim. Jami ${count}`}>
            <span className="zm-aura" style={{ opacity: 0.25 + (lit / BEADS) * 0.75 }} aria-hidden="true" />
            {said > 0 && <span key={said} className="zm-ripple" aria-hidden="true" />}
            <span className="zm-beads" style={{ transform: `rotate(${(-count * 360) / BEADS}deg)` }}>
              <svg viewBox="0 0 300 300" aria-hidden="true">
                <defs>
                  <radialGradient id="zm-g-bead" cx=".36" cy=".3" r=".75">
                    <stop stopColor="#b9f3ee" />
                    <stop offset=".4" stopColor="#2aa3ab" />
                    <stop offset="1" stopColor="#0f4f5c" />
                  </radialGradient>
                  <radialGradient id="zm-g-beadlit" cx=".36" cy=".3" r=".75">
                    <stop stopColor="#fffbe9" />
                    <stop offset=".45" stopColor="#ffcf78" />
                    <stop offset="1" stopColor="#c07a34" />
                  </radialGradient>
                </defs>
                <circle cx="150" cy="150" r="128" fill="none" stroke="#e5c79f" strokeWidth="2" opacity=".7" />
                {BEAD_SPOTS.map(([x, y], i) => (
                  <circle key={i} cx={x} cy={y} r="10.800" fill={i < lit ? "url(#zm-g-beadlit)" : "url(#zm-g-bead)"} />
                ))}
              </svg>
            </span>
            <svg className="zm-imam" viewBox="0 0 30 70" aria-hidden="true">
              <path fill="#ffcf78" d="M15 0Q22 8 20 17T15 27T10 17T15 0Z" />
              <path fill="#e04a35" d="M9 27H21L25 62Q20 58 18 64Q15 58 12 64Q10 58 5 62Z" />
              <path fill="#ffcf78" d="M8 27h14v6H8Z" />
            </svg>
            <span ref={sparks} className="zm-sparks" aria-hidden="true">
              {SPARKS.map((n) => (
                <svg key={n} viewBox="0 0 20 20">
                  <path fill={n % 3 ? "#ffdc9c" : "#ffffff"} d="M10 0Q11 9 20 10Q11 11 10 20Q9 11 0 10Q9 9 10 0Z" />
                </svg>
              ))}
            </span>
            <span className="zm-count">
              <b key={count}>{count}</b>
              <span>{count ? "marta aytdingiz" : "Bosib sanang"}</span>
            </span>
          </button>
          {count > 0 && (
            <button
              type="button"
              className="zm-again"
              onClick={() => {
                save(0);
                setSaid(0);
              }}
            >
              Qaytadan sanash
            </button>
          )}
        </div>
      </div>
      <Madrasa />
    </section>
  );
}

/* ==================== MEHMONLAR OYNASI (Supabase) ==================== */
/* Bu kalit ochiq kalit: u bilan faqat ko‘rish va yangi iz qo‘shish mumkin, bazadagi qoidalar shuni ta’minlaydi */
const DB = "https://itazedguodtkvwttombg.supabase.co/rest/v1/oyna?select=";
const DB_KEY = "sb_publishable_3lSaiY1bJt9HcM6ktTxd3g_KmuS6CH1";
const KINDS = ["yurak", "gul", "yulduz", "salom", "xat", "rasm"] as const;
type Kind = (typeof KINDS)[number];
type Trace = { id: number; name: string; kind: Kind; drawing: string };
type Line = number[]; // x, y, x, y ... (0..1000)
const PAGE = 12;

const askDb = async (query: string, body?: object, fields = "id,name,kind,drawing"): Promise<Trace[]> => {
  const res = await fetch(DB + fields + query, {
    method: body ? "POST" : "GET",
    headers: { apikey: DB_KEY, "Content-Type": "application/json", Prefer: "return=representation" },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout?.(15000),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(res.status === 422 || res.status === 429 ? data?.message : "");
  return data;
};

const caption = (name: string, kind: Kind) => `${name}dan ${kind} qoldi`;
const unpack = (drawing: string): Line[] => drawing.split(";").map((line) => line.split(" ").map(Number));

/* Chizmani saqlash uchun yozuvga aylantiradi; juda uzun bo‘lsa, nuqtalar siyraklashadi */
const pack = (lines: Line[]) => {
  for (let step = 1; ; step++) {
    const text = lines
      .map((line) => {
        const keep: number[] = [];
        for (let i = 0; i < line.length; i += 2)
          if ((i / 2) % step === 0 || i === line.length - 2) keep.push(line[i], line[i + 1]);
        return keep.map((n) => Math.min(Math.max(Math.round(n), 0), 1000)).join(" ");
      })
      .join(";");
    if (text.length <= 12000 || step > 40) return text;
  }
};

/* Chizma qaysi o‘lchamda chizilgan bo‘lmasin, oynaning o‘rtasiga sig‘adi */
const fit = (lines: Line[], w: number, h: number, pad: number) => {
  let [l, t, r, b] = [1000, 1000, 0, 0];
  for (const line of lines)
    for (let i = 0; i < line.length; i += 2) {
      l = Math.min(l, line[i]);
      r = Math.max(r, line[i]);
      t = Math.min(t, line[i + 1]);
      b = Math.max(b, line[i + 1]);
    }
  const k = Math.min((w - pad * 2) / Math.max(r - l, 1), (h - pad * 2) / Math.max(b - t, 1), Math.max(w, h) / 420);
  const x = w / 2 - ((l + r) / 2) * k;
  const y = h / 2 - ((t + b) / 2) * k;
  return lines.map((line) => line.map((n, i) => n * k + (i % 2 ? y : x)));
};

const smooth = (line: Line) => {
  const f = (n: number) => n.toFixed(1);
  let d = `M${f(line[0])} ${f(line[1])}`;
  for (let i = 2; i < line.length - 2; i += 2)
    d += `Q${f(line[i])} ${f(line[i + 1])} ${f((line[i] + line[i + 2]) / 2)} ${f((line[i + 1] + line[i + 3]) / 2)}`;
  return `${d}L${f(line[line.length - 2])} ${f(line[line.length - 1] + 0.1)}`;
};

/* Hali hech kim iz qoldirmagan bo‘lsa, oynada shu yurak chiziladi */
const HEART: Line[] = [
  Array.from({ length: 49 }, (_, i) => {
    const a = (i / 48) * Math.PI * 2;
    return [
      500 + 15 * 16 * Math.sin(a) ** 3,
      430 - 15 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)),
    ];
  }).flat(),
];

function Pane({ trace, onOpen }: { trace: Trace; onOpen: () => void }) {
  const d = useMemo(() => fit(unpack(trace.drawing), 200, 200, 34).map(smooth).join(""), [trace.drawing]);
  return (
    <button type="button" className="zm-trace" onClick={onOpen}>
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <path d={d} className="zm-trace-wet" />
        <path d={d} />
      </svg>
      <span>{caption(trace.name, trace.kind)}</span>
    </button>
  );
}

function GuestWindow() {
  const glass = useRef<HTMLCanvasElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const studio = useRef<HTMLDivElement>(null);
  const newest = useRef(-1);
  const field = useRef<HTMLInputElement>(null);
  const pen = useRef<{ clear: () => void; line: (l: Line, from: number) => void; redraw: (l: Line[]) => void } | null>(
    null,
  );
  const lines = useRef<Line[]>([]);
  const active = useRef<Line | null>(null);
  const [mode, setMode] = useState<"show" | "draw" | "sign">("show");
  const [count, setCount] = useState(0); // chizilgan chiziqlar soni
  const [traces, setTraces] = useState<Trace[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [more, setMore] = useState(false);
  const [near, setNear] = useState(false);
  const [show, setShow] = useState({ at: 0, key: 0 }); // hozir oynada chizilayotgan iz
  const [name, setName] = useState("");
  const [kind, setKind] = useState<Kind>("rasm");
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState("");
  const [thanks, setThanks] = useState(false);
  const [size, setSize] = useState(""); // oynaning hozirgi o‘lchami

  const load = useCallback(async () => {
    try {
      const fresh = await askDb(`&order=id.desc&limit=${PAGE}`);
      setFailed(false);
      setTraces((old) => {
        if (!old) {
          setMore(fresh.length === PAGE);
          return fresh;
        }
        const known = new Set(fresh.map((t) => t.id));
        const last = fresh[fresh.length - 1]?.id ?? 0;
        // Yashirilgan izlar yo‘qoladi, pastda ochilgan eskilari qoladi
        return [...fresh, ...old.filter((t) => !known.has(t.id) && t.id < last)];
      });
    } catch {
      setFailed(true);
    }
  }, []);

  // Oyna ko‘rinib turganda yangi izlar o‘zi keladi
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "200px" });
    if (top.current) io.observe(top.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!near) return;
    load();
    // Har 4 soniyada faqat raqamlar so‘raladi, o‘zgarish bo‘lsagina rasmlar yuklanadi
    let ids = "";
    let busy = false;
    const peek = async () => {
      if (document.hidden || busy) return;
      busy = true;
      try {
        const now = JSON.stringify(await askDb(`&order=id.desc&limit=${PAGE}`, undefined, "id"));
        if (ids && ids !== now) await load();
        ids = now;
      } catch {
        /* keyingi safar yana so‘raydi */
      }
      busy = false;
    };
    const timer = window.setInterval(peek, 4000);
    document.addEventListener("visibilitychange", peek);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", peek);
    };
  }, [near, load]);

  // Qirov bir marta chiziladi, keyin har safar tayyor nusxasi qo‘yiladi
  useEffect(() => {
    const cv = glass.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx || !near) return;
    const { clientWidth: w, clientHeight: h } = cv;
    if (!w || !h) return;
    const k = Math.min(window.devicePixelRatio || 1, 2);
    const ice = document.createElement("canvas");
    ice.width = cv.width = Math.round(w * k);
    ice.height = cv.height = Math.round(h * k);
    const c = ice.getContext("2d");
    if (!c) return;
    c.scale(k, k);
    ctx.scale(k, k);
    const veil = c.createRadialGradient(w / 2, h / 2, h * 0.1, w / 2, h / 2, Math.hypot(w, h) * 0.56);
    veil.addColorStop(0, "#2c6577");
    veil.addColorStop(0.55, "#4a8799");
    veil.addColorStop(1, "#b5d8e2");
    c.fillStyle = veil;
    c.fillRect(0, 0, w, h);
    c.lineCap = "round";
    c.strokeStyle = "rgb(240 251 255 / 0.5)";
    const side = Math.min(w, h);
    const fern = (x: number, y: number, angle: number, length: number, depth: number, bend: number) => {
      const parts = 7;
      for (let i = 1; i <= parts; i++) {
        const nx = x + (Math.cos(angle) * length) / parts;
        const ny = y + (Math.sin(angle) * length) / parts;
        c.lineWidth = depth * 0.6 * (1.15 - i / parts);
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(nx, ny);
        c.stroke();
        [x, y] = [nx, ny];
        angle += bend;
        if (depth > 1)
          for (const side of [-1, 1])
            fern(x, y, angle + side * 0.95, length * 0.42 * (1.14 - i / parts), depth - 1, side * 0.07);
      }
    };
    const ring = 2 * (w + h);
    const ferns = Math.round(ring / 74);
    for (let i = 0; i < ferns; i++) {
      let at = ((i + noise(i + 9) * 0.8) / ferns) * ring;
      let [x, y] = [0, 0];
      if (at < w) x = at;
      else if ((at -= w) < h) [x, y] = [w, at];
      else if ((at -= h) < w) [x, y] = [w - at, h];
      else y = h - (at - w);
      const inward = Math.atan2(h / 2 - y, w / 2 - x) + (noise(i + 31) - 0.5) * 1.1;
      fern(x, y, inward, side * (0.13 + noise(i + 52) * 0.15), 3, (noise(i + 88) - 0.5) * 0.24);
    }
    for (let i = 0; i < 150; i++) {
      c.fillStyle = `rgb(255 255 255 / ${0.1 + noise(i + 5) * 0.28})`;
      c.beginPath();
      c.arc(noise(i + 210) * w, noise(i + 430) * h, 0.5 + noise(i + 640) * 1.5, 0, 7);
      c.fill();
    }

    const clear = () => {
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(ice, 0, 0, w, h);
    };
    const thick = Math.max(9, side * 0.03);
    /* Chiziqning from-nuqtasidan oxirigacha qirov eriydi: egri chiziqlar bilan, burchaksiz */
    const line = (l: Line, from: number) => {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = ctx.lineJoin = "round";
      const n = l.length / 2;
      const mid = (i: number): [number, number] =>
        i < 1 ? [l[0], l[1]] : [(l[i * 2 - 2] + l[i * 2]) / 2, (l[i * 2 - 1] + l[i * 2 + 1]) / 2];
      for (const [wide, alpha] of [
        [1.7, 0.16],
        [1, 1],
      ]) {
        ctx.strokeStyle = `rgb(0 0 0 / ${alpha})`;
        ctx.lineWidth = thick * wide;
        ctx.beginPath();
        ctx.moveTo(...mid(Math.max(from, 0)));
        for (let i = Math.max(from, 0); i < n - 1; i++) ctx.quadraticCurveTo(l[i * 2], l[i * 2 + 1], ...mid(i + 1));
        if (n === 1) ctx.lineTo(l[0] + 0.1, l[1]);
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
    };
    const redraw = (all: Line[]) => {
      clear();
      const u = Math.max(w, h) / 1000;
      all.forEach((l) => line([...l.map((v) => v * u), ...l.slice(-2).map((v) => v * u)], 0));
    };
    pen.current = { clear, line, redraw };
    // Telefon aylantirilsa, chizma yangi o‘lchamga moslanadi
    const u = Math.max(w, h) / 1000;
    if (lines.current.some((l) => l.some((v, i) => v * u > (i % 2 ? h : w) + 1)))
      lines.current = fit(lines.current, w, h, 40).map((l) => l.map((v) => v / u));
    redraw(lines.current);
  }, [near, size]);

  useEffect(() => {
    const cv = glass.current;
    if (!cv) return;
    const watch = new ResizeObserver(() => cv.clientWidth && setSize(`${cv.clientWidth}x${cv.clientHeight}`));
    watch.observe(cv);
    return () => watch.disconnect();
  }, []);

  // Kimdir yangi iz qoldirsa, u darrov katta oynada chiziladi
  useEffect(() => {
    if (!traces) return;
    const id = traces[0]?.id ?? 0;
    if (newest.current >= 0 && id > newest.current) setShow((s) => ({ at: 0, key: s.key + 1 }));
    newest.current = id;
  }, [traces]);

  // Chizish paytida oyna butun ekranni egallaydi, sahifa o‘rnidan qimirlamaydi
  const opened = mode !== "show";
  useLayoutEffect(() => {
    const box = studio.current;
    const hold = box?.parentElement;
    if (!opened || !box || !hold) return;
    if (box.showPopover) {
      box.setAttribute("popover", "auto");
      box.showPopover();
    }
    const close = () => {
      lines.current = [];
      setCount(0);
      setMode("show");
    };
    const onToggle = (e: Event) => (e as ToggleEvent).newState === "closed" && close();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    // Eski iPhone’larda ham barmoq sahifani surmasin
    const still = (e: TouchEvent) => e.target === glass.current && e.cancelable && e.preventDefault();
    box.addEventListener("toggle", onToggle);
    box.addEventListener("touchmove", still, { passive: false });
    window.addEventListener("keydown", onKey);
    return () => {
      box.removeEventListener("toggle", onToggle);
      box.removeEventListener("touchmove", still);
      window.removeEventListener("keydown", onKey);
      if (box.hasAttribute("popover")) {
        if (box.matches(":popover-open")) box.hidePopover();
        box.removeAttribute("popover");
      }
      hold.style.removeProperty("min-height");
    };
  }, [opened]);

  // Hech kim chizmayotganda oynada mehmonlarning izlari birma-bir qayta chiziladi
  const list = traces ?? [];
  const now = list.length ? list[show.at % list.length] : null;
  const picture = now?.drawing;
  useEffect(() => {
    const cv = glass.current;
    if (mode !== "show" || !near || !cv || !pen.current || (traces === null && !failed)) return;
    const { clientWidth: w, clientHeight: h } = cv;
    const shape = fit(picture ? unpack(picture) : HEART, w, h, Math.min(w, h) * 0.17);
    const still = calm();
    pen.current.clear();
    if (!still) cv.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 700, easing: "ease-out" });
    const total = shape.reduce((sum, l) => sum + l.length / 2, 0);
    const time = Math.min(1200 + total * 9, 3600);
    let raf = 0;
    let start = 0;
    let drawn = 0;
    const step = (t: number) => {
      start ||= t + 450;
      const goal = still ? total : Math.min(Math.floor(((t - start) / time) * total), total);
      let before = 0;
      for (const l of shape) {
        const n = l.length / 2;
        const to = Math.min(goal - before, n);
        const from = Math.max(drawn - before, 0);
        if (to > from) pen.current?.line([...l.slice(0, to * 2), ...(to === n ? l.slice(-2) : [])], from - 1);
        before += n;
      }
      drawn = Math.max(drawn, goal);
      if (drawn < total) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    const turn =
      list.length > 1 ? window.setTimeout(() => setShow((s) => ({ at: s.at + 1, key: s.key + 1 })), time + 5200) : 0;
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(turn);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, near, picture, show.key, size, failed, traces === null, list.length > 1]);

  const begin = () => {
    const hold = studio.current?.parentElement;
    if (hold) hold.style.minHeight = `${hold.offsetHeight}px`;
    lines.current = [];
    active.current = null;
    setCount(0);
    setProblem("");
    setThanks(false);
    setMode("draw");
    pen.current?.clear();
  };
  const stop = () => {
    lines.current = [];
    setCount(0);
    setMode("show");
  };
  const undo = () => {
    lines.current.pop();
    setCount(lines.current.length);
    pen.current?.redraw(lines.current);
  };

  const spot = (e: { clientX: number; clientY: number }, box: DOMRect) => {
    const unit = 1000 / Math.max(box.width, box.height);
    return [
      Math.min(Math.max((e.clientX - box.left) * unit, 0), box.width * unit),
      Math.min(Math.max((e.clientY - box.top) * unit, 0), box.height * unit),
    ];
  };
  const scaled = (l: Line, box: DOMRect) => l.map((v) => (v * Math.max(box.width, box.height)) / 1000);

  const down = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (mode !== "draw" || active.current || e.button > 0 || lines.current.length >= 120) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const box = e.currentTarget.getBoundingClientRect();
    active.current = spot(e, box);
    pen.current?.line(scaled(active.current, box), 0);
  };
  const move = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const l = active.current;
    if (!l || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const box = e.currentTarget.getBoundingClientRect();
    const all = e.nativeEvent.getCoalescedEvents?.() ?? [];
    const from = l.length / 2 - 1;
    for (const p of all.length ? all : [e]) {
      const [x, y] = spot(p, box);
      if (Math.hypot(x - l[l.length - 2], y - l[l.length - 1]) > 5) l.push(x, y);
    }
    if (l.length / 2 - 1 > from) pen.current?.line(scaled(l, box), from);
  };
  const up = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    const l = active.current;
    if (!l || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    active.current = null;
    if (l.length === 2) l.push(l[0] + 1, l[1]);
    const box = e.currentTarget.getBoundingClientRect();
    pen.current?.line(scaled([...l, ...l.slice(-2)], box), Math.max(l.length / 2 - 2, 0));
    lines.current.push(l);
    setCount(lines.current.length);
  };

  const sign = () => {
    setMode("sign");
    window.setTimeout(() => field.current?.focus(), 60);
  };

  const clean = name.replace(/\s+/g, " ").trim();
  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (!clean) {
      setProblem("Ismingizni yozing, iz kimdan qolgani bilinsin.");
      field.current?.focus();
      return;
    }
    setSending(true);
    setProblem("");
    try {
      const [mine] = await askDb("", { name: clean, kind, drawing: pack(lines.current) });
      setTraces((old) => [mine, ...(old ?? []).filter((t) => t.id !== mine.id)]);
      lines.current = [];
      setCount(0);
      setShow((s) => ({ at: 0, key: s.key + 1 }));
      setThanks(true);
      setMode("show");
      navigator.vibrate?.([30, 50, 60]);
      top.current?.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "center" });
    } catch (err) {
      setProblem(
        (err instanceof Error && err.message && !(err.name in { TypeError: 1, TimeoutError: 1 }) && err.message) ||
          "Yuborilmadi. Internetni tekshirib, yana bosing. Chizmangiz joyida turibdi.",
      );
    } finally {
      setSending(false);
    }
  };

  const open = (id: number) => {
    if (mode !== "show") return;
    setThanks(false);
    setShow((s) => ({ at: list.findIndex((t) => t.id === id), key: s.key + 1 }));
    top.current?.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "center" });
  };

  const older = async () => {
    try {
      const next = await askDb(`&order=id.desc&limit=${PAGE}&id=lt.${list[list.length - 1].id}`);
      setTraces([...list, ...next]);
      setMore(next.length === PAGE);
    } catch {
      setFailed(true);
    }
  };

  return (
    <section className="zm-guests">
      <h2>Oynada iz qoldiring</h2>
      <p className="zm-guests-lead">
        Ismingizni yozing yoki Ziyodullo uchun biror narsa chizing. Izingizni saytga kirgan hamma ko‘radi.
      </p>

      <div ref={top} className="zm-hold">
        <div ref={studio} className="zm-studio" data-open={opened} data-mode={mode}>
          <div className="zm-big" data-mode={mode}>
            <SnowCap max={16} />
            <div className="zm-big-glass">
              <i className="zm-big-sun" aria-hidden="true" />
              <canvas
                ref={glass}
                role="img"
                aria-label={now ? caption(now.name, now.kind) : "Qirov bosgan katta oyna"}
                onPointerDown={down}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={up}
                onContextMenu={(e) => mode === "draw" && e.preventDefault()}
              />
              {mode === "show" && now && (
                <p key={show.key} className="zm-big-name">
                  {caption(now.name, now.kind)}
                </p>
              )}
              {mode === "draw" && !count && <p className="zm-big-hint">Barmog‘ingiz bilan shu yerga chizing</p>}
            </div>
            <span className="zm-sill" aria-hidden="true">
              <SnowCap max={12} />
            </span>
          </div>

          <div className="zm-easel">
            {mode === "show" && (
              <>
                {thanks && (
                  <p className="zm-thanks" role="status">
                    Rahmat! Izingiz oynada qoldi.
                  </p>
                )}
                <button type="button" className="zm-send" onClick={begin}>
                  {thanks ? "Yana chizish" : "Oynaga chizish"}
                </button>
              </>
            )}
            {mode === "draw" && (
              <div className="zm-tools">
                <button type="button" className="zm-tool" onClick={stop}>
                  <X size={20} /> Yopish
                </button>
                <button type="button" className="zm-tool" onClick={undo} disabled={!count}>
                  <Undo2 size={20} /> Ortga
                </button>
                <button type="button" className="zm-send" onClick={sign} disabled={!count}>
                  Tayyor
                </button>
              </div>
            )}
            {mode === "sign" && (
              <form className="zm-sign" onSubmit={send} noValidate>
                <svg className="zm-mine" viewBox="0 0 200 200" aria-hidden="true">
                  <path d={fit(lines.current, 200, 200, 30).map(smooth).join("")} />
                </svg>
                <label htmlFor="zm-who">Bu kimdan?</label>
                <input
                  ref={field}
                  id="zm-who"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setProblem("");
                  }}
                  maxLength={30}
                  placeholder="Ismingiz"
                  autoComplete="given-name"
                  enterKeyHint="send"
                  aria-invalid={Boolean(problem) && !clean}
                  aria-describedby="zm-problem"
                />
                <span id="zm-what">Nima qoldiryapsiz?</span>
                <div className="zm-kinds" role="group" aria-labelledby="zm-what">
                  {KINDS.map((k) => (
                    <button key={k} type="button" aria-pressed={k === kind} onClick={() => setKind(k)}>
                      {k[0].toUpperCase() + k.slice(1)}
                    </button>
                  ))}
                </div>
                <p className="zm-preview">{caption(clean || "Siz", kind)}</p>
                <p id="zm-problem" className="zm-problem" role="alert">
                  {problem}
                </p>
                <div className="zm-tools">
                  <button type="button" className="zm-tool" onClick={() => setMode("draw")} disabled={sending}>
                    <ArrowLeft size={20} /> Chizmaga
                  </button>
                  <button type="submit" className="zm-send" aria-disabled={sending}>
                    {sending ? "Yuborilmoqda…" : "Oynada qoldirish"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {list.length > 0 && (
        <div className="zm-traces">
          {list.map((t) => (
            <Pane key={t.id} trace={t} onOpen={() => open(t.id)} />
          ))}
        </div>
      )}
      {traces?.length === 0 && mode === "show" && (
        <p className="zm-guests-note">Hali hech kim iz qoldirmagan. Birinchisi siz bo‘ling.</p>
      )}
      {failed && (
        <p className="zm-guests-note" role="status">
          Izlar yuklanmadi.{" "}
          <button type="button" onClick={load}>
            Qayta yuklash
          </button>
        </p>
      )}
      {more && list.length > 0 && (
        <button type="button" className="zm-tool zm-older" onClick={older}>
          Yana ko‘rsatish
        </button>
      )}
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
            <b>Erkinov o‘quv markazi</b> sayti: o‘zbek tilidagi kurslar va 10 ta bepul aqliy o‘yin. Siz ko‘radigan
            sahifalari <b>React</b>’da, orqasidagi serveri <b>Go</b>’da yozilgan.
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
              <img
                src={PROJECT.shot}
                width={840}
                height={468}
                alt="Erkinov o‘quv markazi saytining bosh sahifasi"
                decoding="async"
              />
              <span className="zm-made">
                <SiReact className="zm-atom" aria-hidden="true" />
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

/* Darvoza to‘ri: orqa devor to‘p tekkan joyda bo‘rtadi. u, v — 0..1 */
type Bulge = { x: number; y: number; force: number };
const netPoint = (u: number, v: number, b?: Bulge) => {
  const x = 26 + 248 * u;
  const y = 16 + 96 * v + Math.sin(u * Math.PI) * 3 * (1 - v);
  if (!b) return `${x.toFixed(1)} ${y.toFixed(1)}`;
  const dx = x - b.x;
  const dy = y - b.y;
  const k = b.force * Math.exp(-(dx * dx + dy * dy) / 1500);
  return `${(x + dx * k).toFixed(1)} ${(y + dy * k + 9 * k).toFixed(1)}`;
};
const netMesh = (b?: Bulge) => {
  const line = (n: number, at: (t: number) => string) =>
    `M${Array.from({ length: n + 1 }, (_, i) => at(i / n)).join("L")}`;
  return [
    ...Array.from({ length: 23 }, (_, i) => line(8, (t) => netPoint(i / 22, t, b))),
    ...Array.from({ length: 10 }, (_, i) => line(22, (t) => netPoint(t, i / 9, b))),
  ].join("");
};
const NET_BACK = netMesh();
/* Yon va tepa to‘rlar: ustunlardan orqaga tortilgan */
const NET_SIDES = [
  ...Array.from({ length: 8 }, (_, i) => {
    const v = i / 7;
    return `M4 ${4 + 117 * v}L26 ${16 + 96 * v}M296 ${4 + 117 * v}L274 ${16 + 96 * v}`;
  }),
  ...Array.from(
    { length: 23 },
    (_, i) => `M${4 + (292 * i) / 22} 4L${26 + (248 * i) / 22} ${16 + Math.sin((i / 22) * Math.PI) * 3}`,
  ),
  "M11 8V119M18.500 12V115M289 8V119M281.500 12V115M12 8.500H288M19 12.500H281",
].join("");

const STAND_PINES = Array.from({ length: 40 }, (_, i) => pine(i * 20 - 200, 124, 40 + noise(i + 31) * 46)).join("");

/* Qorboboning gaplari */
const SAY = {
  hello: ["Ho-ho-ho! Qani, tepib ko‘r-chi!"],
  aim: ["Qayerga tepmoqchisan, a?", "Ko‘zingdan bilib turibman.", "Shoshma, tayyorlanib olay."],
  wait: ["Kutyapman! Soqolim muzlab qoldi.", "Tepasanmi yoki choy ichib kelaymi?", "Qo‘rqma, tep!"],
  goal: [
    "O, zo‘r! Yaxshi tepding!",
    "Gol! Qo‘lim yetmadi.",
    "Qoyil! Buni kutmagandim.",
    "Ana zarba! Haqiqiy futbolchi ekansan.",
    "Barakalla! Yana bitta tep.",
  ],
  wrong: ["Meni aldading! Men narigi tomonga sakrabman.", "Voy, noto‘g‘ri tomonni tanlabman. Zo‘r gol!"],
  corner: ["Naq burchakka! Buni hech kim ololmaydi.", "Tepa burchak! Qoyil qoldim."],
  low: ["Pastdan o‘tkazib yubording. Ayyorsan!", "Yerlatib tepding, zo‘r! Egilishga ulgurmadim."],
  curl: ["Qanday aylantirding buni? Zo‘r!", "To‘p burilib ketdi-ku! Ajoyib zarba."],
  two: ["Ketma-ket ikkita! Qizib ketding.", "Yana gol! Bugun kuning ekan."],
  three: ["Ketma-ket uchta! Sen ustasi ekansan.", "Uchinchi gol! Shlyapamni yechaman."],
  many: ["Yana gol! Seni to‘xtatib bo‘lmaydi.", "Bas, bas! Darvozamga rahm qil.", "Bu yil eng zo‘r futbolchi sensan!"],
  left: ["Chapga qiyshiq ketdi! O‘ngroqqa ol.", "Qiyshiq tepding! To‘p archazorga ketdi."],
  right: ["O‘ngga qiyshiq ketdi! Chaproqqa ol.", "Qiyshiq-ku! Darvoza bu yoqda edi."],
  over: ["Osmonga tepding! Bug‘ularim qo‘rqib ketdi.", "Baland ketdi! Pastroq tep.", "Oyga yetib bormadimi ishqilib?"],
  post: ["Ustunga tegdi! Sal qoldi-ya!", "Jaranglab ketdi! Ustun meni qutqardi."],
  bar: ["To‘singa tegdi! Bir qarich pastroq bo‘lsa, gol edi.", "Voy, to‘sin! Yuragim chiqib ketdi."],
  save: [
    "Ushladim! Yana bir urinib ko‘r.",
    "Ho-ho! Qariman, lekin epchilman.",
    "Yaxshi zarba, lekin men ham zo‘rman.",
    "Bo‘lmadi! Burchakroqqa tep.",
  ],
  middle: ["Naq qo‘limga tepding! Chetroqqa ol.", "O‘rtada men turibman-ku!"],
  weak: ["Bu pas-ku! Kuchliroq tep.", "Juda sekin. Oyog‘ing muzlab qoldimi?"],
  back: ["Darvoza bu tomonda! To‘pni men tomon sur."],
};
type Mood = keyof typeof SAY;
type Pose = "ready" | "dive" | "catch" | "happy" | "sad";

function Santa() {
  const arm = (
    <>
      <path fill="#d8402f" d="M-10 -4Q0 -12 10 -4L9 36H-9Z" />
      <path fill="#a92c22" d="M3 -8Q10 -7 10 -4L9 36H3Z" opacity=".55" />
      <rect x="-12" y="32" width="24" height="10" rx="5" fill="#fbfdfd" />
      <path fill="#1c8f6b" d="M-11 41H11L13 56Q13 69 0 69T-13 56Z" />
      <path fill="#1c8f6b" d="M9 44Q19 44 18 53Q17 58 11 57Z" />
      <path stroke="#0f6249" strokeWidth="2" strokeLinecap="round" d="M-5 58V66M1 58V67M7 57V64" />
    </>
  );
  return (
    <svg viewBox="0 0 140 180" aria-hidden="true">
      <g className="zm-legs">
        <path fill="#c23627" d="M44 118H69V160H47Z" />
        <path fill="#b02e21" d="M71 118H96L93 160H71Z" />
        <path fill="#fbfdfd" d="M44 152h26v9H44ZM70 152h26v9H70Z" />
        <path fill="#1d2428" d="M46 160h23v17H36q0-10 10-11ZM71 160h23v6q10 1 10 11H71Z" />
      </g>
      <path fill="#d8402f" d="M38 78Q70 60 102 78L107 128Q70 140 33 128Z" />
      <path fill="#a92c22" d="M88 72Q98 74 102 78L107 128Q100 131 92 132Z" opacity=".5" />
      <path fill="#fbfdfd" d="M32 124Q70 137 108 124L109 134Q70 147 31 134Z" />
      <path fill="#1d2428" d="M35 106Q70 116 105 106L106 116Q70 126 34 116Z" />
      <rect x="60" y="106" width="20" height="15" rx="3" fill="none" stroke="#ffcf5c" strokeWidth="4" />
      <g className="zm-head">
        <circle cx="70" cy="50" r="25" fill="#f6c7a3" />
        <path
          fill="#fbfdfd"
          d="M45 48Q40 78 54 88Q62 97 70 97T86 88Q100 78 95 48Q90 60 82 59Q70 52 58 59Q50 60 45 48Z"
        />
        <path fill="#e3eef0" d="M52 74Q60 92 70 92T88 74Q84 97 70 97T52 74Z" />
        <circle cx="54" cy="55" r="5" fill="#f09a80" opacity=".8" />
        <circle cx="86" cy="55" r="5" fill="#f09a80" opacity=".8" />
        <ellipse className="zm-mouth" cx="70" cy="69" rx="6" ry="4" fill="#8c2f2a" />
        <path fill="#fff" d="M70 61Q60 57 52 66Q61 70 70 64Q79 70 88 66Q80 57 70 61Z" />
        <circle cx="70" cy="57" r="6" fill="#e88d6f" />
        <circle cx="61" cy="47" r="3.200" fill="#1d2428" />
        <circle cx="79" cy="47" r="3.200" fill="#1d2428" />
        <path stroke="#fbfdfd" strokeWidth="4" strokeLinecap="round" d="M55 40Q60 36 65 39M75 39Q80 36 85 40" />
        <path fill="#d8402f" d="M46 33Q50 4 78 4Q104 8 108 36Q98 24 92 26L94 33Z" />
        <path fill="#a92c22" d="M78 4Q104 8 108 36Q98 24 92 26Q90 12 78 4Z" opacity=".6" />
        <circle cx="108" cy="38" r="7.500" fill="#fbfdfd" />
        <rect x="42" y="27" width="56" height="13" rx="6.500" fill="#fbfdfd" />
      </g>
      <g transform="translate(40 84)">
        <g className="zm-arm zm-arm-l">{arm}</g>
      </g>
      <g transform="translate(100 84) scale(-1 1)">
        <g className="zm-arm zm-arm-r">{arm}</g>
      </g>
    </svg>
  );
}

const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, n));
const FAR = 0.42; // darvoza chizig‘ida to‘p shuncha kichrayadi

type Shot = { x: number; y: number; power: number; curl: number }; // nishon, ekran koordinatasida

function Pitch() {
  const field = useRef<HTMLDivElement>(null);
  const goal = useRef<HTMLDivElement>(null);
  const net = useRef<SVGPathElement>(null);
  const ball = useRef<HTMLSpanElement>(null);
  const spin = useRef<SVGSVGElement>(null);
  const shadow = useRef<HTMLSpanElement>(null);
  const diver = useRef<HTMLSpanElement>(null);
  const guide = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const alive = useRef(true);
  const streak = useRef(0);
  const pull = useRef<{ x: number; y: number; t: number }[]>([]);
  const [score, setScore] = useState({ goals: 0, shots: 0 });
  const [gol, setGol] = useState(0);
  const [pose, setPose] = useState<Pose>("ready");
  const [talk, setTalk] = useState({ key: 0, text: SAY.hello[0] });
  const [playing, setPlaying] = useState(false);

  const say = (mood: Mood) =>
    setTalk((old) => {
      const fresh = SAY[mood].filter((text) => text !== old.text);
      const list = fresh.length ? fresh : SAY[mood];
      return { key: old.key + 1, text: list[Math.floor(Math.random() * list.length)] };
    });

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  // Uzoq tepilmasa, Qorbobo o‘zi gap boshlaydi
  useEffect(() => {
    if (playing) return;
    const id = window.setTimeout(() => say("wait"), 16_000);
    return () => window.clearTimeout(id);
  }, [playing, score.shots]);

  /* Oyoq yoki to‘p tekkan joydan qor sachraydi */
  const puff = (x: number, y: number, size: number) => {
    const box = field.current;
    if (!box || calm()) return;
    const f = box.getBoundingClientRect();
    for (let i = 0; i < 9; i++) {
      const bit = document.createElement("i");
      const s = size * (0.3 + Math.random() * 0.6);
      bit.className = "zm-puff";
      bit.style.cssText = `width:${s}px;height:${s}px;left:${x - f.left - s / 2}px;top:${y - f.top - s / 2}px`;
      box.append(bit);
      const side = (Math.random() - 0.5) * size * 7;
      const up = size * (1 + Math.random() * 2.4);
      bit.animate(
        [
          { transform: "none", opacity: 1 },
          { transform: `translate(${side * 0.6}px, ${-up}px)`, opacity: 0.9, offset: 0.4 },
          { transform: `translate(${side}px, ${size * 0.4}px) scale(0.4)`, opacity: 0 },
        ],
        { duration: 420 + Math.random() * 260, easing: "ease-out" },
      ).onfinish = () => bit.remove();
    }
  };

  const shake = (x: number, y: number, power: number) => {
    const path = net.current;
    const g = goal.current?.getBoundingClientRect();
    if (!path || !g || calm()) return;
    const hit = { x: ((x - g.left) / g.width) * 300, y: ((y - g.top) / g.height) * 122 };
    const start = performance.now();
    const step = (now: number) => {
      const t = (now - start) / 900;
      if (t >= 1 || !alive.current) {
        path.setAttribute("d", NET_BACK);
        return;
      }
      const force = (0.45 + power * 0.5) * Math.cos(t * 15) * (1 - t) ** 2.4;
      path.setAttribute("d", netMesh({ ...hit, force }));
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const shoot = async (shot: Shot) => {
    const [f, g, b, k] = [field.current, goal.current, ball.current, diver.current];
    if (busy.current || !f || !g || !b || !k || !spin.current || !shadow.current) return;
    busy.current = true;
    setPlaying(true);

    const box = g.getBoundingClientRect();
    const from = b.getBoundingClientRect();
    const santa = k.getBoundingClientRect();
    const r = from.width / 2;
    const cx = from.left + r;
    const cy = from.top + r;
    const floor = from.bottom; // to‘p turgan yer
    const line = box.bottom; // darvoza chizig‘i
    const horizon = (line - FAR * floor) / (1 - FAR);
    const near = r * FAR;
    const tx = shot.x;
    const ty = Math.min(shot.y, line - near);
    const { power, curl } = shot;

    // ---------- Zarba natijasi ----------
    const post = Math.min(Math.abs(tx - box.left), Math.abs(tx - box.right)) < near + 2 && ty > box.top - near;
    const bar = !post && Math.abs(ty - box.top) < near + 2 && tx > box.left && tx < box.right;
    const inside = !post && !bar && tx > box.left && tx < box.right && ty > box.top;
    const wide = clamp(Math.abs(tx - cx) / (box.width / 2), 0, 1);
    const high = clamp((line - ty) / box.height, 0, 1);
    const weak = power < 0.24;
    const chance = weak
      ? 0.95
      : 0.98 - wide * 0.62 - power * 0.34 - (high > 0.7 ? wide * 0.3 : 0) - Math.min(Math.abs(curl) / box.width, 0.3);
    const saved = inside && Math.random() < chance;
    const fooled = inside && !saved && wide > 0.25 && Math.random() < 0.5;

    // ---------- To‘p parvozi: tortish kuchi, sakrash, aylanish ----------
    // d — masofa (0 — to‘p joyi, 1 — darvoza), X va h — to‘p joyidagi o‘lchamda
    const metre = box.height / FAR / 2.44;
    const gravity = 9.8 * metre;
    const flight = 0.98 - 0.52 * power;
    const X1 = (tx - cx) / FAR;
    const h1 = Math.max(0, (line - ty) / FAR - r);
    const rolls = h1 < 0.35 * metre && power < 0.5;
    const lift = rolls ? 0 : (h1 + 0.5 * gravity * flight * flight) / flight;
    const holds = saved && (wide < 0.3 || weak);
    const chest = santa.top + santa.height / 2;
    const palm = Math.max(
      0,
      (line - (chest + clamp(ty - chest, -santa.height * 0.35, santa.height * 0.1) + santa.height * 0.13)) / FAR - r,
    );
    const dt = 1 / 60;
    const total = flight + (holds ? 0.9 : 1.15);
    const frames: Keyframe[] = [];
    const shade: Keyframe[] = [];
    let d = 0;
    let X = 0;
    let h = 0;
    let vd = 1 / flight;
    let vX = 0;
    let vh = lift;
    let arrived = false;
    let netted = 0;
    let landing: { at: number; x: number; y: number } | null = null;
    const steps = Math.ceil(total / dt);
    for (let i = 0; i <= steps; i++) {
      const time = i * dt;
      const t = Math.min(time / flight, 1);
      if (time < flight) {
        const before = X;
        d = t;
        X = X1 * t + curl * 4 * t * (1 - t);
        h = rolls ? 0 : Math.max(0, lift * time - 0.5 * gravity * time * time);
        vX = (X - before) / dt;
        vh = lift - gravity * time;
      } else {
        if (!arrived) {
          arrived = true;
          X = X1;
          h = h1;
          d = 1;
          const away = Math.sign(tx - cx) || 1;
          if (post) {
            const outer = Math.abs(tx - cx) > box.width / 2;
            vd = -0.45 / flight;
            vX = away * (outer ? 1 : -1) * (1.5 + power * 3) * metre;
            vh = Math.max(vh, 0) * 0.4;
          } else if (bar) {
            vd = -0.4 / flight;
            vX *= 0.4;
            vh = (ty < box.top ? 3.2 : -1) * metre;
          } else if (saved && !holds) {
            vd = -0.24 / flight;
            vX = away * (2.5 + power * 3) * metre;
            vh = 1.6 * metre;
          } else if (!inside && !holds) {
            vX = X1 / flight - (curl * 4) / flight;
          }
        }
        if (holds) {
          // To‘p qo‘lqoplar orasiga tortiladi
          h += (palm - h) * 0.22;
        } else {
          vh -= gravity * dt;
          d += vd * dt;
          X += vX * dt;
          h += vh * dt;
          if (inside && !saved && !netted && d >= 1.09) {
            netted = time;
            vd *= -0.05;
            vX *= 0.1;
            vh *= 0.15;
          }
          if (h < 0) {
            h = 0;
            if (!landing && !inside && !post && !bar) landing = { at: time, x: X, y: d };
            vh = Math.abs(vh) > metre ? -vh * 0.42 : 0;
            vX *= 0.75;
            vd *= !inside && !post && !bar ? 0.4 : 0.8;
          }
        }
      }
      const s = 1 / (1 + d * (1 / FAR - 1));
      const ground = horizon + (floor - horizon) * s;
      const x = X * s;
      const y = ground - (h + r) * s - cy;
      const gone = clamp((total - time) / 0.22, 0, 1);
      const seen = holds || (inside && !saved) ? 1 : gone;
      frames.push({
        transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(3)})`,
        opacity: seen,
      });
      shade.push({
        transform: `translate(${x.toFixed(1)}px, ${(ground - floor).toFixed(1)}px) scale(${(s * (1 + h / metre / 5)).toFixed(3)})`,
        opacity: (seen * clamp(1 - h / metre / 3.4, 0.15, 1)).toFixed(2),
      });
    }

    const rate = calm() ? 0.02 : 1;
    const timing = { duration: total * 1000 * rate, fill: "forwards" } as const;
    const wait = (sec: number) => new Promise((done) => window.setTimeout(done, Math.max(0, sec * 1000 * rate)));

    // ---------- Qorbobo ----------
    const sx = santa.left + santa.width / 2;
    const sy = santa.top + santa.height / 2;
    const tall = santa.height;
    let gx = tx;
    let gy = ty;
    if (fooled) gx = 2 * cx - tx;
    else if (!saved) gx = cx + clamp((tx - cx) * 0.62, -box.width * 0.36, box.width * 0.36);
    if (fooled) gy = line - box.height * 0.5;
    if (!inside) gy = Math.max(gy, box.top + box.height * 0.25);
    const stands = holds || weak;
    const up = Math.max(sy - gy, 0) + tall * 0.42;
    const lean = stands ? 0 : clamp(Math.atan2(gx - sx, up), -1.5, 1.5);
    const low = line - tall * 0.2;
    const mx = stands ? gx - sx : gx - Math.sin(lean) * tall * 0.5 - sx;
    const my = stands ? clamp(gy - sy, -tall * 0.35, tall * 0.1) : Math.min(gy + Math.cos(lean) * tall * 0.5, low) - sy;
    const deg = (lean * 180) / Math.PI;
    const flat = Math.abs(deg) > 28 ? Math.sign(deg) * 86 : deg * 0.2;
    const lands = Math.abs(deg) > 28 ? low - sy : 0;
    const reach = flight / total;
    const dive = k.animate(
      [
        { transform: "none" },
        {
          transform: `translateY(${tall * 0.05}px) scaleY(0.93)`,
          offset: reach * 0.32,
          easing: "cubic-bezier(0.2, 0.7, 0.4, 1)",
        },
        {
          transform: `translate(${mx}px, ${my}px) rotate(${deg}deg)`,
          offset: reach,
          easing: "cubic-bezier(0.5, 0, 0.9, 0.6)",
        },
        {
          transform: `translate(${mx * (stands ? 1 : 1.08)}px, ${stands ? my : lands}px) rotate(${stands ? 0 : flat}deg)`,
          offset: Math.min(reach + 0.2, 0.96),
        },
        {
          transform: `translate(${mx * (stands ? 1 : 1.08)}px, ${stands ? my : lands}px) rotate(${stands ? 0 : flat}deg)`,
        },
      ],
      timing,
    );

    // ---------- Zarba ----------
    puff(cx, floor, r * 0.55);
    b.dataset.at = "air";
    const fly = b.animate(frames, timing);
    const dark = shadow.current.animate(shade, timing);
    const roll = spin.current.animate(
      [{ transform: "none" }, { transform: `rotate(${(curl < 0 ? -1 : 1) * (500 + power * 700)}deg)` }],
      { ...timing, easing: "cubic-bezier(0.2, 0.6, 0.4, 1)" },
    );
    await wait(flight * 0.3);
    if (!alive.current) return;
    setPose(stands ? "catch" : "dive");
    await wait(flight * 0.7);
    if (!alive.current) return;

    // To‘p darvoza chizig‘iga yetdi
    b.dataset.at = inside && !saved ? "net" : !inside && !post && !bar ? "behind" : "air";
    const scored = inside && !saved;
    streak.current = scored ? streak.current + 1 : 0;
    setScore((s) => ({ goals: s.goals + (scored ? 1 : 0), shots: s.shots + 1 }));
    if (scored) {
      const run = streak.current;
      setGol((n) => n + 1);
      if (run > 3) say("many");
      else if (run === 3) say("three");
      else if (run === 2) say("two");
      else if (wide > 0.68 && high > 0.6) say("corner");
      else if (Math.abs(curl) > box.width * 0.16) say("curl");
      else if (fooled) say("wrong");
      else if (high < 0.22) say("low");
      else say("goal");
      await wait(netted - flight);
      shake(tx, ty, power);
    } else if (saved) say(weak ? "weak" : holds ? "middle" : "save");
    else if (post) say("post");
    else if (bar) say("bar");
    else if (tx > box.left && tx < box.right) say("over");
    else say(tx < cx ? "left" : "right");
    if (post || bar) shake(tx, box.top + 20, 0.05);
    if (landing) {
      const { at, x, y } = landing as { at: number; x: number; y: number };
      window.setTimeout(
        () => {
          const s = 1 / (1 + y * (1 / FAR - 1));
          if (alive.current) puff(cx + x * s, horizon + (floor - horizon) * s, r * 0.4);
        },
        Math.max(0, at - flight) * 1000 * rate,
      );
    }
    await fly.finished.catch(() => {});
    if (!alive.current) return;

    // ---------- Turib, joyiga qaytadi ----------
    setPose(scored ? "sad" : "happy");
    const rise = k.animate([{ transform: getComputedStyle(k).transform }, { transform: "none" }], {
      duration: 620 * rate,
      easing: "cubic-bezier(0.34, 1.2, 0.64, 1)",
    });
    dive.cancel();
    if (scored || holds) await wait(0.45);
    if (!alive.current) return;
    [fly, dark, roll].forEach((a) => a.cancel());
    delete b.dataset.at;
    b.animate(
      [
        { transform: "translateY(-70px) scale(0.7)", opacity: 0, easing: "ease-in" },
        { transform: "none", opacity: 1, offset: 0.55, easing: "ease-out" },
        { transform: "translateY(-14px)", offset: 0.78, easing: "ease-in" },
        { transform: "none" },
      ],
      { duration: 520 * rate },
    );
    await rise.finished.catch(() => {});
    busy.current = false;
    if (!alive.current) return;
    setPlaying(false);
    window.setTimeout(() => alive.current && !busy.current && setPose("ready"), 1300);
  };

  /* Maydonga bosilsa, to‘p o‘sha joyga tepiladi. Klaviaturada nishon tasodifiy, ba’zan qiyshiq ham ketadi */
  const aimAt = (at?: { x: number; y: number }) => {
    const g = goal.current?.getBoundingClientRect();
    if (!g) return;
    const x = at?.x ?? g.left + g.width * (Math.random() * 1.16 - 0.08);
    const y = at?.y ?? g.top + g.height * (Math.random() * 1.1 - 0.1);
    const err = () => (Math.random() - 0.5) * g.width * 0.05;
    shoot({ x: x + err(), y: y + err(), power: 0.55 + Math.random() * 0.35, curl: err() * 3 });
  };
  const press = useRef<{ x: number; y: number } | null>(null);
  const lift = (e: ReactPointerEvent) => {
    const from = press.current;
    press.current = null;
    if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) < 14) aimAt({ x: e.clientX, y: e.clientY });
  };

  /* To‘pni surib tepish: yo‘nalish, kuch va egri chiziq barmoqdan olinadi */
  const read = (): Shot | null => {
    const g = goal.current?.getBoundingClientRect();
    const b = ball.current?.getBoundingClientRect();
    const path = pull.current;
    const a = path[0];
    const z = path[path.length - 1];
    if (!g || !b || !a || path.length < 2) return null;
    const dx = z.x - a.x;
    const dy = z.y - a.y;
    const length = Math.hypot(dx, dy);
    if (dy > -12) return null;
    const cx = b.left + b.width / 2;
    const cy = b.top + b.height / 2;
    const recent = path.filter((p) => z.t - p.t < 110);
    const first = recent[0] ?? a;
    const speed = Math.hypot(z.x - first.x, z.y - first.y) / Math.max(z.t - first.t, 16);
    // Uzoq mo‘ljallab qo‘yib yuborilsa ham zarba kuchsiz bo‘lib qolmaydi
    const far = field.current?.offsetHeight ?? 400;
    const power = clamp(Math.max(0.12 + speed * 0.42, (length / far) * 0.75), 0.12, 1);
    // Chiziqdan eng ko‘p chetga chiqqan nuqta — aylanma zarba
    let bow = 0;
    for (const p of path) {
      const off = ((p.x - a.x) * dy - (p.y - a.y) * dx) / length;
      if (Math.abs(off) > Math.abs(bow)) bow = off;
    }
    const curl = Math.abs(bow) > 7 ? -bow * 2.4 : 0;
    const reach = cy + dy;
    if (reach < g.bottom) return { x: cx + dx, y: reach, power, curl };
    // Qisqa surilsa, yo‘nalish davom ettiriladi, balandlikni kuch belgilaydi
    return {
      x: cx + (dx / -dy) * (cy - g.bottom),
      y: g.bottom - g.height * clamp(power * 1.25 - 0.3, 0, 1.25),
      power,
      curl,
    };
  };

  const point = () => {
    const mark = guide.current;
    const f = field.current?.getBoundingClientRect();
    if (!mark || !f) return;
    const shot = read();
    mark.style.opacity = shot ? "1" : "0";
    if (shot) mark.style.transform = `translate(${shot.x - f.left}px, ${shot.y - f.top}px)`;
  };

  const grab = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (busy.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pull.current = [{ x: e.clientX, y: e.clientY, t: e.timeStamp }];
    if (Math.random() < 0.5) say("aim");
  };
  const drag = (e: ReactPointerEvent) => {
    if (!pull.current.length) return;
    pull.current.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
    point();
  };
  const release = (e: ReactPointerEvent) => {
    if (!pull.current.length) return;
    pull.current.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
    const shot = e.type === "pointerup" ? read() : null;
    pull.current = [];
    if (guide.current) guide.current.style.opacity = "0";
    if (shot) shoot(shot);
    else if (e.type === "pointerup") say("back");
  };

  return (
    <div className="zm-pitch">
      <SnowCap max={20} />
      <div ref={field} className="zm-field" data-playing={playing}>
        <svg className="zm-ground" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="zm-g-snow" x1="0" y1="132" x2="0" y2="300" gradientUnits="userSpaceOnUse">
              <stop stopColor="#9cc6d2" />
              <stop offset=".34" stopColor="#d5eaef" />
              <stop offset=".7" stopColor="#eef8fa" />
              <stop offset="1" stopColor="#a9ced8" />
            </linearGradient>
            <radialGradient id="zm-g-pool">
              <stop stopColor="#fffdf2" stopOpacity=".85" />
              <stop offset="1" stopColor="#fffdf2" stopOpacity="0" />
            </radialGradient>
          </defs>
          <path fill="#0d3542" d={STAND_PINES} />
          <path fill="url(#zm-g-snow)" d="M-300 134Q-160 112 -40 128T130 124T290 127T430 122T700 134V300H-300Z" />
          <path
            fill="#86b4c2"
            opacity=".45"
            d="M-300 146Q-60 134 100 143T340 141T700 146L700 152Q400 146 200 150T-300 152Z"
          />
          <ellipse cx="200" cy="214" rx="210" ry="62" fill="url(#zm-g-pool)" />
          <g fill="none" stroke="#5a93a4" strokeOpacity=".55">
            <path strokeWidth="2" d="M-300 186.500H700" />
            <path strokeWidth="2.400" d="M58 186.500L24 212H376L342 186.500" />
            <path strokeWidth="3.200" d="M-34 186.500L-150 281H550L434 186.500" />
          </g>
          <path
            stroke="#8dbac8"
            strokeOpacity=".5"
            strokeWidth="3"
            strokeLinecap="round"
            d="M120 226l7 2M141 238l8 1M96 246l8 3M262 230l8-2M283 243l8 1M252 257l9 2M150 262l8-1M306 222l6 2M74 226l6 1"
          />
        </svg>
        <span className="zm-lamp" />
        <span className="zm-lamp" />

        <div ref={goal} className="zm-goal">
          <svg viewBox="0 0 300 122" preserveAspectRatio="none" aria-hidden="true">
            <path className="zm-net" d={NET_SIDES} />
            <path ref={net} className="zm-net" d={NET_BACK} />
          </svg>
        </div>
        <span ref={shadow} className="zm-shadow" />
        <span ref={ball} className="zm-football">
          <svg ref={spin} viewBox="0 0 100 100" aria-hidden="true">
            <clipPath id="zm-round">
              <circle cx="50" cy="50" r="48" />
            </clipPath>
            <circle cx="50" cy="50" r="48" fill="#fbfeff" />
            <g clipPath="url(#zm-round)">
              <path d={PATCHES} fill="#0d2f3a" />
              <path d={SEAMS} fill="none" stroke="#0d2f3a" strokeWidth="3" />
            </g>
          </svg>
        </span>
        <span className="zm-keeper">
          <span ref={diver} className="zm-santa" data-pose={pose}>
            <Santa />
          </span>
        </span>
        <div className="zm-frame" aria-hidden="true">
          <SnowCap max={9} />
        </div>

        <button
          type="button"
          className="zm-aim"
          aria-label="Darvozaga zarba berish"
          onPointerDown={(e) => {
            press.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={lift}
          onPointerCancel={() => {
            press.current = null;
          }}
          onClick={(e) => e.detail === 0 && aimAt()}
        />
        <button
          type="button"
          className="zm-grab"
          tabIndex={-1}
          aria-hidden="true"
          onPointerDown={grab}
          onPointerMove={drag}
          onPointerUp={release}
          onPointerCancel={release}
        />
        <span ref={guide} className="zm-target" aria-hidden="true" />

        <p key={talk.key} className="zm-talk" role="status">
          {talk.text}
        </p>
        {gol > 0 && (
          <span key={gol} className="zm-result" aria-hidden="true">
            Gol!
          </span>
        )}
      </div>
      <p className="zm-score">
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
.zm-age li, .zm-pitch {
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
.zm .zh-aurora { top: -6%; height: 32%; }
.zm .zh-aurora + .zh-aurora { top: -4%; height: 26%; }
.zm .zh-aurora svg { opacity: 0.72; }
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
.zm-village { padding-top: 64px; background: linear-gradient(var(--ground), #0e3c4b 62%, var(--ground)); }
.zm .zm-village > p {
  width: min(100% - var(--edge) * 2, 25em);
  margin-inline: auto;
  font-size: clamp(1.4rem, 5.9vw, 2.3rem);
  font-weight: 500;
  line-height: 1.34;
  letter-spacing: -0.03em;
  text-wrap: pretty;
}
.zm-valley { position: relative; margin-top: -34px; height: clamp(410px, 108vw, 540px); }
.zm .zm-smoke { opacity: 0; animation: zm-smoke 6s linear infinite; }
.zm-smoke + .zm-smoke { animation-delay: -3s; }
@keyframes zm-smoke {
  from { opacity: 0; transform: translate(0, 12px); }
  35% { opacity: 0.34; }
  to { opacity: 0; transform: translate(9px, -20px); }
}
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
  box-shadow: inset 0 0 0 1px rgb(214 238 243 / 0.2), inset 0 1px 0 rgb(255 255 255 / 0.35), 0 0 70px -6px rgb(97 160 251 / 0.5);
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
.zm-screen { position: relative; flex: 1; min-height: 0; margin-inline: 8px; border-radius: 14px 14px 0 0; overflow: hidden; background: #0f1b4c; }
.zm-screen img { display: block; width: 100%; height: calc(100% - 42px); object-fit: cover; object-position: 50% 0; }
.zm-made {
  position: absolute;
  inset: auto 0 0;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: #06202b;
  color: var(--mist);
  font-size: 0.92rem;
  line-height: 1.3;
}
.zm-made b { color: #a8ecff; font-size: 1.15rem; letter-spacing: -0.03em; }
.zm .zm-atom { width: 26px; height: 26px; color: #61dafb; animation: zm-spin 16s linear infinite; will-change: transform; }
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
@media (max-width: 959px) {
  .zm-bar { height: 40px; }
  .zm-made { padding-block: 5px; font-size: 0.86rem; white-space: nowrap; }
  .zm-screen img { height: calc(100% - 36px); }
  .zm-open { height: 48px; margin: 0 6px 6px; }
  .zm-screen { margin-inline: 6px; }
}
@media (max-width: 719px) {
  .zm-stage { margin-top: 48px; }
  .zm .zm-window { top: -3%; height: 54.8%; }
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

/* ---------- Mehmonlar oynasi ---------- */
.zm-guests { display: grid; justify-items: center; text-align: center; }
.zm .zm-guests-lead { max-width: 28em; margin-top: 16px; color: var(--mist); font-size: 1.12rem; text-wrap: balance; }
.zm-big { position: relative; width: 100%; margin-top: 44px; padding: 13px 13px 15px; border-radius: 28px 28px 10px 10px; background: linear-gradient(100deg, #ffe3ca, #ffd0a6 45%, #e0a273); box-shadow: 0 0 110px 6px rgb(255 168 92 / 0.26), 0 34px 54px -28px rgb(0 8 14 / 0.95); scroll-margin: 20px; }
.zm-big-glass { position: relative; overflow: hidden; aspect-ratio: 4 / 5; width: 100%; max-height: 72svh; border-radius: 17px 17px 4px 4px; background: linear-gradient(#ffe9a8, #ffc061 38%, #ff8a4f 72%, #e2564a); box-shadow: 0 0 0 3px #a9683f; }
.zm-big-sun { position: absolute; top: 50%; left: 50%; width: 110%; aspect-ratio: 1; margin: -55% 0 0 -55%; background: radial-gradient(closest-side, #fffbe6, rgb(255 244 200 / 0.7) 40%, transparent); animation: zm-big-sun 9s ease-in-out infinite alternate; }
@keyframes zm-big-sun { from { transform: translate(-12%, 8%); } to { transform: translate(12%, -8%); } }
.zm-big canvas:not(.zh-cap) { position: absolute; inset: 0; width: 100%; height: 100%; }
.zm-big[data-mode="draw"] canvas:not(.zh-cap) { touch-action: none; cursor: crosshair; }
.zm-big-glass::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 8px 18px -6px rgb(40 20 12 / 0.6); background: linear-gradient(116deg, transparent 20%, rgb(255 255 255 / 0.1) 20% 30%, transparent 30% 34%, rgb(255 255 255 / 0.07) 34% 37%, transparent 37%); pointer-events: none; }
.zm .zm-big-name, .zm .zm-big-hint { position: absolute; z-index: 1; inset: auto 12px 16px; width: fit-content; max-width: calc(100% - 24px); margin-inline: auto; padding: 9px 20px 10px; border-radius: 24px; color: var(--snow); background: rgb(6 32 43 / 0.84); font-size: 1.06rem; font-weight: 600; line-height: 1.3; overflow-wrap: anywhere; pointer-events: none; }
.zm-big-name { animation: zm-big-name 0.8s 1.5s var(--spring) both; }
@keyframes zm-big-name { from { opacity: 0; transform: translateY(24px) scale(0.85); } }
.zm .zm-big-hint { inset: 50% 12px auto; transform: translateY(-50%); animation: zm-big-hint 1.4s ease-in-out infinite alternate; }
@keyframes zm-big-hint { from { opacity: 0.7; } to { opacity: 1; } }
.zm-hold { width: 100%; }
.zm-studio { display: grid; justify-items: center; }
.zm-easel { display: grid; justify-items: center; align-content: start; gap: 14px; width: min(100%, 460px); min-height: 100px; margin-top: 40px; }
.zm-tools { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
.zm .zm-tool { display: inline-flex; align-items: center; gap: 7px; height: 58px; padding: 0 18px; border-radius: 29px; background: rgb(214 238 243 / 0.13); font-size: 1rem; font-weight: 600; transition: transform 0.45s var(--spring), opacity 0.25s; }
.zm .zm-tool:active { transform: scale(0.95); }
@media (max-width: 479px) { .zm-tools { gap: 8px; } .zm .zm-tools .zm-tool { padding: 0 14px; } .zm .zm-tools .zm-send { padding: 0 22px; } }
.zm .zm-easel button:disabled { opacity: 0.42; cursor: default; }
.zm .zm-thanks { color: #ffdc9c; font-size: 1.2rem; font-weight: 600; animation: zm-verse 0.6s var(--ease); }
.zm-sign { display: grid; gap: 12px; width: 100%; text-align: left; animation: zm-verse 0.6s var(--ease); }
.zm-sign label, .zm-sign > span { font-size: 1.06rem; font-weight: 600; }
.zm-sign > span { margin-top: 8px; }
.zm-sign input { width: 100%; height: 58px; padding: 0 20px; border: 2px solid rgb(214 238 243 / 0.3); border-radius: 18px; color: var(--snow); background: rgb(3 20 28 / 0.55); font: inherit; font-size: 1.15rem; font-weight: 500; scroll-margin: 90px; }
.zm-sign input::placeholder { color: var(--mist); }
.zm-sign input:focus { border-color: #a6eefb; outline: none; }
.zm-sign input[aria-invalid="true"] { border-color: #ff9a78; }
.zm-kinds { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.zm .zm-kinds button { height: 48px; border-radius: 24px; background: rgb(214 238 243 / 0.12); font-weight: 500; transition: transform 0.45s var(--spring), background-color 0.25s, color 0.25s; }
.zm .zm-kinds button:active { transform: scale(0.95); }
.zm .zm-kinds [aria-pressed="true"] { color: var(--ground); background: #ffdc9c; font-weight: 600; }
.zm .zm-preview { margin-top: 10px; color: #ffdc9c; font-family: "Unbounded", sans-serif; font-size: clamp(1.1rem, 5vw, 1.4rem); font-weight: 700; line-height: 1.3; letter-spacing: -0.03em; text-align: center; overflow-wrap: anywhere; }
.zm .zm-problem { color: #ffb9a3; font-weight: 500; text-align: center; }
.zm-problem:empty { display: none; }
/* Chizish paytida: butun ekran */
html:has(.zm-studio[data-open="true"]) { overflow: hidden; overscroll-behavior: none; }
.zm-studio[data-open="true"] { position: fixed; z-index: 60; inset: 0; display: flex; flex-direction: column; align-items: center; gap: 14px; width: 100%; height: 100%; max-width: none; max-height: none; margin: 0; padding: calc(12px + env(safe-area-inset-top)) 12px calc(14px + env(safe-area-inset-bottom)); border: 0; overflow: hidden; overscroll-behavior: none; color: var(--snow); background: radial-gradient(110% 60% at 50% 40%, #3a2a2c, #0a2630 70%, #051820); text-align: center; animation: zm-studio 0.35s ease-out; }
@keyframes zm-studio { from { opacity: 0; } }
[data-open="true"] .zm-big { flex: 1; display: flex; width: 100%; min-height: 0; margin: 0; padding: 10px; border-radius: 26px; animation: zm-wide 0.55s var(--ease); }
@keyframes zm-wide { from { transform: scale(0.86); } }
[data-open="true"] .zm-big-glass { flex: 1; height: auto; max-height: none; aspect-ratio: auto; border-radius: 17px; }
[data-open="true"] .zm-big :is(.zh-cap, .zm-sill) { display: none; }
[data-open="true"] .zm-easel { flex: none; min-height: 0; margin: 0; }
.zm-studio[data-mode="draw"] { touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
.zm-studio[data-mode="sign"] { overflow-y: auto; }
.zm-studio[data-mode="sign"] .zm-big { display: none; }
.zm-studio[data-mode="sign"] .zm-easel { margin: auto; }
.zm-sign .zm-mine { justify-self: center; width: min(46vw, 27svh, 210px); aspect-ratio: 1; border: 7px solid #ffd0a6; border-radius: 22px; background: radial-gradient(circle at 50% 42%, #2c6577 10%, #4a8799 62%, #a9d0dc); box-shadow: 0 0 60px rgb(255 168 92 / 0.3); }
.zm-mine path { fill: none; stroke: #ffe2a0; stroke-width: 6.5; stroke-linecap: round; stroke-linejoin: round; }
/* Hamma izlar: bitta derazaning ko‘zlari */
.zm-traces { display: grid; grid-template-columns: repeat(2, 1fr); gap: 9px; width: 100%; margin-top: 34px; padding: 11px; border-radius: 24px 24px 12px 12px; background: linear-gradient(100deg, #ffe3ca, #ffd0a6 45%, #e0a273); box-shadow: 0 0 80px 2px rgb(255 168 92 / 0.18), 0 30px 50px -28px rgb(0 8 14 / 0.9); }
.zm .zm-trace { position: relative; overflow: hidden; display: flex; flex-direction: column; min-width: 0; border-radius: 13px; background: radial-gradient(circle at 50% 42%, #2c6577 10%, #4a8799 62%, #a9d0dc); box-shadow: 0 0 0 2px #a9683f; }
.zm-trace svg { display: block; width: 100%; height: auto; aspect-ratio: 1; transition: transform 0.5s var(--spring); }
.zm-trace:active svg { transform: scale(0.94); }
.zm-trace path { fill: none; stroke: #ffe2a0; stroke-width: 6.5; stroke-linecap: round; stroke-linejoin: round; }
.zm-trace .zm-trace-wet { stroke: #ff9a52; stroke-width: 12; opacity: 0.4; }
.zm-trace > span { display: grid; flex: 1; place-items: center; min-height: 52px; padding: 7px 10px 8px; background: #0a2630; font-size: 0.94rem; font-weight: 500; line-height: 1.3; overflow-wrap: anywhere; }
.zm .zm-guests-note { margin-top: 26px; color: var(--mist); }
.zm .zm-guests-note button { color: var(--snow); text-decoration: underline; text-underline-offset: 4px; }
.zm .zm-older { margin-top: 24px; }
@media (min-width: 600px) { .zm-big-glass { aspect-ratio: 16 / 10; } .zm-traces { grid-template-columns: repeat(3, 1fr); } }
@media (min-width: 960px) { .zm-big { width: min(100%, 980px); } .zm-big-glass { aspect-ratio: 16 / 9; } .zm-traces { grid-template-columns: repeat(4, 1fr); } }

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

/* ---------- Muzlagan oyna ---------- */
.zm-english { display: grid; gap: 40px; margin-top: 84px; }
.zm-english > div:last-child { align-self: center; }
.zm .zm-english p { max-width: 25em; margin-top: 12px; color: var(--mist); font-size: 1.12rem; text-wrap: pretty; }
.zm-frost {
  position: relative;
  width: 100%;
  max-width: 104svh;
  padding: 13px 13px 15px;
  border-radius: 26px 26px 10px 10px;
  background: linear-gradient(100deg, #ffe3ca, #ffd0a6 45%, #e0a273);
  box-shadow: 0 0 90px 4px rgb(255 168 92 / 0.24), 0 34px 54px -28px rgb(0 8 14 / 0.95);
}
.zm-pane { position: relative; overflow: hidden; aspect-ratio: 1.42; border-radius: 15px 15px 4px 4px; background: #c8643a; box-shadow: 0 0 0 3px #a9683f; }
.zm-room { position: absolute; inset: 0; width: 100%; height: 100%; }
.zm-pane canvas { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: pan-y; cursor: grab; }
.zm-pane::after { content: ""; position: absolute; inset: 0; border-radius: inherit; box-shadow: inset 0 8px 16px -6px rgb(60 20 8 / 0.65); background: linear-gradient(116deg, transparent 22%, rgb(255 255 255 / 0.16) 22% 31%, transparent 31% 35%, rgb(255 255 255 / 0.1) 35% 38%, transparent 38%); pointer-events: none; }
.zm-sill { position: absolute; inset: calc(100% - 4px) -9px auto; height: 20px; border-radius: 5px 5px 9px 9px; background: linear-gradient(#ffdcbb, #c98a5a); box-shadow: 0 16px 20px -10px rgb(0 8 14 / 0.8); }

/* ---------- Salovat ---------- */
@font-face {
  font-family: "Amiri";
  font-weight: 400;
  font-display: swap;
  src: url("https://fonts.gstatic.com/s/amiri/v30/J7aRnpd8CGxBHpUrtLMA7w.woff2") format("woff2");
  unicode-range: U+0600-06FF, U+200C-200E, U+FB50-FDFF, U+FE70-FEFC;
}
/* Qor bu yerda yozuv ostidan o‘tadi: uchqun arabcha harf nuqtasiga o‘xshab qolmasin */
.zm-salawat { position: relative; z-index: 6; overflow: hidden; padding: 70px var(--edge) 0; background: linear-gradient(transparent, #0b2d39 90px, #0d3f4d 46%, #17606c 82%); }
.zm-salawat-in { position: relative; z-index: 1; display: grid; gap: 34px; width: min(1160px, 100%); margin-inline: auto; }
.zm-salawat-in > div { min-width: 0; }
.zm-crescent { position: absolute; top: 46px; right: max(var(--edge), 50% - 560px); width: clamp(58px, 15vw, 96px); transform: rotate(-14deg); filter: drop-shadow(0 0 22px rgb(255 226 160 / 0.55)); }
.zm-salawat h2 { max-width: 75%; }
.zm .zm-hadith { max-width: 27em; margin-top: 16px; color: var(--mist); font-size: 1.12rem; text-wrap: pretty; }
.zm-hadith span { display: block; margin-top: 4px; font-size: 0.875rem; }
.zm-picks { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 26px; }
.zm .zm-picks button { height: 46px; padding: 0 18px; border-radius: 23px; color: var(--snow); background: rgb(214 238 243 / 0.12); font-size: 1rem; font-weight: 500; transition: transform 0.45s var(--spring), background-color 0.25s, color 0.25s; }
.zm .zm-picks button:active { transform: scale(0.95); }
.zm .zm-picks [aria-pressed="true"] { color: var(--ground); background: #ffdc9c; font-weight: 600; }
/* Salovat mehrob ichida turadi */
.zm-verse { position: relative; margin-top: 30px; padding: clamp(50px, 14vw, 74px) clamp(14px, 4vw, 34px) 30px; border: 1.5px solid rgb(255 220 156 / 0.5); border-radius: 50% 50% 30px 30px / clamp(70px, 20vw, 120px) clamp(70px, 20vw, 120px) 30px 30px; background: radial-gradient(90% 60% at 50% 0, rgb(255 214 140 / 0.24), transparent), rgb(5 32 42 / 0.5); box-shadow: 0 0 0 7px rgb(255 220 156 / 0.07), 0 24px 44px -20px rgb(0 10 16 / 0.7); animation: zm-verse 0.7s var(--ease); }
@keyframes zm-verse { from { opacity: 0; transform: translateY(18px); } }
.zm .zm-arab { color: #ffe3ae; font-family: "Amiri", "Noto Naskh Arabic", "Geeza Pro", "Traditional Arabic", serif; font-size: clamp(2.1rem, 9.4vw, 3.5rem); line-height: 1.85; text-align: center; text-wrap: balance; }
.zm-verse[data-long="true"] .zm-arab { font-size: clamp(1.6rem, 6.9vw, 2.3rem); line-height: 2; }
.zm .zm-read { margin-top: 16px; font-size: 1.16rem; font-weight: 600; line-height: 1.45; text-align: center; text-wrap: balance; }
.zm .zm-mean { margin-top: 8px; color: var(--mist); text-align: center; text-wrap: balance; }
.zm-tasbih { display: grid; justify-items: center; align-content: start; }
.zm .zm-tasbih > button:first-of-type { position: relative; width: min(82vw, 350px); aspect-ratio: 1; border-radius: 50%; transition: transform 0.45s var(--spring); }
.zm .zm-tasbih > button:first-of-type:active { transform: scale(0.97); transition-duration: 0.08s; }
.zm-beads { position: absolute; inset: 0; transition: transform 0.5s var(--spring); }
.zm-beads svg { display: block; width: 100%; height: 100%; filter: drop-shadow(0 8px 8px rgb(0 14 20 / 0.45)); }
.zm-imam { position: absolute; top: 9%; left: 50%; width: 9%; margin-left: -4.5%; }
.zm-count { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; padding-top: 12%; color: var(--mist); font-size: 1rem; line-height: 1.3; }
.zm-count b { color: var(--snow); font-size: clamp(3.6rem, 19vw, 5.4rem); font-weight: 800; line-height: 1.05; letter-spacing: -0.06em; font-variant-numeric: tabular-nums; animation: zm-tick 0.4s var(--spring); }
@keyframes zm-tick { from { transform: scale(0.8); } }
.zm .zm-praise { display: grid; place-items: center; min-height: 62px; margin-bottom: 8px; text-align: center; }
.zm-praise span { color: var(--mist); font-size: 1rem; }
.zm-praise [data-said="true"] { color: #ffdc9c; font-family: "Unbounded", sans-serif; font-size: clamp(1.15rem, 5.4vw, 1.5rem); font-weight: 700; line-height: 1.25; letter-spacing: -0.03em; text-shadow: 0 0 26px rgb(255 205 120 / 0.55); animation: zm-praise 0.65s var(--spring); }
@keyframes zm-praise { from { opacity: 0; transform: translateY(26px) scale(0.6); } }
.zm-tasbih[data-whole="true"] .zm-beads { filter: drop-shadow(0 0 16px rgb(255 210 130 / 0.75)); }
.zm-aura { position: absolute; inset: -6%; border-radius: 50%; background: radial-gradient(closest-side, rgb(255 214 140 / 0.42), rgb(255 200 116 / 0.16) 60%, transparent); transition: opacity 0.8s; }
.zm-ripple { position: absolute; inset: 8%; border: 2px solid #ffdc9c; border-radius: 50%; opacity: 0; animation: zm-ripple 1.1s cubic-bezier(0.2, 0.6, 0.4, 1); }
@keyframes zm-ripple { from { opacity: 0.8; transform: scale(0.4); } to { opacity: 0; transform: scale(1.3); } }
.zm-sparks { position: absolute; inset: 0; pointer-events: none; }
.zm-sparks svg { position: absolute; top: 50%; left: 50%; width: 20px; height: 20px; margin: -10px; opacity: 0; }
.zm .zm-again { height: 46px; margin-top: 4px; padding: 0 20px; color: var(--mist); font-size: 1rem; text-decoration: underline; text-underline-offset: 5px; }
.zm .zh-ground { z-index: 7; }
.zm-madrasa { overflow: visible; position: relative; display: block; width: calc(100% + var(--edge) * 2); height: clamp(250px, 66vw, 400px); margin: 10px calc(var(--edge) * -1) -1px; }

/* ---------- Futbol ---------- */
.zm-keep { white-space: nowrap; }
.zm-sport h2 { font-size: clamp(1.7rem, 9.4vw, 4.6rem); line-height: 1.04; }
.zm-sport h2 .zh-ice { display: block; padding: 0.04em 0.05em 0.16em 0; background-image: linear-gradient(#fff3e2 10%, #ffd0a6 55%, #ff9a78 95%); }
.zm .zm-sport > p { margin-top: 8px; color: var(--mist); font-size: 1.06rem; }
.zm-pitch { margin-top: 44px; border-radius: 32px; }
.zm-field {
  --goal-x: 7%;
  --goal-y: 29.5%;
  --goal-h: 33%;
  --ball: 12.5%;
  position: relative;
  overflow: hidden;
  aspect-ratio: 1 / 1.06;
  border-radius: 32px 32px 0 0;
  background: linear-gradient(#06202b, #17586a 40%);
  isolation: isolate;
  user-select: none;
  -webkit-user-select: none;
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
.zm-goal, .zm-frame { position: absolute; left: var(--goal-x); right: var(--goal-x); top: var(--goal-y); height: var(--goal-h); }
.zm-goal { z-index: 1; }
.zm-goal svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.zm-net { fill: none; stroke: rgb(255 255 255 / 0.6); stroke-width: 0.8; }
.zm-frame {
  z-index: 4;
  border: solid #fff;
  border-width: 6px 6px 0;
  border-radius: 4px 4px 0 0;
  box-shadow: inset 2px 2px 0 -0.5px #a9c4cc, 1px 0 0 #b9d0d7;
  margin: -3px;
  pointer-events: none;
}
.zm-frame .zh-cap { margin: -6px 0 0 -6px; }
.zm-keeper {
  position: absolute;
  z-index: 3;
  left: 50%;
  top: calc(var(--goal-y) + var(--goal-h) * 0.2);
  height: calc(var(--goal-h) * 0.83);
  aspect-ratio: 140 / 180;
  margin-left: calc(var(--goal-h) * -0.34);
  transform: translateX(-50%);
  margin-left: 0;
  pointer-events: none;
}
.zm-santa { display: block; height: 100%; will-change: transform; }
.zm-santa svg { display: block; width: 100%; height: 100%; overflow: visible; animation: zm-shift 1.5s ease-in-out infinite alternate; }
.zm-field[data-playing="true"] .zm-santa svg { animation-play-state: paused; }
@keyframes zm-shift { from { transform: translateX(-9%) rotate(-2deg); } to { transform: translateX(9%) rotate(2deg); } }
.zm-arm { transform: rotate(58deg); transition: transform 0.24s cubic-bezier(0.3, 0.9, 0.4, 1); }
[data-pose="dive"] .zm-arm { transform: rotate(187deg) scaleY(1.42); }
[data-pose="catch"] .zm-arm { transform: rotate(-30deg) scaleY(0.78); }
[data-pose="happy"] .zm-arm { transform: rotate(158deg); }
[data-pose="sad"] .zm-arm { transform: rotate(8deg); }
.zm-head { transform-box: fill-box; transform-origin: 50% 80%; transition: transform 0.35s var(--ease); }
[data-pose="sad"] .zm-head { transform: translateY(5px) rotate(-9deg); }
[data-pose="happy"] .zm-head { transform: translateY(-3px) rotate(6deg); }
.zm-mouth { transform-box: fill-box; transform-origin: 50% 50%; transition: transform 0.25s; }
[data-pose="happy"] .zm-mouth, [data-pose="dive"] .zm-mouth { transform: scale(1.35, 1.7); }
.zm-football, .zm-shadow { position: absolute; left: calc(50% - var(--ball) / 2); bottom: 6%; width: var(--ball); aspect-ratio: 1; pointer-events: none; }
.zm-football { z-index: 5; will-change: transform; }
.zm-football[data-at="net"] { z-index: 2; }
.zm-football[data-at="behind"] { z-index: 0; }
.zm-football svg { display: block; width: 100%; height: 100%; }
.zm-football::after {
  content: "";
  position: absolute;
  inset: 2%;
  border-radius: 50%;
  background: radial-gradient(circle at 36% 26%, rgb(255 255 255 / 0.55), rgb(255 255 255 / 0) 32%), radial-gradient(circle at 42% 34%, transparent 50%, rgb(8 44 58 / 0.55) 100%);
}
.zm-shadow { z-index: 0; bottom: 4.6%; aspect-ratio: 3.6; border-radius: 50%; background: radial-gradient(closest-side, rgb(8 44 58 / 0.65), transparent); transform-origin: 50% 50%; }
.zm-puff { position: absolute; z-index: 5; border-radius: 50%; background: #fff; pointer-events: none; }
.zm .zm-aim { position: absolute; z-index: 6; inset: 0; width: 100%; height: 100%; cursor: crosshair; }
.zm .zm-aim:focus-visible { outline-offset: -6px; border-radius: 32px 32px 0 0; }
.zm .zm-grab { position: absolute; z-index: 7; left: 50%; bottom: 0; width: 34%; height: 25%; transform: translateX(-50%); touch-action: none; cursor: grab; }
.zm .zm-grab:active { cursor: grabbing; }
.zm-target {
  position: absolute;
  z-index: 6;
  left: -19px;
  top: -19px;
  width: 38px;
  height: 38px;
  border: 3px solid var(--red);
  border-radius: 50%;
  background: radial-gradient(circle, var(--red) 4px, transparent 4.5px), rgb(255 255 255 / 0.35);
  opacity: 0;
  pointer-events: none;
}
.zm .zm-talk {
  position: absolute;
  z-index: 8;
  left: 50%;
  bottom: calc(100% - var(--goal-y) + 10px);
  width: max-content;
  max-width: min(76%, 23em);
  margin: 0;
  padding: 10px 18px 11px;
  border-radius: 22px;
  color: var(--ground);
  background: #fbfeff;
  box-shadow: 0 14px 28px -12px rgb(0 8 14 / 0.8);
  font-size: clamp(1rem, 4.3vw, 1.25rem);
  font-weight: 600;
  line-height: 1.28;
  letter-spacing: -0.015em;
  text-align: center;
  text-wrap: balance;
  pointer-events: none;
  transform: translateX(-50%);
  transform-origin: 0 100%;
  animation: zm-talk 0.5s var(--spring);
}
.zm-talk::after {
  content: "";
  position: absolute;
  left: calc(50% - 4px);
  top: calc(100% - 2px);
  width: 24px;
  height: 20px;
  background: inherit;
  clip-path: polygon(0 0, 100% 0, 22% 100%);
}
@keyframes zm-talk { from { opacity: 0; transform: scale(0.5) translateX(-50%); } }
.zm-result {
  position: absolute;
  z-index: 8;
  inset: 64% 0 auto;
  color: var(--red);
  font-size: clamp(3.4rem, 17vw, 6.4rem);
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.05em;
  text-align: center;
  text-shadow: 0 3px 0 #fff, 0 10px 24px rgb(0 30 44 / 0.35);
  pointer-events: none;
  opacity: 0;
  animation: zm-result 1.5s var(--ease);
}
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
  .zm-field { --goal-x: 22%; --goal-y: 28%; --goal-h: 38%; --ball: 6.6%; }
  .zm .zm-grab { width: 18%; }
  .zm-sport { text-align: center; }
  .zm .zm-score { gap: 64px; }
}
@media (min-width: 960px) {
  .zm-salawat { padding-top: 100px; }
  .zm-salawat-in { grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); align-items: center; gap: 60px; }
  .zm-crescent { right: 42%; }
  .zm-body { gap: 140px; padding-top: 110px; }
  .zm-valley { height: 560px; }
  .zm-project { --s: 500px; padding-top: 90px; }
  .zm .zm-about p, .zm .zm-demo p { font-size: 1.35rem; }
  .zm-english { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: 64px; margin-top: 120px; }
  .zm .zm-english p { font-size: 1.35rem; }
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
  .zm-english { grid-template-columns: 104svh minmax(0, 1fr); gap: 34px; }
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
        <Salawat />
        <Project />

        <div className="zm-body">
          <section>
            <h2>Biladigan dasturlash tillarim</h2>
            <Garland />
            <FrostWindow />
          </section>

          <section className="zm-sport">
            <h2>
              <span className="zh-ice">
                “Futbolsiz hayot <span className="zm-keep">bo‘lmaydi-da!”</span>
                <SnowCap text rate={1.6} />
              </span>
            </h2>
            <p>Eng sevimli sport turim futbol. To‘pni darvoza tomon suring yoki nishonni bosing.</p>
            <Pitch />
          </section>

          <GuestWindow />
        </div>
        <Dawn />
      </main>
    </div>
  );
}
