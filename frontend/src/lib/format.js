const UNITS = [
  ["y", 31536000], ["mo", 2592000], ["w", 604800],
  ["d", 86400], ["h", 3600], ["m", 60],
];

/** 2h, 5m, 3d … compact "time ago" string. */
export function timeAgo(date) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (!Number.isFinite(seconds) || seconds < 10) return "now";
  for (const [label, size] of UNITS) {
    if (seconds >= size) return `${Math.floor(seconds / size)}${label}`;
  }
  return `${seconds}s`;
}

/** 1200 -> 1.2K */
export function compact(n = 0) {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}

export function formatDate(date, opts = { month: "short", year: "numeric" }) {
  return new Date(date).toLocaleDateString("en", opts);
}

/** Splits text into plain parts and #hashtags / @mentions for rendering. */
export function tokenize(text = "") {
  return text.split(/(#[\p{L}\p{N}_]+)/gu).filter(Boolean);
}

/** "Just now" / "2h ago" for captions. */
export function ago(date) {
  const t = timeAgo(date);
  return t === "now" ? "Just now" : `${t} ago`;
}
