import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Link } from "react-router-dom";
import yorMusic from "./yor.mp3";
import prichinMusic from "./Xcho_Пабло_Mr_Lambo_100_причин_Official_Audio.mp3";
import { BadgeCheck, BookOpen, Code2, Github, Globe, Heart, ImagePlus, Instagram, Pause, Phone, Play, Send, SkipBack, SkipForward, Trash2 } from "lucide-react";

/* ====== SHU YERNI O‘ZINGIZGA MOSLANG ====== */
const ADMIN_PIN = "2005"; // faqat tasodifiy odamlardan himoya, haqiqiy xavfsizlik emas
const NAME = "Erkinov Ziyodullo";
const STATUS = "ps: veb va mobil ilovalar yarataman";
const BIRTH = new Date("2005-06-29T00:00:00");
// mp3 fayllar shu fayl yonida (src/pages) turishi kerak
const TRACKS = [
  { title: "Yor", artist: "G‘aybulla Tursunov", src: yorMusic },
  { title: "100 причин", artist: "Xcho, Пабло, Mr Lambo", src: prichinMusic },
];

const LINKS = [
  { name: "Telegram", url: "https://t.me/erkinovziyodullo", icon: Send, color: "#229ed9" },
  { name: "Instagram", url: "https://www.instagram.com/erkinov_ziyodulla1", icon: Instagram, color: "#d6249f" },
  { name: "GitHub", url: "https://github.com/ziyodullo1234", icon: Github, color: "#3b4252" },
  // profil havolangiz bo‘lsa, shu url o‘rniga yozing
  { name: "Mutolaa", url: "https://apps.apple.com/us/app/mutolaa/id6475738561", icon: BookOpen, color: "#b7791f" },
  { name: "+998 95 057 10 17", url: "tel:+998950571017", icon: Phone, color: "#1f9d55" },
];

