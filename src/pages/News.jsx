import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Sparkles } from "lucide-react";

const QUOTES = [
  {
    text: "Bir-biringizda o‘zib keting!",
    sub: "Do‘stingiz muvaffaqiyati — sizning ham muvaffaqiyatingiz. Birga o‘sing, birga yuksaling.",
    emoji: "🔥",
  },
  {
    text: "Har kuni 1% oldinga — bir yilda 37 barobar!",
    sub: "Kichik qadamlar katta natijaga olib boradi. To‘xtamang.",
    emoji: "🚀",
  },
  {
    text: "Sen bugun qilgan mehnating — ertangi senning boyliging.",
    sub: "Vaqtni behuda o‘tkazma. Har soniya — imkoniyat.",
    emoji: "💎",
  },
  {
    text: "Hech kim sen uchun orzularingni amalga oshirmaydi.",
    sub: "O‘zing harakat qil. Bugun — boshlash uchun eng yaxshi kun.",
    emoji: "⚡",
  },
];

const PAUSE = 6000; // har bir iqtibos ekranda turadigan vaqt (ms)

// Cho‘qqiga olib boradigan bekatlar, tog‘ rasmiga nisbatan foizda
const CAMPS = QUOTES.map((_, i) => {
  const t = i / (QUOTES.length - 1);
  return { x: 13 + t * 65, y: 80 - t * 64 + Math.sin(t * Math.PI) * 5 };
});

