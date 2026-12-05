import { motion, AnimatePresence } from "framer-motion";

const links = [
  ["Features", "#features"],
  ["How it works", "#how"],
  ["FAQ", "#faq"],
];

export default function Navbar({ theme, toggle }) {
  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-4 inset-x-0 z-50 px-4"
    >
      <div className="max-w-5xl mx-auto flex items-center justify-between rounded-full border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.06] backdrop-blur-xl px-4 py-2.5 shadow-lg shadow-black/5">
        <a href="#top" className="flex items-center gap-2 font-display font-bold text-lg">
          <span className="grid place-items-center w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 text-white text-sm">⚡</span>
          ClipDash
        </a>

        <nav className="hidden md:flex gap-7 text-sm text-slate-600 dark:text-white/60">
          {links.map(([n, h]) => (
            <a key={h} href={h} className="hover:text-slate-900 dark:hover:text-white transition">{n}</a>
          ))}
        </nav>

        <button
          onClick={toggle}
          aria-label="Toggle theme"
          className="grid place-items-center w-10 h-10 rounded-full border border-black/10 dark:border-white/15 bg-white/60 dark:bg-white/10 overflow-hidden hover:scale-110 active:scale-95 transition"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={theme}
              initial={{ y: -22, opacity: 0, rotate: -90 }}
              animate={{ y: 0, opacity: 1, rotate: 0 }}
              exit={{ y: 22, opacity: 0, rotate: 90 }}
              transition={{ duration: 0.25 }}
              className="text-lg"
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    </motion.header>
  );
}