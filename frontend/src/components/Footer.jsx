export default function Footer() {
  return (
    <footer className="px-4 py-12 border-t border-black/10 dark:border-white/10 text-center">
      <div className="flex items-center justify-center gap-2 font-display font-bold text-xl">
        <span className="grid place-items-center w-8 h-8 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 text-white text-sm">⚡</span>
        ClipDash
      </div>
      <p className="mt-4 text-sm text-slate-500 dark:text-white/40 max-w-md mx-auto">
        Not affiliated with YouTube, TikTok, Instagram, Facebook or X. Download only content you own or have permission to download.
      </p>
      <p className="mt-6 text-xs text-slate-400 dark:text-white/30">© {new Date().getFullYear()} ClipDash</p>
    </footer>
  );
}