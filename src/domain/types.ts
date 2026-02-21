export type EntrySource = "timer" | "manual";
export type PeriodKind = "day" | "week" | "month" | "year";
export type DurationFormat = "hhmmss" | "ddhhmmss";

export interface Activity {
  id: string;
  name: string;
  color?: string;
  sortOrder: number;
  createdAt: number;
  updatedAt: number;
}

export interface TimeEntry {
  id: string;
  activityId: string;
  startMs: number;
  endMs: number | null;
  source: EntrySource;
  createdAt: number;
  updatedAt: number;
}

export interface AppMeta {
  runningActivityId: string | null;
  runningEntryId: string | null;
  pausedActivityId: string | null;
  weekStartsOn: 0 | 1;
  seededDefaults: boolean;
  localMigrationDone: boolean;
}

export interface PeriodWindow {
  startMs: number;
  endMs: number;
}

export interface BreakdownRow {
  key: string;
  label: string;
  color: string;
  ms: number;
  pct: number;
}

export interface BackupData {
  version: 1;
  exportedAtIso: string;
  activities: Activity[];
  entries: TimeEntry[];
  meta: AppMeta;
}
