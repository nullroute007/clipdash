import express from "express";
import cors from "cors";
import { spawn } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";

const app = express();

const origins = process.env.ALLOWED_ORIGIN ? process.env.ALLOWED_ORIGIN.split(",") : true;
app.use(cors({ origin: origins, exposedHeaders: ["Content-Length"] }));
app.use(express.json());
app.get("/", (req, res) => res.send("ClipDash server OK"));

// ---------- Sirf in sites ki ijazat ----------
const HOSTS = ["youtube.com", "youtu.be", "tiktok.com", "instagram.com", "facebook.com", "fb.watch", "x.com", "twitter.com"];
function allowed(u) {
  try {
    const h = new URL(u).hostname.replace(/^www\./, "");
    return HOSTS.some((x) => h === x || h.endsWith("." + x));
  } catch {
    return false;
  }
}
const isYouTube = (u) => /youtube\.com|youtu\.be/i.test(u);

// ---------- Error ko friendly code mein badlo ----------
function classify(msg = "") {
  if (/ENOENT|not recognized/i.test(msg)) return "SERVER_SETUP";
  if (/confirm you.?re not a bot|Sign in to confirm/i.test(msg)) return "BOT_CHECK";
  if (/private video|login required|log in/i.test(msg)) return "PRIVATE";
  if (/confirm your age|age.?restrict/i.test(msg)) return "AGE_RESTRICT";
  if (/not available in your country|geo/i.test(msg)) return "GEO";
  if (/unavailable|removed|deleted|not exist/i.test(msg)) return "UNAVAILABLE";
  return "UNKNOWN";
}

// ---------- yt-dlp ki settings ----------
// Optional proxy: environment variable YTDLP_PROXY (jaise http://user:pass@host:port)
const PROXY = process.env.YTDLP_PROXY || "";
// YouTube ke liye ye "clients" ek ek karke try honge (pehla = yt-dlp ka default)
const CLIENTS = [null, "mweb", "web_safari", "tv"];
const attemptsFor = (u) => (isYouTube(u) ? CLIENTS : [null]);

function baseArgs(client, url) {
  const a = ["--no-playlist", "--no-warnings", "--js-runtimes", "node"];
  if (PROXY) a.push("--proxy", PROXY);
  if (client && isYouTube(url)) a.push("--extractor-args", `youtube:player_client=${client}`);
  return a;
}

function run(args) {
  return new Promise((resolve, reject) => {
    const p = spawn("yt-dlp", args);
    let out = "", err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("error", (e) => reject(new Error(String(e.code || e.message))));
    p.on("close", (code) => (code === 0 ? resolve(out) : reject(new Error(err))));
  });
}

// ---------- Info (30 minute cache) ----------
const cache = new Map();
const TTL = 30 * 60 * 1000;
const sz = (f) => f?.filesize || f?.filesize_approx || 0;
const MB = (b) => +(b / 1048576).toFixed(1);

app.post("/api/info", async (req, res) => {
  const { url } = req.body || {};
  if (!allowed(url)) return res.status(400).json({ code: "UNKNOWN" });

  const hit = cache.get(url);
  if (hit && hit.exp > Date.now()) return res.json(hit.data);

  let lastErr = "";
  for (const client of attemptsFor(url)) {
    try {
      const json = JSON.parse(await run(["-J", ...baseArgs(client, url), url]));
      const all = json.formats || [];
      const vids = all.filter((f) => f.vcodec && f.vcodec !== "none" && f.height);
      const auds = all.filter((f) => f.acodec && f.acodec !== "none" && (!f.vcodec || f.vcodec === "none"));
      const bestAud = auds.sort((a, b) => (b.abr || 0) - (a.abr || 0))[0];

      const heights = [...new Set(vids.map((f) => f.height))].filter((h) => h >= 360).sort((a, b) => b - a).slice(0, 5);
      let formats = heights.map((h) => {
        const best = vids.filter((f) => f.height === h).sort((a, b) => sz(b) - sz(a))[0];
        let bytes = sz(best);
        if (best.acodec === "none") bytes += sz(bestAud);
        return { height: h, label: h >= 2160 ? "4K" : h >= 1440 ? "2K" : `${h}p`, sizeMB: bytes ? MB(bytes) : null };
      });
      if (!formats.length) formats = [{ height: 720, label: "Best", sizeMB: null }];

      const dur = json.duration || 0;
      const data = {
        title: json.title || "Video",
        channel: json.uploader || json.channel || "",
        duration: dur,
        thumb: json.thumbnail || "",
        formats,
        audio: { sizeMB: MB((dur * 320000) / 8) },
      };
      cache.set(url, { data, exp: Date.now() + TTL });
      return res.json(data);
    } catch (e) {
      lastErr = e.message;
      const code = classify(lastErr);
      console.error(`[info:${client || "default"}]`, code, lastErr.slice(0, 200));
      // Ye errors doosre client se theek nahi honge, foran ruk jao
      if (!["BOT_CHECK", "UNKNOWN"].includes(code)) break;
    }
  }
  res.status(502).json({ code: classify(lastErr) });
});

// ---------- Download (temp file -> bhejo -> delete) ----------
app.get("/api/download", async (req, res) => {
  const { url, type = "video" } = req.query;
  const q = parseInt(req.query.q, 10) || 1080;
  if (!allowed(url)) return res.status(400).json({ code: "UNKNOWN" });

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "clipdash-"));
  let child = null;
  let closed = false;
  res.on("close", () => {
    closed = true;
    child?.kill("SIGKILL");
    fs.rmSync(dir, { recursive: true, force: true });
  });

  const formatArgs =
    type === "audio"
      ? ["-x", "--audio-format", "mp3", "--postprocessor-args", "ffmpeg:-b:a 320k"]
      : ["-f", `bv*[height<=${q}]+ba/b[height<=${q}]/b`, "-S", "vcodec:h264,acodec:m4a", "--merge-output-format", "mp4"];

  let lastErr = "";
  for (const client of attemptsFor(url)) {
    if (closed) return;
    const out = path.join(dir, "file.%(ext)s");
    const args = [...baseArgs(client, url), ...formatArgs, "-o", out, url];

    const result = await new Promise((resolve) => {
      child = spawn("yt-dlp", args);
      let err = "";
      child.stderr.on("data", (d) => (err += d));
      child.on("error", (e) => resolve({ ok: false, err: String(e.code || e.message) }));
      child.on("close", (code) => resolve({ ok: code === 0, err }));
    });
    if (closed) return;

    const file = fs.existsSync(dir) ? fs.readdirSync(dir).find((f) => f.startsWith("file.")) : null;
    if (result.ok && file) {
      const full = path.join(dir, file);
      res.setHeader("Content-Length", fs.statSync(full).size);
      res.setHeader("Content-Type", type === "audio" ? "audio/mpeg" : "video/mp4");
      fs.createReadStream(full).pipe(res);
      return;
    }

    lastErr = result.err;
    const code = classify(lastErr);
    console.error(`[download:${client || "default"}]`, code, lastErr.slice(0, 200));
    if (!["BOT_CHECK", "UNKNOWN"].includes(code)) break;
    // adhoori files saaf karo, phir agla client
    for (const f of fs.readdirSync(dir)) fs.rmSync(path.join(dir, f), { recursive: true, force: true });
  }

  if (!res.headersSent && !closed) res.status(502).json({ code: classify(lastErr) });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`✅ Server chal raha hai: http://localhost:${PORT}`));