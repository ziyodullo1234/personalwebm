import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Link } from "react-router-dom";
import yorMusic from "./yor.mp3";
import prichinMusic from "./prichin.mp3";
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

const FONTS = `.diary{font-family:-apple-system,BlinkMacSystemFont,'SF Pro Display',Inter,'Segoe UI',system-ui,sans-serif;color-scheme:dark;-webkit-font-smoothing:antialiased}
.display{letter-spacing:-.035em}
.silver{background:linear-gradient(180deg,#fff 35%,#86868b);-webkit-background-clip:text;background-clip:text;color:transparent}
@keyframes eq{from{transform:scaleY(.2)}to{transform:scaleY(1)}}
@keyframes slide{from{opacity:0;transform:translateY(10px)}}`;

const glass = "rounded-[1.75rem] bg-[#111113]";
const field = "rounded-2xl bg-[#1c1c1e] px-4 py-2.5 text-base text-white outline-none placeholder:text-white/35 focus:ring-2 focus:ring-white/40";
const primary = "rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-white/85 disabled:opacity-30";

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
    <dl className="mt-6 grid grid-cols-6 divide-x divide-white/10 rounded-2xl border border-white/10 bg-white py-3">
      {since(BIRTH, now).map(([n, label]) => (
        <div key={label} className="flex flex-col-reverse">
          <dt className="text-[11px] text-white/45">{label}</dt>
          <dd className="display text-xl font-extrabold tabular-nums text-[#f5f5f7]">{n}</dd>
        </div>
      ))}
    </dl>
  );
}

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
  const skip = "rounded-full p-3 text-white/70 transition hover:bg-white/10 active:scale-90";

  return (
    <div className="flex h-full flex-col rounded-[1.75rem] bg-[#111113] p-6">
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
      <div aria-hidden className={`mx-auto grid aspect-square w-full max-w-[280px] place-items-center rounded-3xl bg-[linear-gradient(145deg,#3a3a3c,#0b0b0c_60%,#2c2c2e)] shadow-[0_30px_60px_rgba(0,0,0,.8)] transition-transform duration-700 ${playing ? "scale-100" : "scale-[.86]"}`}>
        <div className="flex h-24 items-end gap-1.5">
          {[0.5, 0.8, 1, 0.65, 0.9, 0.55, 0.75].map((h, n) => (
            <span key={n} className="w-2 origin-bottom rounded-full bg-white/85" style={{ height: `${h * 100}%`, animation: playing ? `eq ${0.5 + (n % 3) * 0.15}s ${n * 0.08}s ease-in-out infinite alternate` : "none" }} />
          ))}
        </div>
      </div>
      <div key={track.title} aria-live="polite" className="mt-6 motion-safe:animate-[slide_.4s_ease-out]">
        <p className="display truncate text-2xl font-bold">{track.title}</p>
        <p className="truncate text-white/50">{track.artist}</p>
      </div>
      <input type="range" min={0} max={dur || 0} step="any" value={time} onChange={(e) => (audio.current.currentTime = Number(e.target.value))} aria-label="Qo‘shiq vaqti" className="mt-4 h-1 w-full accent-white" />
      <div className="mt-1 flex justify-between text-xs tabular-nums text-white/40">
        <span>{mmss(time)}</span>
        <span>{mmss(dur)}</span>
      </div>
      <div className="mt-2 flex items-center justify-center gap-8">
        <button type="button" onClick={() => go(i - 1)} aria-label="Oldingi qo‘shiq" className={skip}>
          <SkipBack size={28} fill="currentColor" />
        </button>
        <button type="button" onClick={() => (playing ? audio.current.pause() : play())} aria-label={playing ? "To‘xtatish" : "Ijro etish"} className="grid h-16 w-16 place-items-center rounded-full bg-white text-black transition active:scale-90">
          {playing ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" />}
        </button>
        <button type="button" onClick={() => go(i + 1)} aria-label="Keyingi qo‘shiq" className={skip}>
          <SkipForward size={28} fill="currentColor" />
        </button>
      </div>
      <ul className="mt-5 grid gap-1">
        {TRACKS.map((t, n) => (
          <li key={t.title}>
            <button type="button" onClick={() => (n === i ? play() : go(n, true))} aria-current={n === i} className={`w-full rounded-xl px-3 py-2.5 text-left text-sm ${n === i ? "bg-white/10 text-white" : "text-white/45 hover:bg-white/5"}`}>
              <span className="block truncate font-semibold">{t.title}</span>
              <span className="block truncate text-xs opacity-60">{t.artist}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Countdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, Math.floor((new Date(2027, 0, 1).getTime() - now) / 1000));
  const parts = [[Math.floor(left / 86400), "kun"], [Math.floor(left / 3600) % 24, "soat"], [Math.floor(left / 60) % 60, "daqiqa"], [left % 60, "soniya"]];
  return (
    <div className="rounded-[1.75rem] bg-[#111113] p-6 text-center">
      <p className="text-lg font-semibold text-[#e8d3a2]">{left ? "2027-yilgacha qoldi" : "Yangi yilingiz muborak!"}</p>
      {left > 0 && (
        <div className="mt-3 grid grid-cols-4 gap-2">
          {parts.map(([n, label]) => (
            <div key={label} className="py-2">
              <p className="display silver text-5xl font-bold tabular-nums sm:text-6xl">{String(n).padStart(2, "0")}</p>
              <p className="text-[11px] opacity-70">{label}</p>
            </div>
          ))}
        </div>
      )}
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
          <button type="button" onClick={onLike} aria-pressed={liked} aria-label="Yoqdi" className={`flex items-center gap-1.5 p-2 transition active:scale-125 ${liked ? "text-[#f5f5f7]" : ""}`}>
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
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#f5f5f7]">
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

  const heading = "display mb-4 border-b border-white/15 pb-3 text-2xl font-bold";
  const empty = "rounded-3xl border border-dashed border-white/15 px-5 py-10 text-center text-sm text-white/45";

  return (
    <div className="diary min-h-screen bg-black text-[#f5f5f7]">
      <style>{FONTS}</style>

      <nav className="sticky top-0 z-10 border-b border-white/10 bg-black/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <span className="truncate font-semibold">{NAME}</span>
          <Link to="/news" className={primary}>Yangiliklar</Link>
        </div>
      </nav>

      <header className="px-5 py-20 text-center md:py-28">
        <label className={`mx-auto block h-32 w-32 overflow-hidden rounded-full bg-[#1c1c1e] ring-1 ring-white/20 ${admin ? "cursor-pointer" : ""}`}>
          {avatar ? <img src={avatar} alt={NAME} className="h-full w-full object-cover" /> : <span className="grid h-full place-items-center text-5xl font-semibold">{NAME[0]}</span>}
          {admin && <input type="file" accept="image/*" hidden onChange={setPhoto} />}
        </label>
        <h1 className="display silver mt-8 text-[clamp(3rem,12vw,8.5rem)] font-bold leading-[1]">
          Erkinov<br />Ziyodullo
        </h1>
        <p className="mt-6 text-lg text-white/55 md:text-2xl">Veb va mobil ilovalar yarataman.</p>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-20">
        <div className="grid gap-4 lg:grid-cols-[400px_1fr]">
          <Player />
          <div className="flex min-w-0 flex-col gap-4">
            <Countdown />
            <div className="rounded-[1.75rem] bg-[#111113] p-6 text-center">
              <p className="text-white/55">2005-yil 29-iyunda tug‘ilgan</p>
              <AgeCounter />
            </div>
            <div className="grid flex-1 gap-4 sm:grid-cols-2">
              {PROJECTS.map((p) => (
                <a key={p.url} href={p.url} target="_blank" rel="noopener noreferrer" className="flex min-h-52 flex-col justify-between rounded-[1.75rem] bg-[#111113] p-7 transition hover:bg-[#1c1c1e]">
                  <p.icon size={32} />
                  <span>
                    <span className="display block text-3xl font-bold leading-tight">{p.name}</span>
                    <span className="mt-2 block text-sm text-[#2997ff]">Saytni ochish</span>
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

        <h2 className="display mb-6 mt-24 text-center text-4xl font-bold md:text-5xl">Bog‘lanish</h2>
        <div className="mx-auto max-w-xl">
          <LinkList items={LINKS} />
        </div>

        <div className="mt-24 grid items-start gap-10 md:grid-cols-2">
          <section className="min-w-0">
          <h2 className={heading}>Bugungi kundalik</h2>
          {admin && <Composer onAdd={(p) => setPosts([p, ...posts])} />}
          {todays.length ? <div className="grid gap-4">{todays.map(renderPost)}</div> : <p className={empty}>Bugun hali matn yo‘q</p>}
          {err && <p role="alert" className="mt-3 text-sm text-red-400">{err}</p>}
        </section>

        <section className="min-w-0">
          <h2 className={heading}>Oldingi kunlar</h2>
          <div className="mb-5 grid grid-cols-2 gap-3">
            <input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} aria-label="Boshlanish sanasi" className={`${field} w-full min-w-0`} />
            <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} aria-label="Tugash sanasi" className={`${field} w-full min-w-0`} />
          </div>
          {!Object.keys(groups).length && <p className={empty}>Matnlar topilmadi</p>}
          {Object.entries(groups).map(([day, list]) => (
            <div key={day} className="relative mb-6 border-l border-white/15 pl-5">
              <span aria-hidden className="absolute -left-[6px] top-1 h-3 w-3 rounded-full bg-[#f5f5f7] ring-4 ring-[#f5f5f7]/20" />
              <h3 className="mb-3 text-sm font-bold text-white/70">{day}</h3>
              <div className="grid gap-4">{list.map(renderPost)}</div>
            </div>
          ))}
        </section>
        </div>
      </main>

      <footer className="px-4 pb-8">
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
      </footer>
    </div>
  );
}

export default Home;