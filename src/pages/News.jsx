import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ImagePlus, Search, Send, Trash2 } from "lucide-react";

const ADMIN_PIN = "2005"; // faqat tasodifiy odamlardan himoya, haqiqiy xavfsizlik emas
const TELEGRAM = "https://t.me/erkinovziyodullo";

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&family=Manrope:wght@400;600;700&display=swap');
.news{font-family:Manrope,system-ui,sans-serif;color-scheme:dark}
.display{font-family:'Bricolage Grotesque',Manrope,sans-serif}`;

const glass = "rounded-3xl border border-white/10 bg-white/[0.05] backdrop-blur-xl";
const field = "w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-2.5 text-base outline-none placeholder:text-white/35 focus:border-[#ffb38a]";
const primary = "rounded-full bg-gradient-to-r from-[#ffb38a] to-[#ff7eb6] px-5 py-2.5 text-sm font-bold text-[#1a1024] transition hover:brightness-110 disabled:opacity-40";

const clean = (s) => s.toLowerCase().replace(/[‘’ʻʼ'`]/g, "").trim();
const dateOf = (t) => new Date(t).toLocaleDateString("ru-RU");

const compress = (file, max = 1200) =>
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

function Composer({ onAdd }) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);

  const pick = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      setImage(await compress(f));
    } catch {}
  };
  const submit = () => {
    onAdd({ id: Date.now(), title: title.trim(), text: text.trim(), image });
    setTitle("");
    setText("");
    setImage(null);
  };

  return (
    <div className={`${glass} mb-8 grid gap-3 p-4`}>
      <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="Sarlavha" aria-label="Sarlavha" className={field} />
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={4} placeholder="Yangilik matni" aria-label="Yangilik matni" className={`${field} resize-y`} />
      {image && <img src={image} alt="" className="max-h-48 rounded-2xl object-cover" />}
      <div className="flex items-center justify-between">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#ffb38a]">
          <ImagePlus size={18} /> Rasm qo‘shish
          <input type="file" accept="image/*" hidden onChange={pick} />
        </label>
        <button type="button" onClick={submit} disabled={!title.trim() || !text.trim()} className={primary}>Joylash</button>
      </div>
    </div>
  );
}

export function News() {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("news-items")) ?? [];
    } catch {
      return [];
    }
  });
  const [err, setErr] = useState("");
  const [query, setQuery] = useState("");
  const [admin, setAdmin] = useState(false);
  const [pin, setPin] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem("news-items", JSON.stringify(items));
      setErr("");
    } catch {
      setErr("Joy yetmadi: eski yangiliklarni o‘chiring.");
    }
  }, [items]);

  const found = items.filter((n) => clean(`${n.title} ${n.text}`).includes(clean(query)));

  return (
    <div className="news relative isolate min-h-screen bg-[#100b1d] text-[#f6f1ff]">
      <style>{FONTS}</style>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(60rem_40rem_at_50%_-10%,rgba(131,58,180,.45),transparent),radial-gradient(40rem_30rem_at_100%_100%,rgba(225,48,108,.2),transparent)]" />

      <main className="mx-auto max-w-5xl px-4 py-6 md:px-6 md:py-10">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 py-2 text-sm font-bold text-white/70 hover:text-white">
            <ArrowLeft size={18} /> Bosh sahifa
          </Link>
          <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" className={`${primary} flex items-center gap-2`}>
            <Send size={16} /> Telegram
          </a>
        </div>

        <h1 className="display mt-10 text-5xl font-extrabold tracking-tight md:text-7xl">Yangiliklar</h1>

        <label className={`${glass} mb-8 mt-6 flex items-center gap-3 !rounded-full px-5 py-3 focus-within:border-[#ffb38a] md:max-w-md`}>
          <Search size={18} className="shrink-0 text-white/45" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Yangilik qidirish" aria-label="Qidirish" className="w-full min-w-0 bg-transparent text-base outline-none" />
        </label>

        {admin && <Composer onAdd={(n) => setItems([n, ...items])} />}
        {err && <p role="alert" className="mb-4 text-sm text-red-400">{err}</p>}

        {!found.length && (
          <p className="rounded-3xl border border-dashed border-white/15 px-5 py-16 text-center text-white/45">
            {query ? "Hech narsa topilmadi" : "Hozircha yangilik yo‘q"}
          </p>
        )}

        {/* eng yangisi katta, qolganlari ikki ustunda */}
        <div className="grid items-start gap-5 md:grid-cols-2">
          {found.map((n, i) => (
            <article key={n.id} className={`${glass} min-w-0 overflow-hidden ${i === 0 ? "md:col-span-2" : ""}`}>
              {n.image && <img src={n.image} alt="" className={`w-full object-cover ${i === 0 ? "max-h-[26rem]" : "aspect-video"}`} />}
              <div className="p-5 md:p-6">
                <div className="flex items-center justify-between text-sm text-white/45">
                  <time>{dateOf(n.id)}</time>
                  {admin && (
                    <button type="button" onClick={() => setItems(items.filter((x) => x.id !== n.id))} aria-label="O‘chirish" className="p-2 hover:text-red-400">
                      <Trash2 size={17} />
                    </button>
                  )}
                </div>
                <h2 className={`display mt-1 break-words font-extrabold leading-tight ${i === 0 ? "text-3xl md:text-4xl" : "text-2xl"}`}>{n.title}</h2>
                <p className="mt-3 max-w-prose whitespace-pre-wrap break-words leading-relaxed text-white/70">{n.text}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-12 text-center">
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
              <input type="password" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="Admin PIN" aria-label="Admin PIN" className={`${field} !w-36 !rounded-full`} />
              <button className="px-3 py-2 text-sm text-white/55">Kirish</button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}

export default News;
