import { openDB } from "idb";
import type { AppMeta, Activity, TimeEntry } from "../domain/types";

interface TimeflowDB {
  activities: {
    key: string;
    value: Activity;
  };
  entries: {
    key: string;
    value: TimeEntry;
  };
  meta: {
    key: string;
    value: AppMeta;
  };
}

export const DEFAULT_META: AppMeta = {
  runningActivityId: null,
  runningEntryId: null,
  pausedActivityId: null,
  weekStartsOn: 1,
  seededDefaults: false,
  localMigrationDone: false
};

export const dbPromise = openDB<TimeflowDB>("timeflow-db", 1, {
  upgrade(db) {
    if (!db.objectStoreNames.contains("activities")) db.createObjectStore("activities");
    if (!db.objectStoreNames.contains("entries")) db.createObjectStore("entries");
    if (!db.objectStoreNames.contains("meta")) db.createObjectStore("meta");
  }
});

export async function clearAllData(): Promise<void> {
  const db = await dbPromise;
  await db.clear("activities");
  await db.clear("entries");
  await db.put("meta", DEFAULT_META, "app-meta");
}

export async function readLocalSnapshot(): Promise<{
  activities: Activity[];
  entries: TimeEntry[];
  meta: AppMeta;
}> {
  const db = await dbPromise;
  const [activities, entries, meta] = await Promise.all([
    db.getAll("activities"),
    db.getAll("entries"),
    db.get("meta", "app-meta")
  ]);
  return {
    activities: activities.sort((a, b) => a.sortOrder - b.sortOrder),
    entries: entries.sort((a, b) => a.startMs - b.startMs),
    meta: { ...DEFAULT_META, ...(meta ?? {}) }
  };
}
