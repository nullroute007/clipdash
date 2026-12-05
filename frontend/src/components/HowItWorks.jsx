import { motion } from "framer-motion";
import Reveal from "./Reveal";

const steps = [
  { n: "01", icon: "📋", title: "Paste the link", text: "Copy a video link from any supported app and paste it above." },
  { n: "02", icon: "🎚️", title: "Pick your quality", text: "Choose video resolution or MP3. You'll see the exact file size." },
  { n: "03", icon: "🚀", title: "Download", text: "Hit the button. Watch the live progress, and the file lands in your Downloads." },
];

export default function HowItWorks() {
  return (
    <section id="how" className="px-4 py-24">
      <div className="max-w-5xl mx-auto">
        <Reveal className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-cyan-500">How it works</p>
          <h2 className="mt-2 font-display font-bold text-4xl md:text-5xl">Three steps. That's it.</h2>
        </Reveal>

        <div className="relative mt-16 grid md:grid-cols-3 gap-8">
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, delay: 0.3 }}
            className="hidden md:block absolute top-10 left-[16%] right-[16%] h-[2px] origin-left bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400"
          />
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.15} className="relative text-center">
              <motion.div
                whileHover={{ scale: 1.1, rotate: 4 }}
                className="relative mx-auto grid place-items-center w-20 h-20 rounded-3xl text-4xl bg-white dark:bg-[#0B0D1A] border border-black/10 dark:border-white/15 shadow-xl shadow-violet-500/20"
              >
                {s.icon}
                <span className="absolute -top-2 -right-2 grid place-items-center w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 text-white text-xs font-bold">
                  {s.n}
                </span>
              </motion.div>
              <h3 className="mt-5 font-display font-bold text-xl">{s.title}</h3>
              <p className="mt-2 text-slate-600 dark:text-white/60">{s.text}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}