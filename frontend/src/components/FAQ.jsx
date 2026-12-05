import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Reveal from "./Reveal";

const faqs = [
  ["Is it free?", "Yes. No account, no payment."],
  ["Which platforms work?", "YouTube, TikTok, Instagram, Facebook and X (Twitter). Public videos only."],
  ["Why did my download fail?", "Private, deleted or age-restricted videos can't be fetched. Platforms also change their protection often, so retrying a bit later helps."],
  ["Where does the file go?", "Straight to your browser's Downloads folder. We delete the temporary file from our server right after sending it."],
  ["Is it legal?", "Only download content you own or have permission to download. You are responsible for how you use downloaded files."],
];

export default function FAQ() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" className="px-4 py-24">
      <div className="max-w-2xl mx-auto">
        <Reveal className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-fuchsia-500">FAQ</p>
          <h2 className="mt-2 font-display font-bold text-4xl md:text-5xl">Questions?</h2>
        </Reveal>

        <div className="mt-12 space-y-3">
          {faqs.map(([q, a], i) => (
            <Reveal key={q} delay={i * 0.06} y={20}>
              <div className="rounded-2xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] backdrop-blur-xl overflow-hidden">
                <button onClick={() => setOpen(open === i ? -1 : i)} className="w-full flex items-center justify-between text-left px-5 py-4 font-semibold">
                  {q}
                  <motion.span animate={{ rotate: open === i ? 45 : 0 }} className="text-2xl text-violet-500">+</motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {open === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <p className="px-5 pb-4 text-slate-600 dark:text-white/60">{a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}