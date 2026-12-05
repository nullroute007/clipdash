import { motion } from "framer-motion";
import Downloader from "./Downloader";

const floaters = [
  { e: "▶️", c: "left-[5%] top-[30%]", d: "0s" },
  { e: "🎵", c: "right-[6%] top-[26%]", d: "-2s" },
  { e: "📸", c: "left-[9%] top-[62%]", d: "-4s" },
  { e: "👍", c: "right-[10%] top-[58%]", d: "-1s" },
  { e: "✖️", c: "left-[22%] top-[14%]", d: "-3s" },
];

export default function Hero() {
  const words = ["Download", "any", "video"];

  return (
    <section id="top" className="relative pt-36 pb-24 px-4 text-center">
      {floaters.map((f) => (
        <div
          key={f.e}
          style={{ animationDelay: f.d }}
          className={`hidden lg:grid absolute ${f.c} place-items-center w-16 h-16 rounded-2xl text-3xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.06] backdrop-blur-xl shadow-xl animate-float`}
        >
          {f.e}
        </div>
      ))}

      <div className="relative max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
          className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-700 dark:text-violet-300"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Free • No signup • 5 platforms
        </motion.div>

        <h1 className="mt-6 font-display font-bold text-5xl sm:text-6xl md:text-7xl leading-[1.05] tracking-tight">
          {words.map((w, i) => (
            <motion.span
              key={w}
              className="inline-block mr-3"
              initial={{ opacity: 0, y: 40, filter: "blur(12px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ delay: 0.15 + i * 0.12, duration: 0.7 }}
            >
              {w}
            </motion.span>
          ))}
          <br />
          <motion.span
            initial={{ opacity: 0, y: 40, filter: "blur(12px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="inline-block bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 bg-[length:200%_200%] animate-gradient bg-clip-text text-transparent"
          >
            in seconds.
          </motion.span>
        </h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="mt-5 text-lg text-slate-600 dark:text-white/60"
        >
          YouTube, TikTok, Instagram, Facebook and X. Paste a link, pick the quality, done.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <Downloader />
        </motion.div>
      </div>
    </section>
  );
}