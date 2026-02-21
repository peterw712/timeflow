import type { AppMeta, TimeEntry } from "./types";

const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

export function startTimer(params: {
  activityId: string;
  entries: TimeEntry[];
  meta: AppMeta;
  nowMs: number;
}): { entries: TimeEntry[]; meta: AppMeta } {
  const { activityId, entries, meta, nowMs } = params;
  if (meta.runningActivityId === activityId && meta.runningEntryId) {
    return { entries, meta };
  }
  let nextEntries = [...entries];
  if (meta.runningEntryId) {
    nextEntries = nextEntries.map((entry) =>
      entry.id === meta.runningEntryId && entry.endMs === null
        ? { ...entry, endMs: nowMs, updatedAt: nowMs }
        : entry
    );
  }
  const runningEntry: TimeEntry = {
    id: newId(),
    activityId,
    startMs: nowMs,
    endMs: null,
    source: "timer",
    createdAt: nowMs,
    updatedAt: nowMs
  };
  return {
    entries: [...nextEntries, runningEntry],
    meta: { ...meta, runningActivityId: activityId, runningEntryId: runningEntry.id }
  };
}

export function stopTimer(params: {
  entries: TimeEntry[];
  meta: AppMeta;
  nowMs: number;
}): { entries: TimeEntry[]; meta: AppMeta } {
  const { entries, meta, nowMs } = params;
  if (!meta.runningEntryId) return { entries, meta };
  return {
    entries: entries.map((entry) =>
      entry.id === meta.runningEntryId && entry.endMs === null
        ? { ...entry, endMs: nowMs, updatedAt: nowMs }
        : entry
    ),
    meta: { ...meta, runningEntryId: null, runningActivityId: null }
  };
}

export function restartTimer(params: {
  activityId: string;
  entries: TimeEntry[];
  meta: AppMeta;
  nowMs: number;
}): { entries: TimeEntry[]; meta: AppMeta } {
  const stopped = stopTimer(params);
  return startTimer({
    activityId: params.activityId,
    entries: stopped.entries,
    meta: stopped.meta,
    nowMs: params.nowMs
  });
}
