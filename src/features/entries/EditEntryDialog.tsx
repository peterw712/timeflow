import { useEffect, useState } from "react";
import { toDateTimeLocalInput } from "../../domain/format";
import type { Activity, TimeEntry } from "../../domain/types";

interface EditEntryDialogProps {
  entry: TimeEntry | null;
  activities: Activity[];
  onClose: () => void;
  onSave: (id: string, activityId: string, startMs: number, endMs: number) => Promise<string | null>;
}

export function EditEntryDialog({ entry, activities, onClose, onSave }: EditEntryDialogProps) {
  const [activityId, setActivityId] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!entry) return;
    setActivityId(entry.activityId);
    setStart(toDateTimeLocalInput(entry.startMs));
    setEnd(toDateTimeLocalInput(entry.endMs ?? Date.now()));
    setError(null);
  }, [entry]);

  useEffect(() => {
    if (!entry) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [entry, onClose]);

  if (!entry) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true" aria-label="Edit entry">
        <h3>Edit Entry</h3>
        <label>
          Activity
          <select value={activityId} onChange={(e) => setActivityId(e.target.value)}>
            {activities.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Start
          <input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} />
        </label>
        <label>
          End
          <input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} />
        </label>
        {error && <p className="error">{error}</p>}
        <div className="row gap">
          <button className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn"
            onClick={async () => {
              const result = await onSave(
                entry.id,
                activityId,
                new Date(start).getTime(),
                new Date(end).getTime()
              );
              if (result) {
                setError(result);
                return;
              }
              onClose();
            }}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
