import type { TimeEntry } from "./types";

export interface OverlapConflict {
  id: string;
  startMs: number;
  endMs: number | null;
}

export function hasIntervalOverlap(
  startA: number,
  endA: number,
  startB: number,
  endB: number
): boolean {
  return startA < endB && startB < endA;
}

export function findOverlaps(params: {
  startMs: number;
  endMs: number;
  entries: TimeEntry[];
  excludeEntryId?: string;
  nowMs: number;
}): OverlapConflict[] {
  const { startMs, endMs, entries, excludeEntryId, nowMs } = params;
  return entries
    .filter((entry) => entry.id !== excludeEntryId)
    .filter((entry) =>
      hasIntervalOverlap(startMs, endMs, entry.startMs, entry.endMs ?? nowMs)
    )
    .map((entry) => ({ id: entry.id, startMs: entry.startMs, endMs: entry.endMs }));
}
