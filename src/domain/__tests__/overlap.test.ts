import { describe, expect, it } from "vitest";
import { findOverlaps, hasIntervalOverlap } from "../overlap";
import type { TimeEntry } from "../types";

describe("overlap", () => {
  it("detects interval overlap", () => {
    expect(hasIntervalOverlap(0, 10, 9, 20)).toBe(true);
    expect(hasIntervalOverlap(0, 10, 10, 20)).toBe(false);
  });

  it("finds conflicts against entries", () => {
    const entries: TimeEntry[] = [
      {
        id: "1",
        activityId: "a",
        startMs: 100,
        endMs: 200,
        source: "manual",
        createdAt: 0,
        updatedAt: 0
      }
    ];
    const overlaps = findOverlaps({ startMs: 150, endMs: 250, entries, nowMs: 999 });
    expect(overlaps).toHaveLength(1);
  });
});
