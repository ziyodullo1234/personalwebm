import { motion, MotionConfig } from "framer-motion";

const PROJECTS = [
  {
    title: "Shaxsiy portfolio",
    host: "erkinov-ziyodullo.uz",
    url: "https://erkinov-ziyodullo.uz/",
  },
  {
    title: "O‘quv markazi CRM tizimi",
    host: "o-quv-markazi-crm-tizimi.onrender.com",
    url: "https://o-quv-markazi-crm-tizimi.onrender.com/",
  },
];

export default function News() {
  return (
    <MotionConfig reducedMotion="user">
      <main className="flex min-h-screen items-center justify-center bg-[#101a30] px-5 py-12 text-[#e8eefc]">
        <motion.div
          className="w-full max-w-2xl"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
            Erkinov Ziyodullo web saytiga xush kelibsiz
          </h1>

          <h2 className="mt-12 mb-4 text-xl font-semibold text-[#93a4c9]">
            Loyihalarim
          </h2>

          <div className="grid gap-4">
            {PROJECTS.map((project) => (
              <a
                key={project.url}
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-2xl border border-[#26365c] bg-[#17233f] p-6 transition hover:-translate-y-1 hover:border-[#ffcb6b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#6cb6ff]"
              >
                <span className="block text-2xl font-bold">{project.title}</span>
                <span className="mt-2 block break-all font-mono text-sm text-[#6cb6ff]">
                  {project.host}
                </span>
              </a>
            ))}
          </div>
        </motion.div>
      </main>
    </MotionConfig>
  );
}
