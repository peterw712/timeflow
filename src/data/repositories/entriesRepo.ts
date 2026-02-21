import { dbPromise } from "../db";
import type { TimeEntry } from "../../domain/types";

export const entriesRepo = {
  async list(): Promise<TimeEntry[]> {
    const db = await dbPromise;
    const entries = await db.getAll("entries");
    return entries.sort((a, b) => a.startMs - b.startMs);
  },
  async put(entry: TimeEntry): Promise<void> {
    const db = await dbPromise;
    await db.put("entries", entry, entry.id);
  },
  async putMany(entries: TimeEntry[]): Promise<void> {
    const db = await dbPromise;
    const tx = db.transaction("entries", "readwrite");
    for (const entry of entries) tx.store.put(entry, entry.id);
    await tx.done;
  },
  async remove(id: string): Promise<void> {
    const db = await dbPromise;
    await db.delete("entries", id);
  },
  async removeByActivity(activityId: string): Promise<void> {
    const db = await dbPromise;
    const all = await db.getAll("entries");
    const tx = db.transaction("entries", "readwrite");
    for (const entry of all) if (entry.activityId === activityId) tx.store.delete(entry.id);
    await tx.done;
  },
  async clear(): Promise<void> {
    const db = await dbPromise;
    await db.clear("entries");
  }
};
