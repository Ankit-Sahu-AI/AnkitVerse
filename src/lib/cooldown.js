const COOLDOWN_MS = 60 * 1000; // 60 seconds

export function getCooldownRemainingSec(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    const lastTs = Number(raw);
    if (!Number.isFinite(lastTs) || lastTs <= 0) return 0;
    const diff = COOLDOWN_MS - (Date.now() - lastTs);
    return diff > 0 ? Math.ceil(diff / 1000) : 0;
  } catch {
    return 0;
  }
}

export function markSubmitted(storageKey) {
  try {
    localStorage.setItem(storageKey, String(Date.now()));
  } catch {
    // Ignore storage errors
  }
}
