// Pure helpers — no React, no Firebase. Safe to unit-test in isolation.

export function generateRoomCode(length = 5) {
  // Skip ambiguous chars (0/O, 1/I) so codes are easy to read aloud.
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return out;
}

export function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

export function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text);
  }
  // Fallback for older mobile browsers.
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand('copy');
    return Promise.resolve();
  } catch (err) {
    return Promise.reject(err);
  } finally {
    document.body.removeChild(textarea);
  }
}

export function buildShareLink(roomCode) {
  const url = new URL(window.location.href);
  url.hash = `/join/${roomCode}`;
  url.search = '';
  return url.toString();
}

export function buildWhatsappShare(roomCode) {
  const link = buildShareLink(roomCode);
  const msg = `Bhai aaja One Among Us khelte hain 🕵️\nRoom code: *${roomCode}*\n${link}`;
  return `https://wa.me/?text=${encodeURIComponent(msg)}`;
}

export function isHost(room, uid) {
  return room?.hostId === uid;
}

export function playersArray(room) {
  if (!room?.players) return [];
  return Object.entries(room.players)
    .map(([id, p]) => ({ id, ...p }))
    .sort((a, b) => (a.joinedAt || 0) - (b.joinedAt || 0));
}

export function alivePlayers(room) {
  return playersArray(room).filter((p) => !p.eliminated);
}

export function nowMs() {
  return Date.now();
}
