import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { BadgeCheck, Code2, Github, Globe, Heart, Instagram, Pause, Phone, Play, Send, Trash2 } from "lucide-react";

/* ====== SHU YERNI O‘ZINGIZGA MOSLANG ====== */
const ADMIN_PIN = "2005"; // faqat tasodifiy odamlardan himoya, haqiqiy xavfsizlik emas
const NAME = "Erkinov Ziyodullo";
const STATUS = "ps: veb va mobil ilovalar yarataman";
const BIRTH = new Date("2005-06-29T00:00:00");
const MUSIC = { title: "BTS - Swim", src: "" }; // src ga mp3 yo‘lini yozsangiz play tugmasi ishlaydi

const LINK_PAGES = [
  [
    { name: "Telegram", url: "https://t.me/USERNAME", icon: Send, color: "#229ed9" },
    { name: "Instagram", url: "https://instagram.com/USERNAME", icon: Instagram, color: "#d6249f" },
    { name: "GitHub", url: "https://github.com/USERNAME", icon: Github, color: "#24292f" },
    { name: "Telefon", url: "tel:+998950571017", icon: Phone, color: "#22a559" },
  ],
  [
    { name: "Portfolio", url: "https://erkinov-ziyodullo.uz/", icon: Globe, color: "#2f55d4" },
    { name: "O‘quv markazi CRM", url: "https://o-quv-markazi-crm-tizimi.onrender.com/", icon: Code2, color: "#7c3aed" },
  ],
];
/* ========================================= */

const card = "rounded-3xl bg-white shadow-[0_8px_24px_rgba(20,30,60,.08)]";
const dayKey = (t) => new Date(t).toLocaleDateString("ru-RU"); // 17.12.2026
const timeOf = (t) => new Date(t).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });

function useStored(key, init) {
  const [v, setV] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem(key));
      return s ?? init;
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
  return `${y}y ${m}o ${d}k ${h}s ${mi}d ${s}s`;
}

function AgeCounter() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return <p className="mt-2 text-sm font-bold tabular-nums text-rose-300">{since(BIRTH, now)}</p>;
}

function MusicRow() {
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (playing) a.pause();
    else a.play().catch(() => {});
    setPlaying(!playing);
  };
  return (
    <div className="mt-3 flex items-center justify-center gap-3 text-lg font-bold">
      <span aria-hidden>🎧</span>
      <span>{MUSIC.title}</span>
      {MUSIC.src && (
        <>
          <audio ref={audio} src={MUSIC.src} loop onEnded={() => setPlaying(false)} />
          <button type="button" onClick={toggle} aria-label={playing ? "To‘xtatish" : "Ijro etish"} className="text-sky-500">
            {playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
          </button>
        </>
      )}
    </div>
  );
}

