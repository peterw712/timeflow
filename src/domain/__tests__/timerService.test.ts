import { describe, expect, it } from "vitest";
import { restartTimer, startTimer, stopTimer } from "../timerService";
import type { AppMeta, TimeEntry } from "../types";

const baseMeta: AppMeta = {
  runningActivityId: null,
  runningEntryId: null,
  pausedActivityId: null,
  weekStartsOn: 1,
  seededDefaults: true,
  localMigrationDone: false
};

describe("timerService", () => {
  it("starts timer and marks running", () => {
    const result = startTimer({ activityId: "a", entries: [], meta: baseMeta, nowMs: 1000 });
    expect(result.meta.runningActivityId).toBe("a");
    expect(result.entries).toHaveLength(1);
    expect(result.entries[0].endMs).toBeNull();
  });

  it("switches running timer by auto-stopping previous", () => {
    const initial = startTimer({ activityId: "a", entries: [], meta: baseMeta, nowMs: 1000 });
    const switched = startTimer({
      activityId: "b",
      entries: initial.entries,
      meta: initial.meta,
      nowMs: 2000
    });
    const old = switched.entries.find((e) => e.activityId === "a") as TimeEntry;
    expect(old.endMs).toBe(2000);
    expect(switched.meta.runningActivityId).toBe("b");
  });

  it("stops running timer", () => {
    const started = startTimer({ activityId: "a", entries: [], meta: baseMeta, nowMs: 1000 });
    const stopped = stopTimer({ entries: started.entries, meta: started.meta, nowMs: 3000 });
    expect(stopped.meta.runningActivityId).toBeNull();
    expect(stopped.entries[0].endMs).toBe(3000);
  });

  it("restart always creates fresh running entry", () => {
    const started = startTimer({ activityId: "a", entries: [], meta: baseMeta, nowMs: 1000 });
    const restarted = restartTimer({
      activityId: "a",
      entries: started.entries,
      meta: started.meta,
      nowMs: 1500
    });
    expect(restarted.entries).toHaveLength(2);
    const running = restarted.entries.find((e) => e.endMs === null);
    expect(running?.activityId).toBe("a");
  });
});
