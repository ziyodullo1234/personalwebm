import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { Moon, Search, Sun } from "lucide-react";

const PROJECTS = [
  { title: "Shaxsiy portfolio", host: "erkinov-ziyodullo.uz" },
  { title: "O‘quv markazi CRM tizimi", host: "o-quv-markazi-crm-tizimi.onrender.com" },
];

const THEMES = {
  dark: { "--bg": "#0d1424", "--card": "#162038", "--text": "#eef2ff", "--muted": "#96a5c8", "--line": "#2a3859", "--accent": "#ffc861" },
  light: { "--bg": "#f4f6fc", "--card": "#ffffff", "--text": "#121a30", "--muted": "#566284", "--line": "#d9dfee", "--accent": "#2f55d4" },
};

// Apostroflarning turli ko‘rinishi qidiruvga xalaqit bermasin
const match = (text, query) => {
  const clean = (s) => s.toLowerCase().replace(/[‘’ʻʼ'`]/g, "").trim();
  return clean(text).includes(clean(query));
};

function Projects({ query }) {
  const found = PROJECTS.filter((p) => match(`${p.title} ${p.host}`, query));

  return (
    <section className="mt-14">
      <h2 className="mb-4 text-xl font-semibold">Loyihalarim</h2>
      {found.length === 0 && (
        <p className="text-[var(--muted)]">“{query}” bo‘yicha loyiha topilmadi.</p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {found.map((p) => (
          <a
            key={p.host}
            href={`https://${p.host}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-40 flex-col justify-between gap-6 rounded-3xl border border-[var(--line)] bg-[var(--card)] p-6 transition hover:-translate-y-1 hover:border-[var(--accent)]"
          >
            <span className="text-2xl font-bold leading-tight">{p.title}</span>
            <span className="break-all font-mono text-sm text-[var(--muted)]">{p.host} ↗</span>
          </a>
        ))}
      </div>
    </section>
  );
}

function Shell({ children }) {
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("theme") === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("theme", theme);
    } catch {}
  }, [theme]);

  const link = ({ isActive }) =>
    `rounded-full px-4 py-2 text-sm font-semibold ${isActive ? "bg-[var(--accent)] text-[var(--bg)]" : "text-[var(--muted)]"}`;

  return (
    <div style={THEMES[theme]} className="min-h-screen bg-[var(--bg)] text-[var(--text)] transition-colors">
      <header className="sticky top-0 z-10 border-b border-[var(--line)] bg-[var(--bg)]">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-3 px-5 py-3">
          <nav className="flex gap-1">
            <NavLink to="/" end className={link}>Bosh sahifa</NavLink>
            <NavLink to="/news" className={link}>Yangiliklar</NavLink>
          </nav>
          <button
            type="button"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={theme === "dark" ? "Yorug‘ rejim" : "Tungi rejim"}
            className="ml-auto rounded-full border border-[var(--line)] p-2.5 sm:order-last sm:ml-0"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <label className="flex w-full items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--card)] px-4 py-2 focus-within:border-[var(--accent)] sm:ml-auto sm:w-60">
            <Search size={16} className="text-[var(--muted)]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Qidirish..."
              aria-label="Qidirish"
              className="w-full min-w-0 bg-transparent text-base outline-none"
            />
          </label>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-14">{children(query)}</main>
    </div>
  );
}

const SKILLS = ["React", "Django", "HTML", "Flutter"];

function Comments() {
  const [list, setList] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("comments"));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem("comments", JSON.stringify(list));
    } catch {}
  }, [list]);

  const send = () => {
    if (!name.trim() || !text.trim()) return setError("Ism va fikrni yozing.");
    setList((old) => [{ id: Date.now(), name: name.trim(), text: text.trim() }, ...old]);
    setText("");
    setError("");
  };

  const field = "w-full rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-3 outline-none focus:border-[var(--accent)]";

  return (
    <section className="mt-14">
      <h2 className="mb-4 text-xl font-semibold">Fikrlar</h2>
      <div className="grid gap-3">
        <input className={field} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="Ismingiz" aria-label="Ismingiz" />
        <textarea className={field} value={text} maxLength={500} rows={3} onChange={(e) => setText(e.target.value)} placeholder="Fikringizni yozing" aria-label="Fikringiz" />
        <button type="button" onClick={send} className="justify-self-start rounded-full bg-[var(--accent)] px-6 py-3 font-bold text-[var(--bg)]">
          Fikr qoldirish
        </button>
        {error && <p role="alert" className="text-[var(--muted)]">{error}</p>}
      </div>
      <ul className="mt-6 grid gap-3">
        {list.map((c) => (
          <li key={c.id} className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4">
            <strong>{c.name}</strong>
            <p className="mt-1 whitespace-pre-wrap break-words text-[var(--muted)]">{c.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Home() {
  return (
    <Shell>
      {(query) => {
        const skills = SKILLS.filter((s) => match(s, query));

        return (
          <>
            <h1 className="text-5xl font-extrabold leading-none tracking-tighter sm:text-7xl">
              Erkinov<br />Ziyodullo
            </h1>
            <p className="mt-5 text-lg text-[var(--muted)]">
              Dasturchi: veb-saytlar va mobil ilovalar yarataman.
            </p>
            <a
              href="tel:+998950571017"
              className="mt-8 inline-block rounded-full bg-[var(--accent)] px-6 py-3 font-bold text-[var(--bg)]"
            >
              +998 95 057 10 17
            </a>

            <section className="mt-14">
              <h2 className="mb-4 text-xl font-semibold">Ko‘nikmalar</h2>
              <div className="flex flex-wrap gap-3">
                {skills.map((s) => (
                  <span key={s} className="rounded-2xl border border-[var(--line)] bg-[var(--card)] px-5 py-3 font-mono font-bold">
                    {`<${s} />`}
                  </span>
                ))}
                {skills.length === 0 && (
                  <p className="text-[var(--muted)]">“{query}” bo‘yicha ko‘nikma topilmadi.</p>
                )}
              </div>
            </section>

            <Projects query={query} />
            <Comments />
          </>
        );
      }}
    </Shell>
  );
}

export default Home;
