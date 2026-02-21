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
import type { Activity } from "../../../domain/types";

function activitiesCollection(uid: string) {
  return collection(firestoreDb, "users", uid, "activities");
}

export const firestoreActivitiesRepo = {
  subscribe(
    uid: string,
    onData: (activities: Activity[]) => void,
    onError?: (error: Error) => void
  ): () => void {
    const q = query(activitiesCollection(uid), orderBy("sortOrder", "asc"));
    return onSnapshot(
      q,
      (snapshot) => {
        const activities = snapshot.docs.map((d) => d.data() as Activity);
        onData(activities);
      },
      (error) => onError?.(error)
    );
  },
  async put(uid: string, activity: Activity): Promise<void> {
    await setDoc(doc(activitiesCollection(uid), activity.id), activity);
  },
  async putMany(uid: string, activities: Activity[]): Promise<void> {
    const batch = writeBatch(firestoreDb);
    for (const activity of activities) {
      batch.set(doc(activitiesCollection(uid), activity.id), activity);
    }
    await batch.commit();
  },
  async remove(uid: string, id: string): Promise<void> {
    await deleteDoc(doc(activitiesCollection(uid), id));
  },
  async clear(uid: string): Promise<void> {
    const snapshot = await getDocs(activitiesCollection(uid));
    const batch = writeBatch(firestoreDb);
    for (const d of snapshot.docs) batch.delete(d.ref);
    await batch.commit();
  }
};
