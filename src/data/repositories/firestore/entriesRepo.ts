import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  writeBatch
} from "firebase/firestore";
import { firestoreDb } from "../../../lib/firebase";
import type { TimeEntry } from "../../../domain/types";

function entriesCollection(uid: string) {
  return collection(firestoreDb, "users", uid, "entries");
}

export const firestoreEntriesRepo = {
  subscribe(
    uid: string,
    onData: (entries: TimeEntry[]) => void,
    onError?: (error: Error) => void
  ): () => void {
    const q = query(entriesCollection(uid), orderBy("startMs", "asc"));
    return onSnapshot(
      q,
      (snapshot) => {
        const entries = snapshot.docs.map((d) => d.data() as TimeEntry);
        onData(entries);
      },
      (error) => onError?.(error)
    );
  },
  async put(uid: string, entry: TimeEntry): Promise<void> {
    await setDoc(doc(entriesCollection(uid), entry.id), entry);
  },
  async putMany(uid: string, entries: TimeEntry[]): Promise<void> {
    const batch = writeBatch(firestoreDb);
    for (const entry of entries) {
      batch.set(doc(entriesCollection(uid), entry.id), entry);
    }
    await batch.commit();
  },
  async remove(uid: string, id: string): Promise<void> {
    await deleteDoc(doc(entriesCollection(uid), id));
  },
  async removeByActivity(uid: string, activityId: string): Promise<void> {
    const snapshot = await getDocs(entriesCollection(uid));
    const batch = writeBatch(firestoreDb);
    for (const d of snapshot.docs) {
      const entry = d.data() as TimeEntry;
      if (entry.activityId === activityId) batch.delete(doc(entriesCollection(uid), entry.id));
    }
    await batch.commit();
  },
  async clear(uid: string): Promise<void> {
    const snapshot = await getDocs(entriesCollection(uid));
    const batch = writeBatch(firestoreDb);
    for (const d of snapshot.docs) batch.delete(d.ref);
    await batch.commit();
  }
};
