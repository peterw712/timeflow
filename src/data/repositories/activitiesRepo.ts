import { dbPromise } from "../db";
import type { Activity } from "../../domain/types";

export const activitiesRepo = {
  async list(): Promise<Activity[]> {
    const db = await dbPromise;
    const activities = await db.getAll("activities");
    return activities.sort((a, b) => a.sortOrder - b.sortOrder);
  },
  async put(activity: Activity): Promise<void> {
    const db = await dbPromise;
    await db.put("activities", activity, activity.id);
  },
  async putMany(activities: Activity[]): Promise<void> {
    const db = await dbPromise;
    const tx = db.transaction("activities", "readwrite");
    for (const activity of activities) tx.store.put(activity, activity.id);
    await tx.done;
  },
  async remove(id: string): Promise<void> {
    const db = await dbPromise;
    await db.delete("activities", id);
  },
  async clear(): Promise<void> {
    const db = await dbPromise;
    await db.clear("activities");
  }
};
