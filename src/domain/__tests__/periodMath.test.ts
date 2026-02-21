import { describe, expect, it } from "vitest";
import { buildBreakdown, getPeriodWindow, overlapMs } from "../periodMath";
import type { Activity, TimeEntry } from "../types";

describe("periodMath", () => {
  it("counts only overlap in window", () => {
    expect(overlapMs(0, 20, 5, 10, 99)).toBe(5);
  });

  it("returns full-day composition for today", () => {
    const activities: Activity[] = [
      { id: "a", name: "A", sortOrder: 0, createdAt: 0, updatedAt: 0, color: "#fff" }
    ];
    const now = new Date("2026-02-20T12:00:00").getTime();
    const window = getPeriodWindow("day", now, 1);
    const entries: TimeEntry[] = [
      {
        id: "e1",
        activityId: "a",
        startMs: window.startMs,
        endMs: window.startMs + 60 * 60 * 1000,
        source: "manual",
        createdAt: now,
        updatedAt: now
      }
    ];
    const breakdown = buildBreakdown({ activities, entries, window, nowMs: now });
    const periodLength = window.endMs - window.startMs;
    const sum = breakdown.rows.reduce((acc, row) => acc + row.ms, 0);
    expect(sum).toBe(periodLength);
  });
});
