import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AtSign, BadgeCheck, BookOpen, Cake, Camera, ChevronRight, Code2, Github, Globe, Heart, ImagePlus, Instagram, Music, Newspaper, Pause, Phone, Play, Send, SkipBack, SkipForward, Trash2, X } from "lucide-react";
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

const card = "overflow-hidden rounded-2xl bg-white";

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

// Telegram profilidagi qatorlar
function Rows({ items }) {
  return (
    <ul className={`${card} divide-y divide-neutral-100`}>
      {items.map(({ text, label, url, icon: Icon }) => {
        const Tag = url ? "a" : "div";
        return (
          <li key={text}>
            <Tag {...(url && { href: url, target: url.startsWith("http") ? "_blank" : undefined, rel: "noopener noreferrer" })} className="flex items-center gap-4 px-4 py-3 active:bg-neutral-100">
              <Icon size={22} className="shrink-0 text-[#3390ec]" />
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
    <div className={`min-h-screen w-full bg-[#f0f2f5] text-neutral-900 ${current === null ? "pb-6" : "pb-28"}`}>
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
          <header className="bg-gradient-to-b from-[#5aa7f0] to-[#3390ec] px-4 pb-5 pt-8 text-center text-white sm:rounded-2xl">
            <label className={`relative mx-auto block h-28 w-28 ${admin ? "cursor-pointer" : ""}`}>
              <span className="grid h-full w-full place-items-center overflow-hidden rounded-full bg-white/20 text-5xl font-bold">
                {avatar ? <img src={avatar} alt={NAME} className="h-full w-full object-cover" /> : NAME[0]}
              </span>
              {admin && (
                <>
                  <Camera size={30} className="absolute bottom-0 right-0 rounded-full bg-white p-1.5 text-[#3390ec]" />
                  <input type="file" accept="image/*" hidden onChange={(e) => pick(e, 300, setAvatar)} />
                </>
              )}
            </label>
            <h1 className="mt-3 flex items-center justify-center gap-1.5 text-2xl font-bold">
              {NAME}
              <BadgeCheck size={24} className="shrink-0 fill-white text-[#3390ec]" aria-label="Tasdiqlangan" />
            </h1>
            <p className="text-sm text-white/80">veb va mobil ilovalar yarataman</p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
              {[
                ["Xabar", Send, { href: "https://t.me/erkinovziyodullo", target: "_blank", rel: "noopener noreferrer" }],
                ["Qo‘ng‘iroq", Phone, { href: "tel:+998950571017" }],
              ].map(([name, Icon, props]) => (
                <a key={name} {...props} className="grid justify-items-center gap-1 rounded-xl bg-white/15 py-2.5 active:bg-white/30">
                  <Icon size={20} />
                  {name}
                </a>
              ))}
              <Link to="/news" className="grid justify-items-center gap-1 rounded-xl bg-white/15 py-2.5 active:bg-white/30">
                <Newspaper size={20} />
                Yangiliklar
              </Link>
            </div>
          </header>
          <Rows items={INFO} />
          <Rows items={LINKS} />
        </aside>

        {/* Bo‘limlar */}
        <section className="grid min-w-0 content-start gap-3">
          <div role="tablist" className={`${card} grid grid-cols-3`}>
            {["Postlar", "Musiqa", "Loyihalar"].map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`border-b-[3px] py-3 text-sm font-semibold ${tab === t ? "border-[#3390ec] text-[#3390ec]" : "border-transparent text-neutral-500"}`}>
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
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#3390ec] text-white">
                      {i === current && playing ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{t.title}</span>
                      <span className="block truncate text-sm text-neutral-400">{t.artist}</span>
                    </span>
                    <Music size={18} className={i === current ? "text-[#3390ec]" : "text-neutral-300"} />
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
                    <label className="cursor-pointer p-2 text-[#3390ec]">
                      <ImagePlus size={22} />
                      <input type="file" accept="image/*" hidden onChange={(e) => pick(e, 900, setImage)} />
                    </label>
                    <button type="button" onClick={publish} disabled={!text.trim() && !image} className="rounded-xl bg-[#3390ec] px-5 py-2 text-sm font-bold text-white disabled:opacity-40">Joylash</button>
                  </div>
                </div>
              )}
              {!posts.length && <p className={`${card} px-4 py-10 text-center text-neutral-400`}>Hozircha post yo‘q</p>}
              {posts.map((p) => (
                <article key={p.id} className={card}>
                  {p.image && <img src={p.image} alt="" className="w-full" />}
                  {p.text && <p className="whitespace-pre-wrap break-words px-4 pt-3">{p.text}</p>}
                  <div className="flex items-center gap-2 px-3 py-2 text-sm text-neutral-400">
                    <button type="button" onClick={() => like(p.id)} aria-pressed={liked.includes(p.id)} aria-label="Yoqdi" className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 ${liked.includes(p.id) ? "bg-[#3390ec] text-white" : "bg-[#3390ec]/10 text-[#3390ec]"}`}>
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
          <div className="mx-auto max-w-2xl overflow-hidden rounded-2xl bg-white shadow-[0_-4px_30px_rgba(0,0,0,.15)]">
            <div className="h-1 bg-neutral-100">
              <div className="h-full bg-[#3390ec]" style={{ width: `${progress * 100}%` }} />
            </div>
            <div className="flex items-center gap-1 px-2 py-2">
              <button type="button" onClick={() => play(current - 1)} aria-label="Oldingi qo‘shiq" className="p-2 text-neutral-500">
                <SkipBack size={20} fill="currentColor" />
              </button>
              <button type="button" onClick={() => toggle(current)} aria-label={playing ? "To‘xtatish" : "Ijro etish"} className="p-2 text-[#3390ec]">
                {playing ? <Pause size={26} fill="currentColor" /> : <Play size={26} fill="currentColor" />}
              </button>
              <button type="button" onClick={() => play(current + 1)} aria-label="Keyingi qo‘shiq" className="p-2 text-neutral-500">
                <SkipForward size={20} fill="currentColor" />
              </button>
              <div className="min-w-0 flex-1 px-1">
                <p className="truncate text-sm font-semibold">{TRACKS[current].title}</p>
                <p className="truncate text-xs text-neutral-400">{TRACKS[current].artist}</p>
              </div>
              <button type="button" onClick={close} aria-label="Pleyerni yopish" className="p-2 text-neutral-400">
                <X size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Home;