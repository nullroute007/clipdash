const PLATFORMS = [
  { id: "youtube", label: "YouTube", emoji: "▶️", hosts: ["youtube.com", "youtu.be", "m.youtube.com", "music.youtube.com"] },
  { id: "tiktok", label: "TikTok", emoji: "🎵", hosts: ["tiktok.com", "vm.tiktok.com", "vt.tiktok.com"] },
  { id: "instagram", label: "Instagram", emoji: "📸", hosts: ["instagram.com"] },
  { id: "facebook", label: "Facebook", emoji: "👍", hosts: ["facebook.com", "fb.watch", "m.facebook.com"] },
  { id: "x", label: "X", emoji: "✖️", hosts: ["x.com", "twitter.com", "mobile.twitter.com"] },
];

const TRACKING = [
  "si", "feature", "pp", "utm_source", "utm_medium", "utm_campaign",
  "utm_term", "utm_content", "igshid", "igsh", "fbclid", "s", "t",
  "ref", "is_from_webapp", "sender_device",
];

const KEEP = {
  "youtube.com": ["v", "list"],
  "m.youtube.com": ["v", "list"],
};

export function cleanAndDetect(raw) {
  if (!raw) return { status: "empty" };

  const match =
    raw.match(/https?:\/\/[^\s]+/i) ||
    raw.match(/\b(?:www\.)?[a-z0-9-]+\.[a-z]{2,}\/[^\s]+/i);
  if (!match) return { status: "invalid", reason: "No link found" };

  let urlStr = match[0].replace(/[)\]}>,.!?]+$/, "");
  if (!/^https?:\/\//i.test(urlStr)) urlStr = "https://" + urlStr;

  let url;
  try {
    url = new URL(urlStr);
  } catch {
    return { status: "invalid", reason: "Link looks broken" };
  }

  const host = url.hostname.replace(/^www\./, "");
  const platform = PLATFORMS.find((p) => p.hosts.includes(host));
  if (!platform) return { status: "unsupported", reason: "This site isn't supported yet" };

  const before = url.toString();
  const keep = KEEP[host];
  [...url.searchParams.keys()].forEach((k) => {
    if (keep ? !keep.includes(k) : TRACKING.includes(k)) url.searchParams.delete(k);
  });
  url.hash = "";
  const cleaned = url.toString();

  return { status: "valid", platform, cleaned, wasCleaned: before !== cleaned };
}