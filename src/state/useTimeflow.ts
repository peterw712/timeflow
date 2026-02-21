import { useEffect, useMemo, useState } from "react";
import { clearAllData, DEFAULT_META, readLocalSnapshot } from "../data/db";
import { firestoreActivitiesRepo } from "../data/repositories/firestore/activitiesRepo";
import { firestoreEntriesRepo } from "../data/repositories/firestore/entriesRepo";
import { firestoreMetaRepo } from "../data/repositories/firestore/metaRepo";
import { findOverlaps } from "../domain/overlap";
import { restartTimer, startTimer, stopTimer } from "../domain/timerService";
import type { Activity, AppMeta, BackupData, TimeEntry } from "../domain/types";

const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);
const now = () => Date.now();

const defaultActivities = [
  { name: "Deep Work", color: "#3b82f6" },
  { name: "Exercise", color: "#22c55e" },
  { name: "Reading", color: "#f59e0b" }
];

export function useTimeflowData(uid: string) {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [meta, setMeta] = useState<AppMeta>(DEFAULT_META);
  const [isReady, setIsReady] = useState(false);
  const [nowMs, setNowMs] = useState(now());
  const [syncError, setSyncError] = useState<string | null>(null);
  const [localMigrationData, setLocalMigrationData] = useState<BackupData | null>(null);

  useEffect(() => {
    const t = window.setInterval(() => setNowMs(now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    setIsReady(false);
    setSyncError(null);
    let hasActivities = false;
    let hasEntries = false;
    let hasMeta = false;
    const markReady = () => {
      if (hasActivities && hasEntries && hasMeta) setIsReady(true);
    };

    const unsubActivities = firestoreActivitiesRepo.subscribe(
      uid,
      (next) => {
        setActivities(next);
        hasActivities = true;
        markReady();
      },
      (error) => setSyncError(error.message)
    );
    const unsubEntries = firestoreEntriesRepo.subscribe(
      uid,
      (next) => {
        setEntries(next);
        hasEntries = true;
        markReady();
      },
      (error) => setSyncError(error.message)
    );
    const unsubMeta = firestoreMetaRepo.subscribe(
      uid,
      (next) => {
        setMeta(next);
        hasMeta = true;
        markReady();
      },
      (error) => setSyncError(error.message)
    );

    return () => {
      unsubActivities();
      unsubEntries();
      unsubMeta();
    };
  }, [uid]);

  useEffect(() => {
    if (!isReady) return;
    if (!meta.seededDefaults && activities.length === 0) {
      const t = now();
      const seeded = defaultActivities.map((a, index) => ({
        id: newId(),
        name: a.name,
        color: a.color,
        sortOrder: index,
        createdAt: t,
        updatedAt: t
      }));
      const nextMeta = { ...meta, seededDefaults: true };
      void Promise.all([
        firestoreActivitiesRepo.putMany(uid, seeded),
        firestoreMetaRepo.set(uid, nextMeta)
      ]);
    }
  }, [activities.length, isReady, meta, uid]);

  useEffect(() => {
    if (!isReady || meta.localMigrationDone) return;
    void (async () => {
      const local = await readLocalSnapshot();
      if (local.activities.length === 0 && local.entries.length === 0) return;
      setLocalMigrationData({
        version: 1,
        exportedAtIso: new Date().toISOString(),
        activities: local.activities,
        entries: local.entries,
        meta: local.meta
      });
    })();
  }, [isReady, meta.localMigrationDone]);

  const runningActivity = useMemo(
    () => activities.find((a) => a.id === meta.runningActivityId) ?? null,
    [activities, meta.runningActivityId]
  );

  async function persistAll(nextEntries: TimeEntry[], nextMeta: AppMeta): Promise<void> {
    await Promise.all([
      firestoreEntriesRepo.putMany(uid, nextEntries),
      firestoreMetaRepo.set(uid, nextMeta)
    ]);
    setEntries(nextEntries.sort((a, b) => a.startMs - b.startMs));
    setMeta(nextMeta);
  }

  async function addActivity(name: string, color?: string): Promise<void> {
    const t = now();
    const activity: Activity = {
      id: newId(),
      name: name.trim(),
      color: color?.trim() || undefined,
      sortOrder: activities.length,
      createdAt: t,
      updatedAt: t
    };
    await firestoreActivitiesRepo.put(uid, activity);
    setActivities((prev) => [...prev, activity]);
  }

  async function renameActivity(id: string, name: string): Promise<void> {
    const existing = activities.find((a) => a.id === id);
    if (!existing) return;
    const updated = { ...existing, name: name.trim(), updatedAt: now() };
    await firestoreActivitiesRepo.put(uid, updated);
    setActivities((prev) => prev.map((a) => (a.id === id ? updated : a)));
  }

  async function reorderActivity(id: string, direction: -1 | 1): Promise<void> {
    const idx = activities.findIndex((a) => a.id === id);
    const nextIdx = idx + direction;
    if (idx < 0 || nextIdx < 0 || nextIdx >= activities.length) return;
    const next = [...activities];
    [next[idx], next[nextIdx]] = [next[nextIdx], next[idx]];
    const normalized = next.map((a, i) => ({ ...a, sortOrder: i, updatedAt: now() }));
    await firestoreActivitiesRepo.putMany(uid, normalized);
    setActivities(normalized);
  }

  async function deleteActivity(id: string): Promise<void> {
    const nextMeta =
      meta.runningActivityId === id
        ? { ...meta, runningActivityId: null, runningEntryId: null, pausedActivityId: null }
        : meta;
    await Promise.all([
      firestoreActivitiesRepo.remove(uid, id),
      firestoreEntriesRepo.removeByActivity(uid, id),
      firestoreMetaRepo.set(uid, nextMeta)
    ]);
    setActivities((prev) => prev.filter((a) => a.id !== id));
    setEntries((prev) => prev.filter((e) => e.activityId !== id));
    setMeta(nextMeta);
  }

  async function startActivity(id: string): Promise<void> {
    const next = startTimer({ activityId: id, entries, meta, nowMs: now() });
    await persistAll(next.entries, { ...next.meta, pausedActivityId: null });
  }

  async function pauseActivity(): Promise<void> {
    if (!meta.runningActivityId) return;
    const stopped = stopTimer({ entries, meta, nowMs: now() });
    const nextMeta = {
      ...stopped.meta,
      pausedActivityId: meta.runningActivityId
    };
    await persistAll(stopped.entries, nextMeta);
  }

  async function stopActivity(): Promise<void> {
    const next = stopTimer({ entries, meta, nowMs: now() });
    await persistAll(next.entries, { ...next.meta, pausedActivityId: null });
  }

  async function restartActivity(id: string): Promise<void> {
    const next = restartTimer({ activityId: id, entries, meta, nowMs: now() });
    await persistAll(next.entries, { ...next.meta, pausedActivityId: null });
  }

  async function resumePausedActivity(): Promise<void> {
    if (!meta.pausedActivityId) return;
    await startActivity(meta.pausedActivityId);
  }

  async function addManualEntry(activityId: string, startMs: number, endMs: number): Promise<string | null> {
    if (endMs <= startMs) return "End time must be after start time.";
    const overlaps = findOverlaps({ startMs, endMs, entries, nowMs: now() });
    if (overlaps.length > 0) return "This entry overlaps an existing entry. Adjust times first.";
    const t = now();
    const entry: TimeEntry = {
      id: newId(),
      activityId,
      startMs,
      endMs,
      source: "manual",
      createdAt: t,
      updatedAt: t
    };
    await firestoreEntriesRepo.put(uid, entry);
    setEntries((prev) => [...prev, entry].sort((a, b) => a.startMs - b.startMs));
    return null;
  }

  async function updateEntry(
    id: string,
    activityId: string,
    startMs: number,
    endMs: number
  ): Promise<string | null> {
    if (endMs <= startMs) return "End time must be after start time.";
    const overlaps = findOverlaps({ startMs, endMs, entries, excludeEntryId: id, nowMs: now() });
    if (overlaps.length > 0) return "Updated entry overlaps existing data.";
    const entry = entries.find((e) => e.id === id);
    if (!entry) return "Entry not found.";
    const updated: TimeEntry = {
      ...entry,
      activityId,
      startMs,
      endMs,
      updatedAt: now()
    };
    await firestoreEntriesRepo.put(uid, updated);
    setEntries((prev) => prev.map((e) => (e.id === id ? updated : e)).sort((a, b) => a.startMs - b.startMs));
    return null;
  }

  async function deleteEntry(id: string): Promise<void> {
    await firestoreEntriesRepo.remove(uid, id);
    const target = entries.find((e) => e.id === id);
    if (target && meta.runningEntryId === id) {
      const nextMeta = {
        ...meta,
        runningEntryId: null,
        runningActivityId: null,
        pausedActivityId: null
      };
      await firestoreMetaRepo.set(uid, nextMeta);
      setMeta(nextMeta);
    }
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }

  async function clearSampleData(): Promise<void> {
    const nextMeta = { ...DEFAULT_META, localMigrationDone: true };
    await Promise.all([
      firestoreActivitiesRepo.clear(uid),
      firestoreEntriesRepo.clear(uid),
      firestoreMetaRepo.set(uid, nextMeta)
    ]);
    setActivities([]);
    setEntries([]);
    setMeta(nextMeta);
  }

  async function exportBackup(): Promise<BackupData> {
    return {
      version: 1,
      exportedAtIso: new Date(now()).toISOString(),
      activities,
      entries,
      meta
    };
  }

  async function importBackup(data: BackupData, replaceAll: boolean): Promise<void> {
    const normalizedMeta = { ...DEFAULT_META, ...data.meta };
    if (replaceAll) {
      await Promise.all([firestoreActivitiesRepo.clear(uid), firestoreEntriesRepo.clear(uid)]);
    }
    await Promise.all([
      firestoreActivitiesRepo.putMany(uid, data.activities),
      firestoreEntriesRepo.putMany(uid, data.entries),
      firestoreMetaRepo.set(uid, normalizedMeta)
    ]);
    setActivities([...data.activities].sort((a, b) => a.sortOrder - b.sortOrder));
    setEntries([...data.entries].sort((a, b) => a.startMs - b.startMs));
    setMeta(normalizedMeta);
  }

  async function setWeekStartsOn(weekStartsOn: 0 | 1): Promise<void> {
    const next = { ...meta, weekStartsOn };
    await firestoreMetaRepo.set(uid, next);
    setMeta(next);
  }

  async function dismissLocalMigrationPrompt(): Promise<void> {
    const nextMeta = { ...meta, localMigrationDone: true };
    await firestoreMetaRepo.set(uid, nextMeta);
    setMeta(nextMeta);
    setLocalMigrationData(null);
    await clearAllData();
  }

  async function migrateLocalData(mode: "merge" | "replace"): Promise<void> {
    if (!localMigrationData) {
      await dismissLocalMigrationPrompt();
      return;
    }
    const cloudActivities = activities;
    const cloudEntries = entries;
    const cloudMeta = meta;
    const local = localMigrationData;

    const mergedActivitiesMap = new Map<string, Activity>();
    for (const a of mode === "replace" ? [] : cloudActivities) mergedActivitiesMap.set(a.id, a);
    for (const a of local.activities) mergedActivitiesMap.set(a.id, a);
    const mergedActivities = [...mergedActivitiesMap.values()]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((a, index) => ({ ...a, sortOrder: index }));

    const mergedEntriesMap = new Map<string, TimeEntry>();
    for (const e of mode === "replace" ? [] : cloudEntries) mergedEntriesMap.set(e.id, e);
    for (const e of local.entries) mergedEntriesMap.set(e.id, e);
    const mergedEntries = [...mergedEntriesMap.values()].sort((a, b) => a.startMs - b.startMs);

    const nextMeta: AppMeta = {
      ...DEFAULT_META,
      ...(mode === "replace" ? local.meta : cloudMeta),
      localMigrationDone: true,
      runningActivityId: null,
      runningEntryId: null,
      pausedActivityId: null
    };

    await Promise.all([
      firestoreActivitiesRepo.clear(uid),
      firestoreEntriesRepo.clear(uid),
      firestoreActivitiesRepo.putMany(uid, mergedActivities),
      firestoreEntriesRepo.putMany(uid, mergedEntries),
      firestoreMetaRepo.set(uid, nextMeta)
    ]);
    setLocalMigrationData(null);
    await clearAllData();
  }

  return {
    isReady,
    nowMs,
    activities,
    entries,
    meta,
    syncError,
    runningActivity,
    addActivity,
    renameActivity,
    reorderActivity,
    deleteActivity,
    startActivity,
    pauseActivity,
    stopActivity,
    restartActivity,
    resumePausedActivity,
    addManualEntry,
    updateEntry,
    deleteEntry,
    clearSampleData,
    exportBackup,
    importBackup,
    setWeekStartsOn,
    localMigrationData,
    dismissLocalMigrationPrompt,
    migrateLocalData
  };
}