const TRAILS = CAMPS.slice(1).map((to, i) => {
  const from = CAMPS[i];
  const [x1, y1, x2, y2] = [from.x * 4, from.y * 2, to.x * 4, to.y * 2];
  return `M${x1} ${y1}Q${(x1 + x2) / 2 + 8} ${(y1 + y2) / 2 + 12} ${x2} ${y2}`;
});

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
    ...{ "--drift": `${(i % 2 ? -1 : 1) * (16 + (i % 30))}px` },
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
const dune = (seed) => {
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
const pine = (x, y, h) => {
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

const forest = (list) => list.map(([x, y, h]) => pine(x, y, h)).join("");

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
function Bird({ className }) {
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

/* ==================== USLUBLAR ==================== */
const CSS = `
@import url("https://fonts.googleapis.com/css2?family=Geologica:wght@400..800&display=swap");

/* Qorli tun va cho‘qqiga yo‘l.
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

html:has(.zh) { background: #071f29; }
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

/* ---------- Tog‘lar ---------- */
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

.zh h1 { font-weight: 800; }
.zh h1 b { display: inline-block; font-weight: inherit; }
@keyframes zh-name { from { transform: translateY(125%); } }

@media (min-width: 600px) {
  .zh-layer { height: 240px; }
  .zh-far { height: 310px; }
  .zh-front { height: 200px; }
}
@media (min-width: 900px) {
  .zh { --pile: 24px; }
}
@media (min-width: 1700px) {
  .zh-layer { height: 320px; }
  .zh-far { height: 420px; }
  .zh-front { height: 260px; }
}
@media (orientation: landscape) and (max-height: 500px) {
  .zh { --pile: 20px; }
  .zh-layer { height: 110px; }
  .zh-far { height: 150px; }
  .zh-front { height: 90px; }
}

.zm .zh-scene {
  z-index: 0;
  background: linear-gradient(#071f29, #14495a 48%, #2f7682 74%, #e8b893 100%);
}
.zm .zh-far path:first-child { fill: #4f8d96; }
.zm .zh-mid path { fill: #24606d; }

.zm-main {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: min(1120px, 100%);
  min-height: 100vh;
  min-height: 100svh;
  margin-inline: auto;
  padding: max(22px, env(safe-area-inset-top)) 20px calc(var(--pile) + 4px);
}

.zm-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
}
.zm-top p {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--mist);
  font-size: 0.94rem;
}
.zm-top p svg { color: #ffd3ad; }
.zm .zm-back {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 48px;
  padding: 0 20px 0 14px;
  border-radius: 24px;
  color: var(--ground);
  background: #ffd3ad;
  font-weight: 600;
  transition: transform 0.45s var(--spring);
}
.zm .zm-back:active { transform: scale(0.94); transition-duration: 0.08s; }
.zm-back .zh-heap { top: -9px; left: 12px; width: calc(100% - 24px); height: 15px; }

/* Iqtiboslar bitta katakda ustma-ust turadi, shuning uchun almashganda sahifa sakramaydi */
.zm-stage {
  flex: 1;
  display: grid;
  align-items: center;
  width: 100%;
  padding-block: 20px 34px;
  text-align: center;
  touch-action: pan-y;
  user-select: none;
  -webkit-user-select: none;
}
.zm-quote { grid-area: 1 / 1; visibility: hidden; }
.zm-quote[data-state="on"] { visibility: visible; }
.zm-quote[data-state="out"] { animation: zm-out 0.32s ease-in both; }
@keyframes zm-out {
  from { visibility: visible; opacity: 1; }
  to { visibility: hidden; opacity: 0; transform: translateY(-26px); }
}

.zm-emoji { display: block; font-size: clamp(3rem, 9svh, 5rem); line-height: 1.1; }
[data-state="on"] .zm-emoji { animation: zm-emoji 0.8s 0.2s var(--spring) both; }
@keyframes zm-emoji { from { opacity: 0; transform: scale(0.2) rotate(-35deg); } }

.zm .zm-quote h1 {
  max-width: 17ch;
  margin: 14px auto 0;
  font-size: clamp(1.9rem, min(9.4vw, 7.4svh), 4.6rem);
  line-height: 1.08;
  letter-spacing: -0.045em;
  text-wrap: balance;
}
.zm .zm-quote h1 span {
  display: inline-block;
  overflow: clip;
  margin: 0 -0.05em -0.2em;
  padding: 0.08em 0.05em 0.2em;
  white-space: pre;
}
.zm .zm-quote h1 b { animation: none; }
.zm .zm-quote[data-state="on"] h1 b {
  animation: zh-name 0.85s calc(0.26s + var(--n) * 0.055s) var(--ease) both;
}
.zm-quote p {
  max-width: 44ch;
  margin: 18px auto 0;
  color: #d3e6e8;
  font-size: clamp(1rem, 2.4svh, 1.2rem);
  text-wrap: balance;
}
[data-state="on"] p { animation: zm-sub 0.8s 0.65s var(--ease) both; }
@keyframes zm-sub { from { opacity: 0; transform: translateY(18px); } }

/* ---------- Cho‘qqiga yo‘l ---------- */
.zm-climb {
  position: relative;
  flex: none;
  width: min(100%, 56svh, 600px);
  aspect-ratio: 2;
  animation: zm-rise 1.4s var(--ease) both;
}
@keyframes zm-rise { from { transform: translateY(60%); } }
.zm-climb > svg { position: absolute; inset: 0; overflow: visible; }
.zm-trail {
  fill: none;
  stroke: var(--red);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-dasharray: 0.1 8;
  opacity: 0.4;
  transition: opacity 0.5s 0.3s;
}
.zm-trail[data-on="true"] { opacity: 1; }
.zm-flag {
  transform-box: fill-box;
  transform-origin: 0 50%;
  animation: zm-flag 1.1s ease-in-out infinite alternate;
}
@keyframes zm-flag {
  from { transform: skewY(-7deg); }
  to { transform: skewY(8deg) scaleX(0.86); }
}

.zm .zm-camp {
  position: absolute;
  width: 48px;
  height: 48px;
  margin: -24px 0 0 -24px;
  border-radius: 50%;
}
.zm-camp::before {
  content: "";
  position: absolute;
  inset: 16px;
  border-radius: 50%;
  background: #ffd3ad;
  transition: transform 0.5s var(--spring);
}
.zm-camp[aria-current]::before { transform: scale(0.6); }

/* Qush: qatlam bekatdan bekatga suriladi, ichkisi esa yoy chizib uchadi */
.zm-flight {
  position: absolute;
  inset: 0;
  pointer-events: none;
  transition: transform 1s cubic-bezier(0.5, 0, 0.2, 1);
  will-change: transform;
}
.zm-wing { position: absolute; left: -24px; top: -47px; width: 48px; }
.zm-wing[data-moved="true"] { animation: zm-fly 1s ease-in-out; }
.zm-wing > span { display: block; }
.zm-wing > span[data-right="true"] { transform: scaleX(-1); }
.zm-wing svg { display: block; width: 100%; }
@keyframes zm-fly {
  25% { transform: translateY(-34px) rotate(-9deg); }
  50% { transform: translateY(-46px) rotate(7deg); }
  75% { transform: translateY(-26px) rotate(-6deg); }
}

/* Past bo‘yli telefon */
@media (max-width: 599px) and (max-height: 600px) {
  .zm-main { padding-top: 16px; }
  .zm .zh-far { height: 170px; }
  .zm .zh-mid { height: 150px; }
  .zm .zh-front { height: 120px; }
  .zm-stage { padding-block: 6px 26px; }
  .zm-emoji { font-size: 2.5rem; }
  .zm .zm-quote h1 { margin-top: 8px; font-size: 1.8rem; }
  .zm-quote p { margin-top: 10px; font-size: 0.94rem; }
  .zm-climb { width: 50svh; }
}

/* Yonboshlatilgan telefon: matn chapda, tog‘ o‘ngda */
@media (orientation: landscape) and (max-height: 500px) {
  .zm-main { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); column-gap: 28px; grid-template-rows: auto 1fr; }
  .zm .zh-far { bottom: -60px; }
  .zm .zh-mid { bottom: -50px; }
  .zm .zh-front { bottom: -45px; }
  .zm-top { grid-column: 1 / -1; }
  .zm-stage { align-items: start; padding-block: 4px 50px; text-align: left; }
  .zm .zm-quote h1 { margin: 6px 0 0; font-size: min(4.4vw, 10svh); }
  .zm-quote p { margin: 10px 0 0; font-size: 0.94rem; }
  .zm-emoji { font-size: 2.2rem; }
  .zm-climb { width: 100%; align-self: end; }
}

@media (prefers-reduced-motion: reduce) {
  .zh-snow { display: none; }
  .zh *, .zh *::before, .zh *::after {
    animation: none !important;
    transition: none !important;
  }
}
`;

/* ==================== SAHIFA ==================== */
export default function News() {
  const [step, setStep] = useState({ now: 0, before: -1 });
  const [held, setHeld] = useState(false);
  const touch = useRef(null);
  const { now, before } = step;

  const go = (n) =>
    setStep((s) => {
      const next = (n + QUOTES.length) % QUOTES.length;
      return next === s.now ? s : { now: next, before: s.now };
    });

  // Har almashganda vaqt noldan sanaladi; barmoq ekranda tursa, o‘qib olish uchun kutadi
  useEffect(() => {
    if (held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => go(now + 1), PAUSE);
    return () => window.clearTimeout(id);
  }, [now, held]);

  const onDown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    touch.current = { x: e.clientX, y: e.clientY };
    setHeld(true);
  };

  const onUp = (e) => {
    const from = touch.current;
    touch.current = null;
    setHeld(false);
    if (!from || e.type !== "pointerup") return;
    const dx = e.clientX - from.x;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - from.y)) go(now + (dx < 0 ? 1 : -1));
  };

  return (
    <div className="zh zm">
      <style>{CSS}</style>
      <Scenery />
      <Snowfall />
      <SnowGround />

      <main className="zm-main">
        <div className="zm-top">
          <Link to="/" className="zm-back">
            <SnowHeap />
            <ArrowLeft size={20} /> Bosh sahifa
          </Link>
          <p>
            <Sparkles size={18} aria-hidden="true" /> Kunlik ilhom
          </p>
        </div>

        <div className="zm-stage" onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={onUp}>
          {QUOTES.map((q, i) => (
            <section key={q.text} className="zm-quote" data-state={i === now ? "on" : i === before ? "out" : "off"}>
              <span className="zm-emoji" aria-hidden="true">
                {q.emoji}
              </span>
              <h1>
                {q.text.split(/ (?!—)/).map((word, n) => (
                  <span key={n}>
                    <b style={{ "--n": n }}>{word}</b>{" "}
                  </span>
                ))}
              </h1>
              <p>{q.sub}</p>
            </section>
          ))}
        </div>

        <div className="zm-climb">
          <svg viewBox="0 0 400 200" aria-hidden="true">
            <path
              fill="#0b2a33"
              d="M-420 330L-120 214L-40 196L20 172L52 158L92 142L128 118L186 101L226 78L262 52L312 30L336 58L366 74L398 112L450 140L520 190L700 330Z"
            />
            <path fill="#f4fbfb" d="M312 30L262 52L244 66L266 62L276 76L292 62L308 80L322 60L340 72L346 63L336 58Z" />
            {TRAILS.map((d, i) => (
              <path key={d} d={d} className="zm-trail" data-on={i < now} />
            ))}
            <path d="M326 34V-2" stroke="#f4fbfb" strokeWidth="2.5" strokeLinecap="round" />
            <path className="zm-flag" fill="#ff6b4a" d="M327 -2L352 6L327 14Z" />
          </svg>

          {CAMPS.map((c, i) => (
            <button
              key={i}
              type="button"
              className="zm-camp"
              style={{ left: `${c.x}%`, top: `${c.y}%` }}
              onClick={() => go(i)}
              aria-label={`${i + 1}-motivatsiya`}
              aria-current={i === now || undefined}
            />
          ))}

          <div className="zm-flight" style={{ transform: `translate(${CAMPS[now].x}%, ${CAMPS[now].y}%)` }}>
            <span key={now} className="zm-wing" data-moved={before >= 0}>
              <span data-right={now > before}>
                <Bird />
              </span>
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
