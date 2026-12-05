import { useState, useEffect, useRef } from "react";
import { cleanAndDetect } from "../utils/cleanUrl";
import { API } from "../config";

export const ERRORS = {
  BOT_CHECK: { icon: "🔄", title: "The platform is being picky", body: "Please try again in a moment, or try a different link." },
  PRIVATE: { icon: "🔒", title: "This video is private", body: "Only the owner can download it." },
  AGE_RESTRICT: { icon: "🚫", title: "Age-restricted video", body: "We can't fetch this one." },
  GEO: { icon: "🌍", title: "Not available in our region", body: "Try a different video." },
  UNAVAILABLE: { icon: "🫥", title: "Video unavailable", body: "It may have been deleted or made private." },
  SERVER_DOWN: { icon: "🔌", title: "Can't reach the server", body: "Start the backend: open the server folder and run  node server.js" },
  SERVER_SETUP: { icon: "🛠️", title: "yt-dlp / ffmpeg not found", body: "Install yt-dlp and ffmpeg, then restart the server terminal." },
  UNKNOWN: { icon: "😅", title: "Something hiccuped", body: "Tap retry — it usually works the second time." },
};

export default function useDownloader() {
  const [input, setInput] = useState("");
  const [phase, setPhase] = useState("idle"); // idle|fetching|ready|preparing|downloading|done|error
  const [info, setInfo] = useState(null);
  const [mode, setMode] = useState("video");
  const [quality, setQuality] = useState(null);
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [error, setError] = useState(null);
  const [retryKey, setRetryKey] = useState(0);
  const abortDl = useRef(null);

  const parsed = cleanAndDetect(input);

  // Link sahi ho to info lao
  useEffect(() => {
    if (parsed.status !== "valid") {
      setPhase("idle");
      setInfo(null);
      setError(null);
      return;
    }
    const ctrl = new AbortController();
    setPhase("fetching");
    setInfo(null);
    setError(null);

    (async () => {
      try {
        const res = await fetch(`${API}/api/info`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: parsed.cleaned }),
          signal: ctrl.signal,
        });
        const data = await res.json();
        if (!res.ok) throw { code: data.code || "UNKNOWN" };
        setInfo(data);
        const def = data.formats.find((f) => f.height <= 1080) || data.formats[0];
        setQuality(def.height);
        setMode("video");
        setPhase("ready");
      } catch (e) {
        if (e.name === "AbortError") return;
        setError(ERRORS[e.code] || (e instanceof TypeError ? ERRORS.SERVER_DOWN : ERRORS.UNKNOWN));
        setPhase("error");
      }
    })();

    return () => ctrl.abort();
    // eslint-disable-next-line
  }, [parsed.status, parsed.cleaned, retryKey]);

  // Asli download
  const start = async () => {
    if (!info) return;
    setPhase("preparing");
    setProgress(0);
    setSpeed(0);
    setError(null);
    const ctrl = new AbortController();
    abortDl.current = ctrl;

    const params = new URLSearchParams({
      url: parsed.cleaned,
      type: mode,
      q: String(quality || 1080),
    });

    try {
      const res = await fetch(`${API}/api/download?${params}`, { signal: ctrl.signal });
      if (!res.ok) {
        let code = "UNKNOWN";
        try { code = (await res.json()).code; } catch {}
        throw { code };
      }
      const total = Number(res.headers.get("Content-Length")) || 0;
      const reader = res.body.getReader();
      const chunks = [];
      let got = 0, lastT = performance.now(), lastGot = 0;
      setPhase("downloading");

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        got += value.length;
        const now = performance.now();
        if (now - lastT > 300) {
          setSpeed(+((got - lastGot) / 1048576 / ((now - lastT) / 1000)).toFixed(1));
          lastT = now;
          lastGot = got;
        }
        if (total) setProgress((got / total) * 100);
      }

      setProgress(100);
      const ext = mode === "audio" ? "mp3" : "mp4";
      const blob = new Blob(chunks, { type: mode === "audio" ? "audio/mpeg" : "video/mp4" });
      const safe = (info.title || "video").replace(/[^\w\- ]+/g, "").trim().slice(0, 80) || "video";
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${safe}.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 15000);
      setPhase("done");
    } catch (e) {
      if (e.name === "AbortError") return;
      setError(ERRORS[e.code] || (e instanceof TypeError ? ERRORS.SERVER_DOWN : ERRORS.UNKNOWN));
      setPhase("error");
    }
  };

  const reset = () => {
    abortDl.current?.abort();
    setInput("");
    setPhase("idle");
    setInfo(null);
    setError(null);
    setProgress(0);
  };

  const retry = () => (info ? start() : setRetryKey((k) => k + 1));

  const fmt = info?.formats.find((f) => f.height === quality);
  const size = mode === "audio" ? info?.audio?.sizeMB : fmt?.sizeMB;
  const label = mode === "audio" ? "MP3 320kbps" : fmt?.label;
  const invalid = !!input && (parsed.status === "invalid" || parsed.status === "unsupported");

  return {
    input, setInput, parsed, phase, info, mode, setMode, quality, setQuality,
    progress, speed, error, start, reset, retry, size, label, invalid,
  };
}