const PROJECTS = [
  { name: "Shaxsiy portfolio", url: "https://erkinov-ziyodullo.uz/", icon: Globe, color: "#3b63e6" },
  { name: "O‘quv markazi CRM tizimi", url: "https://o-quv-markazi-crm-tizimi.onrender.com/", icon: Code2, color: "#7c3aed" },
];
/* ========================================= */

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=Manrope:wght@400;600;700&display=swap');
.diary{font-family:Manrope,system-ui,sans-serif;color-scheme:dark}
.display{font-family:'Bricolage Grotesque',Manrope,sans-serif}
@keyframes eq{from{transform:scaleY(.2)}to{transform:scaleY(1)}}
@keyframes snow{to{transform:translate(var(--drift),105vh)}}
@keyframes blink{50%{opacity:.3}}
@keyframes slide{from{opacity:0;transform:translateX(16px)}}`;

const glass = "rounded-3xl border border-white/10 bg-white/[0.05] backdrop-blur-xl";
const field = "rounded-2xl border border-white/10 bg-black/25 px-4 py-2.5 text-base outline-none placeholder:text-white/35 focus:border-[#ffb38a]";
const primary = "rounded-full bg-gradient-to-r from-[#ffb38a] to-[#ff7eb6] px-5 py-2.5 text-sm font-bold text-[#1a1024] transition hover:brightness-110 disabled:opacity-40";

const dayKey = (t) => new Date(t).toLocaleDateString("ru-RU");
const timeOf = (t) => new Date(t).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });

function useStored(key, init) {
  const [v, setV] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? init;
    } catch {
      return init;
    }
  });
  const [err, setErr] = useState("");
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v));
      setErr("");
    } catch {
      setErr("Joy yetmadi: eski postlarni o‘chiring.");
    }
  }, [key, v]);
  return [v, setV, err];
}

const compress = (file, max = 900) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = img.width * k;
      c.height = img.height * k;
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.72));
    };
    img.onerror = reject;
    img.src = url;
  });

function since(from, now) {
  let y = now.getFullYear() - from.getFullYear();
  let m = now.getMonth() - from.getMonth();
  let d = now.getDate() - from.getDate();
  let h = now.getHours() - from.getHours();
  let mi = now.getMinutes() - from.getMinutes();
  let s = now.getSeconds() - from.getSeconds();
  if (s < 0) { s += 60; mi--; }
  if (mi < 0) { mi += 60; h--; }
  if (h < 0) { h += 24; d--; }
  if (d < 0) { d += new Date(now.getFullYear(), now.getMonth(), 0).getDate(); m--; }
  if (m < 0) { m += 12; y--; }
  return [[y, "yil"], [m, "oy"], [d, "kun"], [h, "soat"], [mi, "daq"], [s, "son"]];
}

function AgeCounter() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <dl className="mt-6 grid grid-cols-6 divide-x divide-white/10 rounded-2xl border border-white/10 bg-black/20 py-3">
      {since(BIRTH, now).map(([n, label]) => (
        <div key={label} className="flex flex-col-reverse">
          <dt className="text-[11px] text-white/45">{label}</dt>
          <dd className="display text-xl font-extrabold tabular-nums text-[#ffb38a]">{n}</dd>
        </div>
      ))}
    </dl>
  );
}

// Qor: joylashuvlar bir marta hisoblanadi, shuning uchun qayta chizilganda sakramaydi
const FLAKES = Array.from({ length: 60 }, (_, n) => ({
  left: `${(n * 37.7) % 100}%`,
  size: 2 + (n % 4) * 1.5,
  time: 8 + ((n * 7) % 11),
  delay: -((n * 13) % 19),
  drift: `${((n % 7) - 3) * 14}px`,
}));

function Snow() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-20 overflow-hidden motion-reduce:hidden">
      {FLAKES.map((f, n) => (
        <span
          key={n}
          className="absolute -top-3 rounded-full bg-white/80 shadow-[0_0_6px_rgba(255,255,255,.8)]"
          style={{ left: f.left, width: f.size, height: f.size, "--drift": f.drift, animation: `snow ${f.time}s ${f.delay}s linear infinite` }}
        />
      ))}
    </div>
  );
}

const LIGHTS = ["#ff5d6c", "#ffd166", "#4ade80", "#60a5fa"];

const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function Player() {
  const audio = useRef(null);
  const want = useRef(false); // trek almashganda davom ettirish kerakmi
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const track = TRACKS[i];
  const play = () => audio.current.play().catch(() => {});

  useEffect(() => {
    if (want.current) play();
  }, [i]);

  const go = (next, auto = playing) => {
    want.current = auto;
    setTime(0);
    setDur(0);
    setI((next + TRACKS.length) % TRACKS.length);
  };
  const skip = "rounded-full p-3 text-white/70 transition hover:bg-white/10 hover:text-white active:scale-90";

  return (
    <div className="relative mt-6 rounded-3xl border border-[#ffd166]/30 bg-gradient-to-b from-[#3a1030]/80 to-[#0d1b2e]/80 p-4 pt-6 shadow-[0_0_40px_rgba(255,93,108,.18)]">
      <div aria-hidden className="absolute inset-x-5 -top-1.5 flex justify-between border-t border-white/20">
        {Array.from({ length: 12 }, (_, n) => {
          const color = LIGHTS[n % LIGHTS.length];
          return <span key={n} className="mt-0.5 h-3 w-2 rounded-full motion-safe:animate-[blink_1.6s_ease-in-out_infinite]" style={{ background: color, boxShadow: `0 0 10px ${color}`, animationDelay: `${(n % 4) * 0.4}s` }} />;
        })}
      </div>
      <audio
        ref={audio}
        src={track.src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
        onEnded={() => go(i + 1, true)}
      />
      <span aria-hidden className={`mx-auto grid h-32 w-32 place-items-center rounded-full bg-[repeating-radial-gradient(#2a1c4d_0_3px,#0f0a1f_3px_6px)] ring-4 ring-[#ffd166]/50 transition-shadow duration-700 motion-safe:animate-[spin_5s_linear_infinite] ${playing ? "shadow-[0_0_45px_rgba(255,209,102,.55)]" : "[animation-play-state:paused]"}`}>
        <span className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-[#ff5d6c] to-[#ffd166] text-2xl">🎄</span>
      </span>
      <div key={i} className="mt-4 motion-safe:animate-[slide_.4s_ease-out]">
        <p className="display truncate text-xl font-extrabold">{track.title}</p>
        <p className="truncate text-sm text-white/55">{track.artist}</p>
      </div>
      <div aria-hidden className="mt-3 flex h-8 items-end justify-center gap-1">
        {Array.from({ length: 24 }, (_, n) => (
          <span key={n} className="h-full w-1 origin-bottom rounded-full bg-gradient-to-t from-[#ff5d6c] to-[#ffd166]" style={playing ? { animation: `eq ${0.5 + (n % 5) * 0.12}s ${(n % 7) * 0.09}s ease-in-out infinite alternate` } : { transform: "scaleY(.15)" }} />
        ))}
      </div>

      <input type="range" min={0} max={dur || 0} step="any" value={time} onChange={(e) => (audio.current.currentTime = Number(e.target.value))} aria-label="Qo‘shiq vaqti" className="mt-4 w-full accent-[#ffd166]" />
      <div className="flex justify-between text-xs tabular-nums text-white/45">
        <span>{mmss(time)}</span>
        <span>{mmss(dur)}</span>
      </div>

      <div className="flex items-center justify-center gap-4">
        <button type="button" onClick={() => go(i - 1)} aria-label="Oldingi qo‘shiq" className={skip}>
          <SkipBack size={22} fill="currentColor" />
        </button>
        <button type="button" onClick={() => (playing ? audio.current.pause() : play())} aria-label={playing ? "To‘xtatish" : "Ijro etish"} className={`${primary} grid h-14 w-14 place-items-center !p-0 active:scale-90`}>
          {playing ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
        </button>
        <button type="button" onClick={() => go(i + 1)} aria-label="Keyingi qo‘shiq" className={skip}>
          <SkipForward size={22} fill="currentColor" />
        </button>
      </div>

      <ul className="mt-3 grid gap-1 text-left text-sm">
        {TRACKS.map((t, n) => (
          <li key={t.title}>
            <button type="button" onClick={() => (n === i ? play() : go(n, true))} aria-current={n === i} className={`w-full truncate rounded-xl px-3 py-2 text-left transition ${n === i ? "bg-white/10 font-bold text-[#ffb38a]" : "text-white/60 hover:bg-white/5"}`}>
              {t.title} <span className="font-normal text-white/40">{t.artist}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LinkList({ items }) {
  return (
    <ul className="grid gap-3">
      {items.map((l) => (
        <li key={l.name}>
          <a
            href={l.url}
            target={l.url.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-2.5 text-left transition hover:border-white/30 hover:bg-white/10"
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-white" style={{ background: l.color }}>
              <l.icon size={23} />
            </span>
            <span className="min-w-0 flex-1 font-bold">{l.name}</span>
            <span className="rounded-lg bg-white p-1" aria-hidden>
              <QRCodeSVG value={l.url} size={40} />
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Post({ p, admin, liked, onLike, onDelete }) {
  return (
    <article className={`${glass} overflow-hidden p-2`}>
      {p.image && <img src={p.image} alt="" className="w-full rounded-2xl object-cover" />}
      {p.text && <p className="whitespace-pre-wrap break-words px-3 pt-3 leading-relaxed text-white/90">{p.text}</p>}
      <div className="flex items-center justify-between px-3 pt-2 text-sm text-white/40">
        <time>{timeOf(p.time)}</time>
        <div className="flex">
          {admin && (
            <button type="button" onClick={onDelete} aria-label="O‘chirish" className="p-2 hover:text-red-400">
              <Trash2 size={17} />
            </button>
          )}
          <button type="button" onClick={onLike} aria-pressed={liked} aria-label="Yoqdi" className={`flex items-center gap-1.5 p-2 transition active:scale-125 ${liked ? "text-[#ff7eb6]" : ""}`}>
            <Heart size={18} fill={liked ? "currentColor" : "none"} />
            {p.likes > 0 && p.likes}
          </button>
        </div>
      </div>
    </article>
  );
}

function Composer({ onAdd }) {
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [busy, setBusy] = useState(false);
  const pick = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setBusy(true);
    try {
      setImage(await compress(f));
    } catch {}
    setBusy(false);
  };
  const submit = () => {
    onAdd({ id: Date.now(), time: Date.now(), text: text.trim(), image, likes: 0 });
    setText("");
    setImage(null);
  };
  return (
    <div className={`${glass} mb-4 grid gap-3 p-3`}>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={500} placeholder="Bugun nima bo‘ldi?" aria-label="Post matni" className={`${field} w-full resize-none`} />
      {image && <img src={image} alt="" className="max-h-40 rounded-xl object-cover" />}
      <div className="flex items-center justify-between">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#ffb38a]">
          <ImagePlus size={18} />
          {busy ? "Yuklanmoqda..." : "Rasm qo‘shish"}
          <input type="file" accept="image/*" hidden onChange={pick} />
        </label>
        <button type="button" onClick={submit} disabled={busy || (!text.trim() && !image)} className={primary}>Joylash</button>
      </div>
    </div>
  );
}

export function Home() {
  const [posts, setPosts, err] = useStored("diary-posts", []);
  const [liked, setLiked] = useStored("diary-liked", []);
  const [avatar, setAvatar] = useStored("diary-avatar", "");
  const [admin, setAdmin] = useState(false);
  const [pin, setPin] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const today = dayKey(Date.now());
  const sorted = [...posts].sort((a, b) => b.time - a.time);
  const todays = sorted.filter((p) => dayKey(p.time) === today);
  const groups = sorted.reduce((acc, p) => {
    const k = dayKey(p.time);
    const d = new Date(p.time).setHours(0, 0, 0, 0);
    if (k === today) return acc;
    if (from && d < new Date(`${from}T00:00:00`)) return acc;
    if (to && d > new Date(`${to}T00:00:00`)) return acc;
    (acc[k] ||= []).push(p);
    return acc;
  }, {});

  const like = (id) => {
    const has = liked.includes(id);
    setLiked(has ? liked.filter((x) => x !== id) : [...liked, id]);
    setPosts(posts.map((p) => (p.id === id ? { ...p, likes: Math.max(0, p.likes + (has ? -1 : 1)) } : p)));
  };
  const renderPost = (p) => (
    <Post key={p.id} p={p} admin={admin} liked={liked.includes(p.id)} onLike={() => like(p.id)} onDelete={() => setPosts(posts.filter((x) => x.id !== p.id))} />
  );
  const setPhoto = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      setAvatar(await compress(f, 300));
    } catch {}
  };

  const heading = "display mb-4 text-2xl font-extrabold tracking-tight";
  const empty = "rounded-3xl border border-dashed border-white/15 px-5 py-10 text-center text-sm text-white/45";

  return (
    <div className="diary relative isolate min-h-screen overflow-x-clip bg-[#100b1d] text-[#f6f1ff]">
      <style>{FONTS}</style>
      <Snow />
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(60rem_40rem_at_50%_-10%,rgba(131,58,180,.45),transparent),radial-gradient(40rem_30rem_at_100%_100%,rgba(225,48,108,.2),transparent)]" />

      {/* telefon: 1 ustun, planshet: 2, katta ekran: 3 */}
      <main className="mx-auto grid max-w-[1360px] items-start gap-8 px-4 py-6 md:grid-cols-[360px_1fr] md:px-6 md:py-10 xl:grid-cols-[1fr_420px_1fr]">
        <section className="mx-auto w-full max-w-md md:row-span-2 xl:col-start-2 xl:row-span-1 xl:row-start-1">
          <div className={`${glass} !rounded-[2.5rem] px-5 pb-4 pt-9 text-center shadow-2xl shadow-black/40`}>
            <label className={`relative mx-auto block h-36 w-36 ${admin ? "cursor-pointer" : ""}`}>
              <span aria-hidden className="absolute inset-0 rounded-full bg-[conic-gradient(#ffb38a,#ff7eb6,#8b5cf6,#ffb38a)] motion-safe:animate-[spin_8s_linear_infinite]" />
              <span className="display absolute inset-1 grid place-items-center overflow-hidden rounded-full border-4 border-[#1a1230] bg-[#241942] text-5xl font-extrabold">
                {avatar ? <img src={avatar} alt={NAME} className="h-full w-full object-cover" /> : NAME[0]}
              </span>
              {admin && <input type="file" accept="image/*" hidden onChange={setPhoto} />}
            </label>
            <h1 className="display mt-5 text-3xl font-extrabold leading-tight tracking-tight">
              {NAME} <BadgeCheck size={22} className="inline text-sky-400" aria-label="Tasdiqlangan" />
            </h1>
            <p className="mt-2 text-white/65">{STATUS}</p>
            <p className="display mt-4 text-lg font-extrabold text-[#ffd166]">Yangi yilingiz muborak, 2027! 🎉</p>
            <Player />
            <AgeCounter />
            <p className="mt-2 text-sm text-white/45">2005-yil 29-iyunda tug‘ilgan</p>
            <div className="mt-6">
              <LinkList items={LINKS} />
            </div>
            <h2 className="display mb-3 mt-7 text-xl font-extrabold">Loyihalarim</h2>
            <LinkList items={PROJECTS} />
            <Link to="/news" className={`${primary} my-2 block`}>Yangiliklar</Link>
          </div>

          <div className="mt-4 text-center">
            {admin ? (
              <button type="button" onClick={() => setAdmin(false)} className="text-sm text-white/55 underline">Admin rejimidan chiqish</button>
            ) : (
              <form
                className="inline-flex items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (pin === ADMIN_PIN) setAdmin(true);
                  setPin("");
                }}
              >
                <input type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="Admin PIN" aria-label="Admin PIN" className={`${field} w-36 !rounded-full`} />
                <button className="px-3 py-2 text-sm text-white/55">Kirish</button>
              </form>
            )}
          </div>
        </section>

        <section className="min-w-0 xl:col-start-1 xl:row-start-1">
          <h2 className={heading}>Bugungi kundalik</h2>
          {admin && <Composer onAdd={(p) => setPosts([p, ...posts])} />}
          {todays.length ? <div className="grid gap-4">{todays.map(renderPost)}</div> : <p className={empty}>Bugun hali matn yo‘q</p>}
          {err && <p role="alert" className="mt-3 text-sm text-red-400">{err}</p>}
        </section>

        <section className="min-w-0 xl:col-start-3 xl:row-start-1">
          <h2 className={heading}>Oldingi kunlar</h2>
          <div className="mb-5 grid grid-cols-2 gap-3">
            <input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} aria-label="Boshlanish sanasi" className={`${field} w-full min-w-0`} />
            <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} aria-label="Tugash sanasi" className={`${field} w-full min-w-0`} />
          </div>
          {!Object.keys(groups).length && <p className={empty}>Matnlar topilmadi</p>}
          {Object.entries(groups).map(([day, list]) => (
            <div key={day} className="relative mb-6 border-l border-white/15 pl-5">
              <span aria-hidden className="absolute -left-[6px] top-1 h-3 w-3 rounded-full bg-[#ffb38a] ring-4 ring-[#ffb38a]/20" />
              <h3 className="mb-3 text-sm font-bold text-white/70">{day}</h3>
              <div className="grid gap-4">{list.map(renderPost)}</div>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

export default Home;