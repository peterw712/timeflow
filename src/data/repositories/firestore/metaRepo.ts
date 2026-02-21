import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { DEFAULT_META } from "../../db";
import { firestoreDb } from "../../../lib/firebase";
import type { AppMeta } from "../../../domain/types";

function metaDoc(uid: string) {
  return doc(firestoreDb, "users", uid, "meta", "app");
}

export const firestoreMetaRepo = {
  subscribe(uid: string, onData: (meta: AppMeta) => void, onError?: (error: Error) => void): () => void {
    return onSnapshot(
      metaDoc(uid),
      (snapshot) => {
        if (!snapshot.exists()) {
          onData(DEFAULT_META);
          return;
        }
        onData({ ...DEFAULT_META, ...(snapshot.data() as AppMeta) });
      },
      (error) => onError?.(error)
    );
  },
  async set(uid: string, meta: AppMeta): Promise<void> {
    await setDoc(metaDoc(uid), meta);
  }
};
