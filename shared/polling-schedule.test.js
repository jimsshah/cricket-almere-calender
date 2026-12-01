import assert from "node:assert/strict";
import test from "node:test";
import {
  ACTIVE_POLL_INTERVAL_MS,
  IDLE_POLL_INTERVAL_MS,
  IDLE_THRESHOLD_MS,
  MIN_FOCUS_REFRESH_GAP_MS,
  PAUSE_THRESHOLD_MS,
  getNextPollDelayMs,
  shouldRefreshOnTrigger,
} from "./polling-schedule.js";

test("pauses polling when the page is hidden", () => {
  assert.equal(getNextPollDelayMs({ isVisible: false, idleMs: 0 }), null);
  assert.equal(getNextPollDelayMs({ isVisible: false, idleMs: IDLE_THRESHOLD_MS }), null);
});

test("uses active interval while visible and recently active", () => {
  assert.equal(getNextPollDelayMs({ isVisible: true, idleMs: 0 }), ACTIVE_POLL_INTERVAL_MS);
  assert.equal(
    getNextPollDelayMs({ isVisible: true, idleMs: IDLE_THRESHOLD_MS - 1 }),
    ACTIVE_POLL_INTERVAL_MS,
  );
});

test("backs off polling during moderate inactivity and pauses after prolonged inactivity", () => {
  assert.equal(
    getNextPollDelayMs({ isVisible: true, idleMs: IDLE_THRESHOLD_MS }),
    IDLE_POLL_INTERVAL_MS,
  );
  assert.equal(
    getNextPollDelayMs({ isVisible: true, idleMs: PAUSE_THRESHOLD_MS - 1 }),
    IDLE_POLL_INTERVAL_MS,
  );
  assert.equal(getNextPollDelayMs({ isVisible: true, idleMs: PAUSE_THRESHOLD_MS }), null);
});

test("throttles rapid focus/visibility triggers within the minimum gap", () => {
  assert.equal(shouldRefreshOnTrigger({ now: 10_000, lastFetchAt: 0 }), true);
  assert.equal(
    shouldRefreshOnTrigger({ now: 10_000, lastFetchAt: 10_000 - MIN_FOCUS_REFRESH_GAP_MS + 1 }),
    false,
  );
  assert.equal(
    shouldRefreshOnTrigger({ now: 10_000, lastFetchAt: 10_000 - MIN_FOCUS_REFRESH_GAP_MS }),
    true,
  );
});
