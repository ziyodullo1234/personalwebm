import { useEffect, useState } from "react";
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

export default function Motivation() {
  const [idx, setIdx] = useState(0);
  const [fade, setFade] = useState(false);

  useEffect(() => {
    const id = setInterval(() => {
      setFade(true);
      setTimeout(() => {
        setIdx((i) => (i + 1) % QUOTES.length);
        setFade(false);
      }, 400);
    }, 4500);
    return () => clearInterval(id);
  }, []);

  const q = QUOTES[idx];

  return (
    <div className="relative isolate min-h-[100dvh] overflow-hidden bg-[#05030f] text-white">
      {/* Aurora */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -left-40 top-[-15%] h-[28rem] w-[28rem] rounded-full bg-indigo-600/30 blur-[100px]" />
        <div className="absolute -right-40 top-[30%] h-[28rem] w-[28rem] rounded-full bg-fuchsia-600/25 blur-[100px]" />
        <div className="absolute bottom-[-20%] left-1/3 h-[26rem] w-[26rem] rounded-full bg-emerald-600/20 blur-[100px]" />
      </div>

      {/* Yulduzlar (statik, yengil) */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 opacity-60"
        style={{
          backgroundImage:
            "radial-gradient(1px 1px at 20% 30%, white 50%, transparent 50%), radial-gradient(1px 1px at 70% 60%, white 50%, transparent 50%), radial-gradient(1px 1px at 40% 80%, white 50%, transparent 50%), radial-gradient(1px 1px at 85% 20%, white 50%, transparent 50%), radial-gradient(1px 1px at 10% 70%, white 50%, transparent 50%)",
          backgroundSize: "200px 200px, 300px 300px, 250px 250px, 350px 350px, 280px 280px",
        }}
      />

      <main className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-5xl flex-col items-center justify-center px-4 py-10">
        <Link
          to="/"
          className="absolute left-4 top-5 flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-bold text-white/70 backdrop-blur-xl transition hover:border-white/25 hover:text-white sm:left-6 sm:top-6"
        >
          <ArrowLeft size={18} /> Bosh sahifa
        </Link>

        <div className="text-center">
          <p className="mx-auto inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-1.5 text-xs font-semibold text-white/60 backdrop-blur-xl">
            <Sparkles size={14} className="text-amber-300" /> Kunlik ilhom
          </p>

          {/* KATTA ANIMATSIYALI YOZUV */}
          <div
            key={idx}
            className={`mt-8 transition-all duration-500 ${
              fade ? "translate-y-2 opacity-0" : "translate-y-0 opacity-100"
            }`}
          >
            <span className="block text-6xl leading-none sm:text-8xl">{q.emoji}</span>

            <h1 className="display mt-6 bg-gradient-to-r from-white via-[#ffd7c2] to-[#ff7eb6] bg-clip-text text-4xl font-extrabold leading-tight tracking-tight text-transparent sm:text-6xl md:text-7xl">
              {q.text}
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/60 sm:text-lg">
              {q.sub}
            </p>
          </div>

          {/* Progress nuqtalar */}
          <div className="mt-10 flex items-center justify-center gap-2">
            {QUOTES.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setFade(true);
                  setTimeout(() => {
                    setIdx(i);
                    setFade(false);
                  }, 200);
                }}
                aria-label={`Motivatsiya ${i + 1}`}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === idx ? "w-8 bg-gradient-to-r from-indigo-400 to-emerald-400" : "w-2 bg-white/20 hover:bg-white/40"
                }`}
              />
            ))}
          </div>
        </div>
      </main>

      {/* Font uchun inline style */}
      <style>{`
        .display { font-family: 'Bricolage Grotesque', system-ui, sans-serif; }
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;800&display=swap');
      `}</style>
    </div>
  );
}