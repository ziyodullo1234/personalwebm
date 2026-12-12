import { Link } from "react-router-dom";

const PHONE = "+998950571017";
const PHONE_VIEW = "+998 95 057 10 17";
const SKILLS = ["React", "Django", "HTML", "Flutter"];

const CSS = `
@import url("https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Space+Grotesk:wght@500;700&display=swap");

.dev {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 32px 18px;
  background: #101a30;
  color: #e8eefc;
  font-family: "Space Grotesk", system-ui, sans-serif;
}
.dev * { box-sizing: border-box; margin: 0; }
.dev-main { width: 100%; max-width: 620px; }
.dev h1 {
  font-size: clamp(2.6rem, 11vw, 4.8rem);
  line-height: 1.02;
  letter-spacing: -0.045em;
}
.dev-role { margin-top: 12px; color: #93a4c9; font-size: 1.15rem; }

.dev-window {
  margin: 30px 0;
  background: #0a1122;
  border: 1px solid #26365c;
  border-radius: 14px;
  overflow: hidden;
  font-family: "JetBrains Mono", monospace;
}
.dev-tab {
  padding: 10px 16px;
  border-bottom: 1px solid #26365c;
  color: #93a4c9;
  font-size: .8rem;
}
.dev pre {
  padding: 20px 16px;
  overflow-x: auto;
  font: inherit;
  font-size: clamp(.76rem, 3.2vw, .95rem);
  line-height: 1.9;
}
.dev .k { color: #c792ea; }
.dev .s { color: #7ee0a5; }
.dev .p { color: #6cb6ff; }
.dev-cursor {
  display: inline-block;
  width: 8px;
  height: 1em;
  margin-left: 4px;
  vertical-align: text-bottom;
  background: #ffcb6b;
  animation: blink 1s steps(1) infinite;
}
@keyframes blink { 50% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .dev-cursor { animation: none; } }

.dev-actions { display: flex; flex-wrap: wrap; gap: 12px; }
.dev-btn {
  flex: 1 1 200px;
  padding: 15px 20px;
  text-align: center;
  text-decoration: none;
  font-weight: 700;
  border-radius: 10px;
  border: 1px solid #26365c;
  color: #e8eefc;
}
.dev-btn.main { background: #ffcb6b; border-color: #ffcb6b; color: #101a30; }
.dev-btn:hover { border-color: #ffcb6b; }
.dev-btn:focus-visible { outline: 2px solid #6cb6ff; outline-offset: 3px; }
`;

export function Home() {
  return (
    <div className="dev">
      <style>{CSS}</style>

      <main className="dev-main">
        <h1>
          Erkinov
          <br />
          Ziyodullo
        </h1>
        <p className="dev-role">Dasturchi: veb-saytlar va mobil ilovalar</p>

        <div className="dev-window">
          <div className="dev-tab">developer.js</div>
          <pre>
            <span className="k">const</span> developer = {"{"}
            {"\n  "}<span className="p">ism</span>: <span className="s">"Ziyodullo"</span>,
            {"\n  "}<span className="p">familiya</span>: <span className="s">"Erkinov"</span>,
            {"\n  "}<span className="p">biladi</span>: [
            {SKILLS.map((skill) => (
              <span key={skill}>
                {"\n    "}<span className="s">"{skill}"</span>,
              </span>
            ))}
            {"\n  "}],
            {"\n"}{"}"};<span className="dev-cursor" aria-hidden="true" />
          </pre>
        </div>

        <div className="dev-actions">
          <a className="dev-btn main" href={`tel:${PHONE}`}>
            {PHONE_VIEW}
          </a>
          <Link className="dev-btn" to="/news">
            Yangiliklar
          </Link>
        </div>
      </main>
    </div>
  );
}

export default Home;
