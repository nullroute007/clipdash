const items = [
  ["▶️", "YouTube"], ["🎵", "TikTok"], ["📸", "Instagram"], ["👍", "Facebook"], ["✖️", "X (Twitter)"],
];

export default function Marquee() {
  const row = [...items, ...items, ...items, ...items];
  return (
    <section className="py-8 border-y border-black/10 dark:border-white/10 bg-white/40 dark:bg-white/[0.02] overflow-hidden">
      <div className="flex w-max animate-marquee gap-12 whitespace-nowrap">
        {[...row, ...row].map(([e, n], i) => (
          <span key={i} className="flex items-center gap-3 text-2xl font-display font-bold text-slate-400 dark:text-white/30">
            <span>{e}</span>{n}
          </span>
        ))}
      </div>
    </section>
  );
}