function LinksPager() {
  const [page, setPage] = useState(0);
  const last = LINK_PAGES.length - 1;
  const btn = "rounded-xl bg-white px-5 py-2 text-sm font-bold shadow-[0_4px_12px_rgba(20,30,60,.1)] disabled:bg-transparent disabled:text-neutral-400 disabled:shadow-none";
  return (
    <div className="mt-8">
      <ul className="grid gap-4">
        {LINK_PAGES[page].map((l) => (
          <li key={l.name}>
            <a
              href={l.url}
              target={l.url.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-2xl bg-[#f1f3f6] p-2 shadow-[0_10px_24px_rgba(20,30,60,.12),inset_0_2px_0_#fff] transition hover:-translate-y-0.5"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl text-white" style={{ background: l.color }}>
                <l.icon size={26} />
              </span>
              <span className="flex-1 text-center text-lg font-semibold text-neutral-600">{l.name}</span>
              <span className="rounded-lg bg-white p-1" aria-hidden>
                <QRCodeSVG value={l.url} size={42} />
              </span>
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex items-center justify-between">
        <button type="button" className={btn} disabled={page === 0} onClick={() => setPage(page - 1)}>Oldingi</button>
        <div className="flex gap-2" aria-hidden>
          {LINK_PAGES.map((_, i) => (
            <span key={i} className={`h-2 rounded-full ${i === page ? "w-6 bg-neutral-700" : "w-2 bg-neutral-300"}`} />
          ))}
        </div>
        <button type="button" className={btn} disabled={page === last} onClick={() => setPage(page + 1)}>Keyingi</button>
      </div>
    </div>
  );
}

function Post({ p, admin, liked, onLike, onDelete }) {
  return (
    <article className={`${card} overflow-hidden p-2.5`}>
      {p.image && <img src={p.image} alt="" className="w-full rounded-2xl object-cover" />}
      {p.text && <p className="whitespace-pre-wrap break-words px-2 pt-2 text-base">{p.text}</p>}
      <div className="flex items-center justify-between px-2 py-2 text-sm text-neutral-400">
        <span>{timeOf(p.time)}</span>
        <div className="flex items-center gap-3">
          {admin && (
            <button type="button" onClick={onDelete} aria-label="O‘chirish" className="hover:text-red-500">
              <Trash2 size={16} />
            </button>
          )}
          <button type="button" onClick={onLike} aria-pressed={liked} className="flex items-center gap-1">
            <Heart size={17} className={liked ? "text-red-500" : ""} fill={liked ? "currentColor" : "none"} />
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
    if (!f) return;
    setBusy(true);
    try {
      setImage(await compress(f));
    } catch {}
    setBusy(false);
  };
  const submit = () => {
    if (!text.trim() && !image) return;
    onAdd({ id: Date.now(), time: Date.now(), text: text.trim(), image, likes: 0 });
    setText("");
    setImage(null);
  };
  return (
    <div className={`${card} mb-4 grid gap-2 p-3`}>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        maxLength={500}
        placeholder="Bugun nima bo‘ldi?"
        className="w-full resize-none rounded-2xl bg-[#f1f3f6] px-3 py-2 outline-none"
      />
      {image && <img src={image} alt="" className="max-h-40 rounded-xl object-cover" />}
      <div className="flex items-center justify-between">
        <label className="cursor-pointer text-sm font-semibold text-sky-600">
          {busy ? "Yuklanmoqda..." : "Rasm qo‘shish"}
          <input type="file" accept="image/*" hidden onChange={pick} />
        </label>
        <button type="button" onClick={submit} className="rounded-xl bg-neutral-800 px-5 py-2 text-sm font-bold text-white">
          Joylash
        </button>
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

  const older = sorted.filter((p) => {
    if (dayKey(p.time) === today) return false;
    const d = new Date(p.time);
    d.setHours(0, 0, 0, 0);
    if (from && d < new Date(`${from}T00:00:00`)) return false;
    if (to && d > new Date(`${to}T00:00:00`)) return false;
    return true;
  });
  const groups = older.reduce((acc, p) => {
    const k = dayKey(p.time);
    (acc[k] ||= []).push(p);
    return acc;
  }, {});

  const like = (id) => {
    const has = liked.includes(id);
    setLiked(has ? liked.filter((x) => x !== id) : [...liked, id]);
    setPosts(posts.map((p) => (p.id === id ? { ...p, likes: Math.max(0, p.likes + (has ? -1 : 1)) } : p)));
  };
  const remove = (id) => setPosts(posts.filter((p) => p.id !== id));
  const renderPost = (p) => (
    <Post key={p.id} p={p} admin={admin} liked={liked.includes(p.id)} onLike={() => like(p.id)} onDelete={() => remove(p.id)} />
  );

  const setPhoto = async (e) => {
    const f = e.target.files?.[0];
    if (f) {
      try {
        setAvatar(await compress(f, 300));
      } catch {}
    }
  };

  const heading = "mb-3 text-base font-bold";
  const dateInput = "rounded-xl bg-white px-3 py-2 text-sm shadow-[0_4px_12px_rgba(20,30,60,.08)] outline-none";

  return (
    <div className="min-h-screen bg-[#e9ebee] text-neutral-900">
      <div className="mx-auto grid max-w-[1280px] gap-8 px-4 py-8 lg:grid-cols-[1fr_440px_1fr]">
        {/* Chap: bugungi matnlar */}
        <section className="order-2 lg:order-1">
          <h2 className={heading}>Bugungi matnlar - Kundalik</h2>
          {admin && <Composer onAdd={(p) => setPosts([p, ...posts])} />}
          {todays.length === 0 ? (
            <p className="text-sm text-neutral-400">Bugun hali matn yo‘q</p>
          ) : (
            <div className="grid gap-4">{todays.map(renderPost)}</div>
          )}
          {err && <p role="alert" className="mt-3 text-sm text-red-500">{err}</p>}
        </section>

        {/* O‘rta: profil */}
        <section className="order-1 lg:order-2">
          <div className="rounded-[2.5rem] border border-[#d6d9de] bg-[#eef0f3] px-6 pb-8 pt-14">
            <div className="text-center">
              <label className={admin ? "cursor-pointer" : ""}>
                <span className="mx-auto block h-32 w-32 rounded-full bg-[conic-gradient(from_200deg,#f9a03c,#e1306c,#833ab4,#f9a03c)] p-[4px]">
                  <span className="grid h-full w-full place-items-center overflow-hidden rounded-full border-4 border-[#eef0f3] bg-white text-5xl font-extrabold">
                    {avatar ? <img src={avatar} alt={NAME} className="h-full w-full object-cover" /> : NAME[0]}
                  </span>
                </span>
                {admin && <input type="file" accept="image/*" hidden onChange={setPhoto} />}
              </label>

              <h1 className="mt-4 flex items-center justify-center gap-1.5 text-lg font-extrabold">
                {NAME}
                <BadgeCheck size={20} className="text-blue-500" aria-label="Tasdiqlangan" />
              </h1>
              <div className="mx-auto mt-1 h-0.5 w-12 rounded bg-sky-400/60" />
              <p className="mt-3 text-xl font-bold">{STATUS}</p>
              <MusicRow />
              <AgeCounter />
            </div>

            <LinksPager />
          </div>

          <div className="mt-4 text-center">
            {admin ? (
              <button type="button" onClick={() => setAdmin(false)} className="text-sm text-neutral-500 underline">Admin rejimidan chiqish</button>
            ) : (
              <form
                className="inline-flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (pin === ADMIN_PIN) setAdmin(true);
                  setPin("");
                }}
              >
                <input
                  type="password"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Admin PIN"
                  aria-label="Admin PIN"
                  className="w-28 rounded-full bg-white px-3 py-1 text-sm outline-none"
                />
                <button className="text-sm text-neutral-500">Kirish</button>
              </form>
            )}
          </div>
        </section>

        {/* O‘ng: oldingi matnlar */}
        <section className="order-3">
          <h2 className={heading}>Bugundan avvalgi matnlar - Kundalik</h2>
          <div className="mb-4 flex items-center gap-3">
            <input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} aria-label="Boshlanish sanasi" className={dateInput} />
            <span className="text-neutral-400">—</span>
            <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} aria-label="Tugash sanasi" className={dateInput} />
          </div>

          {Object.keys(groups).length === 0 && <p className="text-sm text-neutral-400">Matnlar topilmadi</p>}

          {Object.entries(groups).map(([day, list]) => (
            <div key={day} className="mb-6">
              <p className="mb-2 text-sm font-bold text-neutral-600">{day}</p>
              <div className="grid gap-4">
                {list.map((p) => (
                  <div key={p.id} className="relative pl-7">
                    <span className="absolute left-0 top-8 h-3 w-3 rounded-full border-2 border-white bg-green-500 shadow" />
                    <span className="absolute -bottom-4 left-[5px] top-10 w-px bg-neutral-400/70" aria-hidden />
                    {renderPost(p)}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

export default Home;
