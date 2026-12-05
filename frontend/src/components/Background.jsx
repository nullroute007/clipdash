import { useEffect } from "react";
import { motion, useMotionValue, useMotionTemplate } from "framer-motion";

export default function Background() {
  const x = useMotionValue(-600);
  const y = useMotionValue(-600);

  useEffect(() => {
    const move = (e) => { x.set(e.clientX); y.set(e.clientY); };
    window.addEventListener("mousemove", move);
    return () => window.removeEventListener("mousemove", move);
  }, [x, y]);

  const spot = useMotionTemplate`radial-gradient(500px circle at ${x}px ${y}px, rgba(139,92,246,0.16), transparent 60%)`;

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
      <div className="absolute -top-40 -left-32 w-[560px] h-[560px] rounded-full bg-violet-500/25 dark:bg-violet-600/30 blur-[120px] animate-blob" />
      <div className="absolute top-1/3 -right-40 w-[520px] h-[520px] rounded-full bg-cyan-400/25 dark:bg-cyan-500/20 blur-[120px] animate-blob [animation-delay:-5s]" />
      <div className="absolute -bottom-40 left-1/3 w-[520px] h-[520px] rounded-full bg-fuchsia-400/20 dark:bg-fuchsia-600/20 blur-[120px] animate-blob [animation-delay:-9s]" />
      <div
        className="absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(128,128,128,0.10) 1px, transparent 1px), linear-gradient(to bottom, rgba(128,128,128,0.10) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse at center, black 20%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse at center, black 20%, transparent 75%)",
        }}
      />
      <motion.div className="absolute inset-0" style={{ background: spot }} />
    </div>
  );
}