import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AtSign, BookOpen, Cake, Camera, ChevronRight, Code2, Github, Globe, Heart, ImagePlus, Instagram, Music, Newspaper, Pause, Phone, Play, Send, SkipBack, SkipForward, Trash2, X, Zap } from "lucide-react";
import yorMusic from "./yor.mp3";
import prichinMusic from "./prichin.mp3";

const ADMIN_PIN = "2005"; // faqat tasodifiy odamlardan himoya, haqiqiy xavfsizlik emas
const NAME = "Erkinov Ziyodullo";
const TRACKS = [
  { title: "Yor", artist: "G‘aybulla Tursunov", src: yorMusic },
  { title: "100 причин", artist: "Xcho, Пабло, Mr Lambo", src: prichinMusic },
];
const INFO = [
  { text: "+998 95 057 10 17", label: "Telefon", icon: Phone, url: "tel:+998950571017" },
  { text: "@erkinovziyodullo", label: "Telegram", icon: AtSign, url: "https://t.me/erkinovziyodullo" },
  { text: "29-iyun, 2005", label: "Tug‘ilgan kun", icon: Cake },
];
const LINKS = [
  { text: "Instagram", label: "erkinov_ziyodulla1", icon: Instagram, url: "https://www.instagram.com/erkinov_ziyodulla1" },
  { text: "GitHub", label: "ziyodullo1234", icon: Github, url: "https://github.com/ziyodullo1234" },
  { text: "Mutolaa", label: "Kitoblar ilovasi", icon: BookOpen, url: "https://apps.apple.com/us/app/mutolaa/id6475738561" },
];
const PROJECTS = [
  { text: "Shaxsiy portfolio", label: "erkinov-ziyodullo.uz", icon: Globe, url: "https://erkinov-ziyodullo.uz/" },
  { text: "O‘quv markazi CRM", label: "o-quv-markazi-crm-tizimi.onrender.com", icon: Code2, url: "https://o-quv-markazi-crm-tizimi.onrender.com/" },
];

const card = "overflow-hidden rounded-3xl bg-white shadow-[0_12px_36px_-18px_rgba(30,40,90,.25)]";

function useStored(key, init) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? init;
    } catch {
      return init;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      alert("Joy yetmadi: eski postlarni o‘chiring.");
    }
  }, [key, value]);
  return [value, setValue];
}

const compress = (file, max) =>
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

