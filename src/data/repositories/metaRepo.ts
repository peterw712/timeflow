import { dbPromise, DEFAULT_META } from "../db";
import type { AppMeta } from "../../domain/types";

export const metaRepo = {
  async get(): Promise<AppMeta> {
    const db = await dbPromise;
    const meta = await db.get("meta", "app-meta");
    return { ...DEFAULT_META, ...(meta ?? {}) };
  },
  async set(meta: AppMeta): Promise<void> {
    const db = await dbPromise;
    await db.put("meta", meta, "app-meta");
  }
};
