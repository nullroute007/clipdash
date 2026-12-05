import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import useDownloader from "../hooks/useDownloader";

const glass =
  "rounded-3xl border border-black/10 dark:border-white/10 bg-white/75 dark:bg-white/[0.05] backdrop-blur-2xl shadow-2xl shadow-violet-500/10";

function fmtDur(s) {
  if (!s) return "";
  const m = Math.floor(s / 60), sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
}

export default function Downloader() {
  const d = useDownloader();
  const busy = ["preparing", "downloading"].includes(d.phase);

  useEffect(() => {
    if (d.phase === "done") {
      confetti({ particleCount: 150, spread: 85, origin: { y: 0.65 }, colors: ["#8B5CF6", "#22D3EE", "#E879F9", "#34D399"] });
    }
  }, [d.phase]);

  const pasteFromClipboard = async () => {
    try {
      d.setInput(await navigator.clipboard.readText());
    } catch {
      alert("Browser blocked clipboard. Press Ctrl+V inside the box instead.");
    }
  };

  return (
    <div className="mt-10">
      {/* PASTE BOX */}
      <motion.div
        animate={d.invalid ? { x: [-9, 9, -6, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.4 }}
        whileHover={{ scale: 1.01 }}
        className="relative rounded-2xl p-[2px] overflow-hidden shadow-xl shadow-violet-500/20"
      >
        <motion.div
          className="absolute inset-[-100%]"
          style={{ background: "conic-gradient(from 0deg, #8B5CF6, #22D3EE, #E879F9, #8B5CF6)" }}
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        />
        <div className="relative flex items-center gap-3 rounded-[14px] bg-white dark:bg-[#0B0D1A] px-4 py-3 overflow-hidden">
          <AnimatePresence mode="wait">
            {d.parsed.status === "valid" && (
              <motion.span
                key={d.parsed.platform.id}
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0 }}
                transition={{ type: "spring", stiffness: 300, damping: 15 }}
                className="text-2xl"
              >
                {d.parsed.platform.emoji}
              </motion.span>
            )}
          </AnimatePresence>

          <input
            value={d.input}
            onChange={(e) => d.setInput(e.target.value)}
            disabled={busy}
            placeholder="Paste a video link here…"
            className="flex-1 min-w-0 bg-transparent outline-none text-base sm:text-lg placeholder:text-slate-400 dark:placeholder:text-white/30"
          />

          {d.input ? (
            <button onClick={d.reset} className="text-slate-400 hover:text-slate-900 dark:hover:text-white text-lg">✕</button>
          ) : (
            <motion.button
              whileTap={{ scale: 0.93 }}
              onClick={pasteFromClipboard}
              className="rounded-xl bg-gradient-to-r from-violet-500 to-cyan-400 text-white text-sm font-semibold px-4 py-2"
            >
              📋 Paste
            </motion.button>
          )}

          {d.phase === "fetching" && (
            <motion.div
              className="absolute top-0 bottom-0 w-[3px] bg-cyan-400 shadow-[0_0_20px_6px_rgba(34,211,238,0.7)]"
              initial={{ left: "0%" }}
              animate={{ left: "100%" }}
              transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
            />
          )}
        </div>
      </motion.div>

      <div className="h-6 mt-2 text-sm">
        {d.invalid && <p className="text-rose-500">{d.parsed.reason}</p>}
        {d.parsed.status === "valid" && d.parsed.wasCleaned && (
          <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="text-emerald-600 dark:text-emerald-300">
            ✨ Link cleaned automatically
          </motion.p>
        )}
      </div>

      {/* SKELETON */}
      <AnimatePresence>
        {d.phase === "fetching" && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={`${glass} mt-4 p-5 flex gap-4`}>
            <motion.div className="w-40 h-24 rounded-xl bg-black/10 dark:bg-white/10" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.2, repeat: Infinity }} />
            <div className="flex-1 space-y-3 pt-2">
              {[100, 60, 35].map((w) => (
                <motion.div key={w} style={{ width: `${w}%` }} className="h-4 rounded bg-black/10 dark:bg-white/10" animate={{ opacity: [0.4, 1, 0.4] }} transition={{ duration: 1.2, repeat: Infinity }} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ERROR */}
      <AnimatePresence>
        {d.phase === "error" && d.error && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 16 }}
            className={`${glass} mt-4 p-6 text-center`}
          >
            <div className="text-4xl">{d.error.icon}</div>
            <h3 className="mt-2 font-display text-xl font-bold">{d.error.title}</h3>
            <p className="mt-1 text-slate-600 dark:text-white/60">{d.error.body}</p>
            <button onClick={d.retry} className="mt-4 rounded-xl bg-gradient-to-r from-violet-500 to-cyan-400 text-white font-semibold px-6 py-2.5">
              Retry
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RESULT CARD */}
      <AnimatePresence>
        {d.info && ["ready", "preparing", "downloading", "done"].includes(d.phase) && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ type: "spring", stiffness: 120, damping: 16 }}
            className={`${glass} mt-4 p-5 text-left`}
          >
            <div className="flex gap-4">
              {d.info.thumb && (
                <motion.img
                  src={d.info.thumb}
                  alt=""
                  referrerPolicy="no-referrer"
                  initial={{ filter: "blur(14px)", scale: 1.15 }}
                  animate={{ filter: "blur(0px)", scale: 1 }}
                  transition={{ duration: 0.7 }}
                  className="w-32 sm:w-44 h-24 sm:h-28 object-cover rounded-xl"
                />
              )}
              <div className="min-w-0">
                <h3 className="font-display font-bold text-lg leading-snug line-clamp-2">
                  {d.info.title.split(" ").map((w, i) => (
                    <motion.span key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                      {w}{" "}
                    </motion.span>
                  ))}
                </h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-white/50 truncate">
                  {d.info.channel} {d.info.duration ? `• ${fmtDur(d.info.duration)}` : ""}
                </p>
              </div>
            </div>

            {/* Video / Audio toggle */}
            <div className="mt-5 flex gap-1 p-1 rounded-xl bg-black/5 dark:bg-black/30 w-fit">
              {["video", "audio"].map((m) => (
                <button
                  key={m}
                  disabled={busy}
                  onClick={() => d.setMode(m)}
                  className="relative px-4 py-1.5 rounded-lg text-sm font-medium"
                >
                  {d.mode === m && (
                    <motion.span
                      layoutId="mode-pill"
                      className="absolute inset-0 rounded-lg bg-gradient-to-r from-violet-500 to-cyan-400"
                      transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                  )}
                  <span className={`relative ${d.mode === m ? "text-white" : ""}`}>
                    {m === "video" ? "🎬 Video MP4" : "🎧 Audio MP3"}
                  </span>
                </button>
              ))}
            </div>

            {/* Quality chips */}
            <div className="mt-4 flex flex-wrap gap-2">
              {d.mode === "video" ? (
                d.info.formats.map((f) => (
                  <motion.button
                    key={f.height}
                    disabled={busy}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => d.setQuality(f.height)}
                    className={`px-4 py-2 rounded-xl border text-sm font-mono ${
                      d.quality === f.height
                        ? "border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-200"
                        : "border-black/10 dark:border-white/15 bg-black/[0.03] dark:bg-white/5"
                    }`}
                  >
                    {f.label}
                    <span className="ml-2 opacity-50">{f.sizeMB ? `${f.sizeMB} MB` : "~"}</span>
                  </motion.button>
                ))
              ) : (
                <div className="px-4 py-2 rounded-xl border border-violet-500 bg-violet-500/15 text-sm font-mono">
                  MP3 320kbps <span className="ml-2 opacity-50">~{d.info.audio.sizeMB} MB</span>
                </div>
              )}
            </div>

            {/* Button / progress / done */}
            <div className="mt-6">
              {d.phase === "ready" && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={d.start}
                  className="w-full py-4 rounded-2xl font-semibold text-white text-lg bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 bg-[length:200%_200%] animate-gradient shadow-lg shadow-violet-500/30"
                >
                  ⬇ Download {d.label} {d.size ? `• ${d.size} MB` : ""}
                </motion.button>
              )}

              {d.phase === "preparing" && (
                <div>
                  <p className="text-sm text-center mb-2 text-slate-600 dark:text-white/60">
                    Server is fetching & merging your file… (big videos take a bit)
                  </p>
                  <div className="h-3 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden relative">
                    <motion.div
                      className="absolute h-full w-1/3 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                      animate={{ left: ["-33%", "100%"] }}
                      transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
                    />
                  </div>
                </div>
              )}

              {d.phase === "downloading" && (
                <div>
                  <div className="flex justify-between text-sm font-mono mb-2">
                    <span>{d.progress.toFixed(0)}%</span>
                    <span className="text-cyan-600 dark:text-cyan-300">{d.speed} MB/s</span>
                  </div>
                  <div className="h-3 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                      animate={{ width: `${d.progress}%` }}
                      transition={{ ease: "linear", duration: 0.25 }}
                      style={{ backgroundImage: "repeating-linear-gradient(90deg, transparent 0 18px, rgba(0,0,0,0.18) 18px 20px)" }}
                    />
                  </div>
                </div>
              )}

              {d.phase === "done" && (
                <div>
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="flex items-center justify-center gap-3 py-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-600 dark:text-emerald-300 font-semibold"
                  >
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <motion.circle cx="12" cy="12" r="10" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5 }} />
                      <motion.path d="M7 12.5l3.2 3.2L17 9" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.4, duration: 0.4 }} />
                    </svg>
                    Saved! Check your Downloads folder
                  </motion.div>
                  <button onClick={d.reset} className="mt-3 w-full text-sm text-slate-500 dark:text-white/50 hover:underline">
                    Download another video
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <p className="mt-6 text-xs text-slate-500 dark:text-white/40">
        Only download content you own or have permission to download.
      </p>
    </div>
  );
}