// Musiqaga mos jonli effekt: "ring" rasm atrofida, "bars" pleyer ichida
function Visualizer({ analyser, playing, ring, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const g = canvas.getContext("2d");
    const { width: w, height: h } = canvas;
    g.clearRect(0, 0, w, h);
    if (!playing || !analyser.current) return;
    const data = new Uint8Array(analyser.current.frequencyBinCount);
    let frame;
    const draw = () => {
      analyser.current.getByteFrequencyData(data);
      g.clearRect(0, 0, w, h);
      const count = ring ? 72 : 48;
      for (let n = 0; n < count; n++) {
        const k = ring ? (n < count / 2 ? n : count - n) : n; // halqa simmetrik bo‘ladi
        const v = data[k + 2] / 255;
        g.fillStyle = `hsl(${225 + (k / count) * 150} 95% 62%)`;
        if (ring) {
          g.save();
          g.translate(w / 2, h / 2);
          g.rotate((n / count) * Math.PI * 2);
          g.beginPath();
          g.roundRect(-3, -(w * 0.335) - v * w * 0.14, 6, 6 + v * w * 0.14, 3);
          g.fill();
          g.restore();
        } else {
          const bw = w / count;
          g.beginPath();
          g.roundRect(n * bw + 2, h - 4 - v * (h - 4), bw - 4, 4 + v * (h - 4), 4);
          g.fill();
        }
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [analyser, playing, ring]);
  return <canvas ref={ref} width={ring ? 480 : 640} height={ring ? 480 : 80} aria-hidden className={`pointer-events-none motion-reduce:hidden ${className}`} />;
}

// Ro‘yxat qatorlari
function Rows({ items }) {
  return (
    <ul className={`${card} divide-y divide-neutral-100`}>
      {items.map(({ text, label, url, icon: Icon }) => {
        const Tag = url ? "a" : "div";
        return (
          <li key={text}>
            <Tag {...(url && { href: url, target: url.startsWith("http") ? "_blank" : undefined, rel: "noopener noreferrer" })} className="flex items-center gap-4 px-4 py-3 active:bg-neutral-100">
              <Icon size={22} className="shrink-0 text-[#2f4bff]" />
              <span className="min-w-0 flex-1">
                <span className="block break-words">{text}</span>
                <span className="block truncate text-sm text-neutral-400">{label}</span>
              </span>
              {url && <ChevronRight size={18} className="shrink-0 text-neutral-300" />}
            </Tag>
          </li>
        );
      })}
    </ul>
  );
}

export function Home() {
  const [posts, setPosts] = useStored("diary-posts", []);
  const [liked, setLiked] = useStored("diary-liked", []);
  const [avatar, setAvatar] = useStored("diary-avatar", "");
  const [admin, setAdmin] = useState(false);
  const [pin, setPin] = useState("");
  const [tab, setTab] = useState("Postlar");
  const [text, setText] = useState("");
  const [image, setImage] = useState("");

  const audio = useRef(null);
  const analyser = useRef(null);
  const context = useRef(null);
  // AudioContext faqat bosishdan keyin yaratiladi (brauzer talabi)
  const connect = () => {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!context.current && Ctx) {
      context.current = new Ctx();
      const node = context.current.createAnalyser();
      node.fftSize = 256;
      context.current.createMediaElementSource(audio.current).connect(node);
      node.connect(context.current.destination);
      analyser.current = node;
    }
    context.current?.resume();
  };
  const [current, setCurrent] = useState(null); // null bo‘lsa pastki pleyer yashirin
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  const play = (n) => {
    const i = (n + TRACKS.length) % TRACKS.length;
    const a = audio.current;
    if (i !== current) {
      a.src = TRACKS[i].src;
      setCurrent(i);
      setProgress(0);
    }
    connect();
    a.play().catch(() => {});
  };
  const toggle = (i) => (i === current && playing ? audio.current.pause() : play(i));
  const close = () => {
    audio.current.pause();
    audio.current.removeAttribute("src");
    setCurrent(null);
  };

  const pick = async (e, max, set) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      set(await compress(f, max));
    } catch {}
  };
  const publish = () => {
    setPosts([{ id: Date.now(), time: Date.now(), text: text.trim(), image, likes: 0 }, ...posts]);
    setText("");
    setImage("");
  };
  const like = (id) => {
    const has = liked.includes(id);
    setLiked(has ? liked.filter((x) => x !== id) : [...liked, id]);
    setPosts(posts.map((p) => (p.id === id ? { ...p, likes: Math.max(0, p.likes + (has ? -1 : 1)) } : p)));
  };

  return (
    <div className={`min-h-screen w-full bg-[#f4f4f7] text-neutral-900 ${current === null ? "pb-6" : "pb-44"}`}>
      <audio
        ref={audio}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => play(current + 1)}
        onTimeUpdate={(e) => setProgress(e.currentTarget.currentTime / e.currentTarget.duration || 0)}
      />
      <main className="mx-auto grid w-full max-w-5xl grid-cols-1 items-start gap-3 sm:px-4 sm:pt-4 lg:grid-cols-[380px_minmax(0,1fr)] lg:gap-5">
        {/* Profil */}
        <aside className="grid min-w-0 gap-3 lg:sticky lg:top-4">
          <header className="relative overflow-hidden bg-white px-5 pb-6 pt-6 text-center shadow-[0_24px_60px_-20px_rgba(30,40,90,.25)] sm:rounded-[2rem]">
            <div aria-hidden className={`absolute inset-x-0 top-0 h-56 bg-[radial-gradient(60%_80%_at_20%_0%,#c7d2ff,transparent),radial-gradient(60%_80%_at_85%_10%,#ffd0dc,transparent)] ${playing ? "animate-pulse" : ""}`} />
            <div className="relative mx-auto h-60 w-60">
              <Visualizer analyser={analyser} playing={playing} ring className="absolute inset-0 h-full w-full" />
              <label className={`absolute inset-11 block ${admin ? "cursor-pointer" : ""}`}>
                <span className="grid h-full w-full place-items-center overflow-hidden rounded-full bg-gradient-to-br from-[#2f4bff] to-[#ff5c8a] text-6xl font-black text-white ring-4 ring-white">
                  {avatar ? <img src={avatar} alt={NAME} className="h-full w-full object-cover" /> : NAME[0]}
                </span>
                {admin && (
                  <>
                    <Camera size={34} className="absolute bottom-0 right-0 rounded-full bg-white p-2 shadow-lg" />
                    <input type="file" accept="image/*" hidden onChange={(e) => pick(e, 500, setAvatar)} />
                  </>
                )}
              </label>
            </div>
            <div className="relative">
              <h1 className="text-[1.75rem] font-black leading-tight tracking-tight">
                {NAME}{" "}
                <span aria-hidden className="inline-grid h-7 w-7 place-items-center rounded-full bg-neutral-900 align-middle text-[#ffd84d]">
                  <Zap size={16} fill="currentColor" />
                </span>
              </h1>
              <p className="mt-1 text-neutral-500">Veb va mobil ilovalar yarataman</p>
              <div className="mt-5 grid grid-cols-[1fr_1fr_auto] gap-2 text-sm font-bold">
                <a href="https://t.me/erkinovziyodullo" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 rounded-2xl bg-neutral-900 py-3 text-white active:scale-95">
                  <Send size={17} /> Yozish
                </a>
                <button type="button" onClick={() => toggle(current ?? 0)} className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#2f4bff] to-[#ff5c8a] py-3 text-white active:scale-95">
                  {playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />} Musiqa
                </button>
                <Link to="/news" aria-label="Yangiliklar" className="grid place-items-center rounded-2xl bg-neutral-100 px-4 active:scale-95">
                  <Newspaper size={19} />
                </Link>
              </div>
            </div>
          </header>
          <Rows items={INFO} />
          <Rows items={LINKS} />
        </aside>

        {/* Bo‘limlar */}
        <section className="grid min-w-0 content-start gap-3">
          <div role="tablist" className={`${card} grid grid-cols-3 gap-1 p-1.5`}>
            {["Postlar", "Musiqa", "Loyihalar"].map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-2xl py-3 text-sm font-bold transition ${tab === t ? "bg-neutral-900 text-white" : "text-neutral-500"}`}>
                {t}
              </button>
            ))}
          </div>

          {tab === "Loyihalar" && <Rows items={PROJECTS} />}

          {tab === "Musiqa" && (
            <ul className={`${card} divide-y divide-neutral-100`}>
              {TRACKS.map((t, i) => (
                <li key={t.title}>
                  <button type="button" onClick={() => toggle(i)} className="flex w-full items-center gap-3 px-4 py-3 text-left active:bg-neutral-100">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#2f4bff] text-white">
                      {i === current && playing ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{t.title}</span>
                      <span className="block truncate text-sm text-neutral-400">{t.artist}</span>
                    </span>
                    <Music size={18} className={i === current ? "text-[#2f4bff]" : "text-neutral-300"} />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {tab === "Postlar" && (
            <>
              {admin && (
                <div className={`${card} grid gap-2 p-3`}>
                  <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} maxLength={500} placeholder="Bugun nima bo‘ldi?" aria-label="Post matni" className="w-full resize-none rounded-xl bg-neutral-100 px-3 py-2 text-base outline-none" />
                  {image && <img src={image} alt="" className="max-h-40 rounded-xl object-cover" />}
                  <div className="flex items-center justify-between">
                    <label className="cursor-pointer p-2 text-[#2f4bff]">
                      <ImagePlus size={22} />
                      <input type="file" accept="image/*" hidden onChange={(e) => pick(e, 900, setImage)} />
                    </label>
                    <button type="button" onClick={publish} disabled={!text.trim() && !image} className="rounded-xl bg-[#2f4bff] px-5 py-2 text-sm font-bold text-white disabled:opacity-40">Joylash</button>
                  </div>
                </div>
              )}
              {!posts.length && <p className={`${card} px-4 py-10 text-center text-neutral-400`}>Hozircha post yo‘q</p>}
              {posts.map((p) => (
                <article key={p.id} className={card}>
                  {p.image && <img src={p.image} alt="" className="w-full" />}
                  {p.text && <p className="whitespace-pre-wrap break-words px-4 pt-3">{p.text}</p>}
                  <div className="flex items-center gap-2 px-3 py-2 text-sm text-neutral-400">
                    <button type="button" onClick={() => like(p.id)} aria-pressed={liked.includes(p.id)} aria-label="Yoqdi" className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 ${liked.includes(p.id) ? "bg-[#2f4bff] text-white" : "bg-[#2f4bff]/10 text-[#2f4bff]"}`}>
                      <Heart size={16} fill="currentColor" />
                      {p.likes}
                    </button>
                    <time className="ml-auto">{new Date(p.time).toLocaleString("ru-RU", { dateStyle: "short", timeStyle: "short" })}</time>
                    {admin && (
                      <button type="button" onClick={() => setPosts(posts.filter((x) => x.id !== p.id))} aria-label="O‘chirish" className="p-1.5 hover:text-red-500">
                        <Trash2 size={17} />
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </>
          )}

          <form
            className="flex justify-center gap-2 py-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (admin) return setAdmin(false);
              if (pin === ADMIN_PIN) setAdmin(true);
              setPin("");
            }}
          >
            {!admin && <input type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="Admin PIN" aria-label="Admin PIN" className="w-32 rounded-full bg-white px-4 py-2 text-base outline-none" />}
            <button className="px-2 text-sm text-neutral-500">{admin ? "Admin rejimidan chiqish" : "Kirish"}</button>
          </form>
        </section>
      </main>

      {current !== null && (
        <div className="fixed inset-x-0 bottom-0 z-20 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto max-w-2xl overflow-hidden rounded-[1.75rem] bg-neutral-950/95 px-4 pb-3 pt-2 text-white shadow-[0_-10px_50px_rgba(47,75,255,.35)] backdrop-blur-xl">
            <Visualizer analyser={analyser} playing={playing} className="h-10 w-full" />
            <input type="range" min={0} max={1} step={0.001} value={progress} onChange={(e) => { const a = audio.current; if (a.duration) a.currentTime = e.target.value * a.duration; }} aria-label="Qo‘shiq vaqti" className="block h-1 w-full accent-[#ff5c8a]" />
            <div className="mt-2 flex items-center gap-1">
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{TRACKS[current].title}</p>
                <p className="truncate text-xs text-white/50">{TRACKS[current].artist}</p>
              </div>
              <button type="button" onClick={() => play(current - 1)} aria-label="Oldingi qo‘shiq" className="p-2 text-white/70 active:scale-90">
                <SkipBack size={20} fill="currentColor" />
              </button>
              <button type="button" onClick={() => toggle(current)} aria-label={playing ? "To‘xtatish" : "Ijro etish"} className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white text-neutral-950 active:scale-90">
                {playing ? <Pause size={22} fill="currentColor" /> : <Play size={22} fill="currentColor" />}
              </button>
              <button type="button" onClick={() => play(current + 1)} aria-label="Keyingi qo‘shiq" className="p-2 text-white/70 active:scale-90">
                <SkipForward size={20} fill="currentColor" />
              </button>
              <button type="button" onClick={close} aria-label="Pleyerni yopish" className="p-2 text-white/40">
                <X size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;