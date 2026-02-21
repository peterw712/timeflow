import {
  addDays,
  addMonths,
  addYears,
  startOfDay,
  startOfMonth,
  startOfWeek,
  startOfYear
} from "date-fns";
import type { Activity, BreakdownRow, PeriodKind, PeriodWindow, TimeEntry } from "./types";

export function getPeriodWindow(
  kind: PeriodKind,
  anchorMs: number,
  weekStartsOn: 0 | 1 = 1
): PeriodWindow {
  const anchor = new Date(anchorMs);
  if (kind === "day") {
    const start = startOfDay(anchor);
    return { startMs: start.getTime(), endMs: addDays(start, 1).getTime() };
  }
  if (kind === "week") {
    const start = startOfWeek(anchor, { weekStartsOn });
    return { startMs: start.getTime(), endMs: addDays(start, 7).getTime() };
  }
  if (kind === "month") {
    const start = startOfMonth(anchor);
    return { startMs: start.getTime(), endMs: addMonths(start, 1).getTime() };
  }
  const start = startOfYear(anchor);
  return { startMs: start.getTime(), endMs: addYears(start, 1).getTime() };
}

export function getElapsedMs(window: PeriodWindow, nowMs: number): number {
  if (nowMs <= window.startMs) return 0;
  if (nowMs >= window.endMs) return window.endMs - window.startMs;
  return nowMs - window.startMs;
}

export function overlapMs(
  startMs: number,
  endMs: number | null,
  windowStartMs: number,
  windowEndMs: number,
  nowMs: number
): number {
  const effectiveEnd = endMs ?? nowMs;
  const a = Math.max(startMs, windowStartMs);
  const b = Math.min(effectiveEnd, windowEndMs);
  return Math.max(0, b - a);
}

export function buildBreakdown(params: {
  activities: Activity[];
  entries: TimeEntry[];
  window: PeriodWindow;
  nowMs: number;
}): {
  rows: BreakdownRow[];
  elapsedMs: number;
  accountedMs: number;
  unaccountedMs: number;
  notElapsedYetMs: number;
} {
  const { activities, entries, window, nowMs } = params;
  const elapsedMs = getElapsedMs(window, nowMs);
  const elapsedEndMs = window.startMs + elapsedMs;
  const totals = new Map<string, number>();

  for (const activity of activities) totals.set(activity.id, 0);
  for (const entry of entries) {
    const ms = overlapMs(entry.startMs, entry.endMs, window.startMs, elapsedEndMs, nowMs);
    if (ms > 0) totals.set(entry.activityId, (totals.get(entry.activityId) ?? 0) + ms);
  }

  const periodLen = window.endMs - window.startMs;
  const accountedMs = [...totals.values()].reduce((a, b) => a + b, 0);
  const unaccountedMs = Math.max(0, elapsedMs - accountedMs);
  const notElapsedYetMs = Math.max(0, periodLen - elapsedMs);

  const rows: BreakdownRow[] = activities
    .map((a) => ({
      key: a.id,
      label: a.name,
      color: a.color || "#6b7280",
      ms: totals.get(a.id) ?? 0,
      pct: 0
    }))
    .concat([
      {
        key: "unaccounted",
        label: "Unaccounted",
        color: "#9ca3af",
        ms: unaccountedMs,
        pct: 0
      },
      {
        key: "not-elapsed",
        label: "Not elapsed yet",
        color: "#d1d5db",
        ms: notElapsedYetMs,
        pct: 0
      }
    ])
    .map((row) => ({
      ...row,
      pct: periodLen === 0 ? 0 : row.ms / periodLen
    }));

  return { rows, elapsedMs, accountedMs, unaccountedMs, notElapsedYetMs };
}
