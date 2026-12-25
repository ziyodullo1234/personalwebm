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

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Manrope:wght@400;600;700&display=swap');
.diary{font-family:Manrope,system-ui,sans-serif;color-scheme:light}
.display{font-family:'Playfair Display',Manrope,sans-serif}
@keyframes eq{from{transform:scaleY(.2)}to{transform:scaleY(1)}}
@keyframes snow{to{transform:translate(var(--drift),105vh)}}
@keyframes blink{50%{opacity:.3}}
@keyframes slide{from{opacity:0;transform:translateY(8px)}}`;

const glass = "rounded-2xl border border-[#10291f]/10 bg-[#fffdf8]";
const field = "rounded-2xl border border-[#10291f]/10 bg-white px-4 py-2.5 text-base outline-none placeholder:text-[#10291f]/35 focus:border-[#8a6a1f]";
const primary = "rounded-full bg-[#10291f] px-5 py-2.5 text-sm font-bold text-[#f1d9a0] transition hover:bg-[#1c4232] disabled:opacity-40";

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
    <dl className="mt-6 grid grid-cols-6 divide-x divide-white/10 rounded-2xl border border-[#10291f]/10 bg-white py-3">
      {since(BIRTH, now).map(([n, label]) => (
        <div key={label} className="flex flex-col-reverse">
          <dt className="text-[11px] text-[#10291f]/45">{label}</dt>
          <dd className="display text-xl font-extrabold tabular-nums text-[#8a6a1f]">{n}</dd>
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
  const skip = "rounded-full p-3 text-[#f8f1df]/70 transition hover:bg-white/10 active:scale-90";

  return (
    <div className="overflow-hidden rounded-[2rem] bg-[#10291f] p-5 text-[#f8f1df] shadow-2xl shadow-[#10291f]/30">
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
      {/* ravoqli muqova: ijro paytida halqalar tarqaladi */}
      <div aria-hidden className="relative grid h-56 place-items-center overflow-hidden rounded-t-full rounded-b-2xl border border-[#f1d9a0]/30 bg-[radial-gradient(circle_at_50%_40%,#2b5b45,#0b1f17_70%)]">
        {[0, 1, 2].map((n) => (
          <span key={n} className="absolute h-28 w-28 rounded-full border border-[#f1d9a0]/50 opacity-0" style={playing ? { animation: `ring 3s ${n}s ease-out infinite` } : undefined} />
        ))}
        <span key={i} className="display grid h-28 w-28 place-items-center rounded-full bg-gradient-to-br from-[#fbeec4] via-[#d9b660] to-[#8a6a1f] text-5xl font-bold text-[#10291f] motion-safe:animate-[slide_.5s_ease-out]">
          {track.title[0]}
        </span>
      </div>
      <div key={track.title} aria-live="polite" className="mt-4 text-center motion-safe:animate-[slide_.4s_ease-out]">
        <p className="display truncate text-2xl font-bold">{track.title}</p>
        <p className="truncate text-sm text-[#f8f1df]/60">{track.artist}</p>
      </div>
      <input type="range" min={0} max={dur || 0} step="any" value={time} onChange={(e) => (audio.current.currentTime = Number(e.target.value))} aria-label="Qo‘shiq vaqti" className="mt-4 w-full accent-[#d9b660]" />
      <div className="flex justify-between text-xs tabular-nums text-[#f8f1df]/50">
        <span>{mmss(time)}</span>
        <span>{mmss(dur)}</span>
      </div>
      <div className="flex items-center justify-center gap-6">
        <button type="button" onClick={() => go(i - 1)} aria-label="Oldingi qo‘shiq" className={skip}>
          <SkipBack size={22} fill="currentColor" />
        </button>
        <button type="button" onClick={() => (playing ? audio.current.pause() : play())} aria-label={playing ? "To‘xtatish" : "Ijro etish"} className="grid h-16 w-16 place-items-center rounded-full bg-[#f1d9a0] text-[#10291f] transition active:scale-90">
          {playing ? <Pause size={26} fill="currentColor" /> : <Play size={26} fill="currentColor" />}
        </button>
        <button type="button" onClick={() => go(i + 1)} aria-label="Keyingi qo‘shiq" className={skip}>
          <SkipForward size={22} fill="currentColor" />
        </button>
      </div>
      <ol className="mt-4 divide-y divide-[#f8f1df]/10 border-t border-[#f8f1df]/10 text-sm">
        {TRACKS.map((t, n) => (
          <li key={t.title}>
            <button type="button" onClick={() => (n === i ? play() : go(n, true))} aria-current={n === i} className={`flex w-full items-center gap-3 py-3 text-left ${n === i ? "text-[#f1d9a0]" : "text-[#f8f1df]/60"}`}>
              <span className="w-4 tabular-nums">{n + 1}</span>
              <span className="min-w-0 flex-1 truncate font-bold">{t.title}</span>
              <span className="max-w-[45%] truncate text-xs opacity-70">{t.artist}</span>
            </button>
          </li>
        ))}
      </ol>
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
    <div className="rounded-3xl bg-[#8e2633] p-5 text-center text-[#fdf3dc]">
      <p className="display text-xl font-bold">{left ? "2027-yilgacha qoldi" : "Yangi yilingiz muborak!"}</p>
      {left > 0 && (
        <div className="mt-3 grid grid-cols-4 gap-2">
          {parts.map(([n, label]) => (
            <div key={label} className="rounded-xl border border-[#f1d9a0]/30 py-2">
              <p className="display text-3xl font-bold tabular-nums">{String(n).padStart(2, "0")}</p>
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
            className="flex items-center gap-3 rounded-2xl border border-[#10291f]/10 bg-[#10291f]/5 p-2.5 text-left transition hover:border-[#10291f]/30 hover:bg-[#10291f]/10"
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
      {p.text && <p className="whitespace-pre-wrap break-words px-3 pt-3 leading-relaxed text-[#10291f]/90">{p.text}</p>}
      <div className="flex items-center justify-between px-3 pt-2 text-sm text-[#10291f]/40">
        <time>{timeOf(p.time)}</time>
        <div className="flex">
          {admin && (
            <button type="button" onClick={onDelete} aria-label="O‘chirish" className="p-2 hover:text-red-400">
              <Trash2 size={17} />
            </button>
          )}
          <button type="button" onClick={onLike} aria-pressed={liked} aria-label="Yoqdi" className={`flex items-center gap-1.5 p-2 transition active:scale-125 ${liked ? "text-[#a8323e]" : ""}`}>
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
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#8a6a1f]">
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

  const heading = "display mb-4 border-b border-[#10291f]/15 pb-3 text-2xl font-bold";
  const empty = "rounded-3xl border border-dashed border-[#10291f]/15 px-5 py-10 text-center text-sm text-[#10291f]/45";

  return (
    <div className="diary min-h-screen bg-[#f3eee2] text-[#10291f]">
      <style>{FONTS + "@keyframes ring{0%{transform:scale(1);opacity:.8}100%{transform:scale(2.4);opacity:0}}"}</style>

      <header className="bg-[#10291f] px-4 py-10 text-[#f8f1df] md:py-14">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 text-center md:flex-row md:text-left">
          <label className={`block h-36 w-28 shrink-0 rounded-t-full rounded-b-2xl border border-[#f1d9a0] p-1.5 ${admin ? "cursor-pointer" : ""}`}>
            <span className="display grid h-full w-full place-items-center overflow-hidden rounded-t-full rounded-b-xl bg-[#1c4232] text-5xl font-bold text-[#f1d9a0]">
              {avatar ? <img src={avatar} alt={NAME} className="h-full w-full object-cover" /> : NAME[0]}
            </span>
            {admin && <input type="file" accept="image/*" hidden onChange={setPhoto} />}
          </label>
          <div className="min-w-0 flex-1">
            <h1 className="display text-4xl font-bold leading-tight md:text-6xl">
              {NAME} <BadgeCheck size={26} className="inline text-[#f1d9a0]" aria-label="Tasdiqlangan" />
            </h1>
            <p className="mt-2 text-[#f8f1df]/70">{STATUS}</p>
          </div>
          <Link to="/news" className="rounded-full border border-[#f1d9a0]/60 px-6 py-3 text-sm font-bold text-[#f1d9a0] hover:bg-[#f1d9a0]/10">Yangiliklar</Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl items-start gap-8 px-4 py-8 lg:grid-cols-[380px_1fr]">
        <div className="mx-auto grid w-full min-w-0 max-w-md gap-5">
          <Countdown />
          <Player />
        </div>

        <div className="grid min-w-0 gap-10">
          <div className="grid items-start gap-6 md:grid-cols-2 lg:grid-cols-1">
            <LinkList items={LINKS} />
            <div>
              <h2 className={heading}>Loyihalarim</h2>
              <LinkList items={PROJECTS} />
              <AgeCounter />
              <p className="mt-2 text-center text-sm text-[#10291f]/60">2005-yil 29-iyunda tug‘ilgan</p>
            </div>
          </div>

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
            <div key={day} className="relative mb-6 border-l border-[#10291f]/15 pl-5">
              <span aria-hidden className="absolute -left-[6px] top-1 h-3 w-3 rounded-full bg-[#8a6a1f] ring-4 ring-[#8a6a1f]/20" />
              <h3 className="mb-3 text-sm font-bold text-[#10291f]/70">{day}</h3>
              <div className="grid gap-4">{list.map(renderPost)}</div>
            </div>
          ))}
        </section>
        </div>
      </main>

      <footer className="px-4 pb-8">
          <div className="mt-4 text-center">
            {admin ? (
              <button type="button" onClick={() => setAdmin(false)} className="text-sm text-[#10291f]/55 underline">Admin rejimidan chiqish</button>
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
                <button className="px-3 py-2 text-sm text-[#10291f]/55">Kirish</button>
              </form>
            )}
          </div>
      </footer>
    </div>
  );
}

export default Home;