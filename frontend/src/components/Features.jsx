import { motion } from "framer-motion";
import Reveal from "./Reveal";

const features = [
  { icon: "🎬", title: "Up to 4K video", text: "Pick 4K, 1080p, 720p and more. Audio is merged automatically into one MP4.", span: "md:col-span-2" },
  { icon: "🎧", title: "MP3 320kbps", text: "Just want the music? Switch to audio-only in one tap." },
  { icon: "✨", title: "Smart link cleaner", text: "Paste messy share text. We find the link and strip tracking junk automatically." },
  { icon: "📏", title: "Size before you download", text: "See the file size of every quality first. No surprises." },
  { icon: "🌗", title: "Light & night mode", text: "Easy on your eyes, any time of day.", span: "md:col-span-2" },
  { icon: "🔒", title: "No signup, no clutter", text: "Paste, pick, download. We delete temporary files right after sending." },
];

export default function Features() {
  return (
    <section id="features" className="px-4 py-24">
      <div className="max-w-5xl mx-auto">
        <Reveal className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-violet-500">Features</p>
          <h2 className="mt-2 font-display font-bold text-4xl md:text-5xl">Built to be stupidly simple</h2>
        </Reveal>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.07} className={f.span || ""}>
              <motion.div
                whileHover={{ y: -6 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="group relative h-full rounded-3xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] backdrop-blur-xl p-6 overflow-hidden"
              >
                <div className="absolute -inset-px rounded-3xl opacity-0 group-hover:opacity-100 transition duration-500 bg-gradient-to-br from-violet-500/20 via-transparent to-cyan-400/20" />
                <div className="relative">
                  <motion.div whileHover={{ rotate: [0, -12, 12, 0], scale: 1.15 }} className="inline-grid place-items-center w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-400/20 text-2xl">
                    {f.icon}
                  </motion.div>
                  <h3 className="mt-4 font-display font-bold text-xl">{f.title}</h3>
                  <p className="mt-2 text-slate-600 dark:text-white/60">{f.text}</p>
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}