export const ACTIVE_POLL_INTERVAL_MS = 20_000;
export const IDLE_POLL_INTERVAL_MS = 60_000;
export const IDLE_THRESHOLD_MS = 2 * 60_000;
export const PAUSE_THRESHOLD_MS = 10 * 60_000;
export const MIN_FOCUS_REFRESH_GAP_MS = 3_000;

/**
 * Compute the next roster poll delay in milliseconds, or null when polling
 * should pause (hidden tab or prolonged user inactivity) to minimize
 * serverless function runtime on Vercel Fluid Compute.
 */
export function getNextPollDelayMs({ isVisible, idleMs }) {
  if (!isVisible) return null;
  if (idleMs >= PAUSE_THRESHOLD_MS) return null;
  if (idleMs >= IDLE_THRESHOLD_MS) return IDLE_POLL_INTERVAL_MS;
  return ACTIVE_POLL_INTERVAL_MS;
}

export function shouldRefreshOnTrigger({ now, lastFetchAt, minGapMs = MIN_FOCUS_REFRESH_GAP_MS }) {
  return now - lastFetchAt >= minGapMs;
}
