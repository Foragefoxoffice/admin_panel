// Mirrors backend/src/utils/youtube.js — used for instant preview before saving.
// The backend re-validates; this is only for UX.
const ID_RE = /^[A-Za-z0-9_-]{11}$/;
const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
  "www.youtube-nocookie.com",
]);

export const parseYoutubeId = (input) => {
  if (typeof input !== "string") return null;
  const raw = input.trim();
  if (!raw) return null;
  if (ID_RE.test(raw)) return raw;
  let url;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase();
  const parts = url.pathname.split("/").filter(Boolean);
  let id = null;
  if (host === "youtu.be" || host === "www.youtu.be") id = parts[0];
  else if (YOUTUBE_HOSTS.has(host)) {
    if (parts[0] === "watch") id = url.searchParams.get("v");
    else if (["embed", "shorts", "live", "v"].includes(parts[0])) id = parts[1];
  }
  return id && ID_RE.test(id) ? id : null;
};

export const youtubeThumbnailUrl = (id) => `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
export const youtubeEmbedUrl = (id) => `https://www.youtube-nocookie.com/embed/${id}`;
