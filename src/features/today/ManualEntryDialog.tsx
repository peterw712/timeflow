import { useEffect, useState } from "react";
import { toDateTimeLocalInput } from "../../domain/format";

interface ManualEntryDialogProps {
  isOpen: boolean;
  activityName: string;
  onClose: () => void;
  onSave: (startMs: number, endMs: number) => Promise<string | null>;
}

export function ManualEntryDialog({
  isOpen,
  activityName,
  onClose,
  onSave
}: ManualEntryDialogProps) {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const now = Date.now();
    setStart(toDateTimeLocalInput(now - 30 * 60 * 1000));
    setEnd(toDateTimeLocalInput(now));
    setError(null);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true" aria-label={`Manual add ${activityName}`}>
        <h3>Manual Add - {activityName}</h3>
        <label>
          Start
          <input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} />
        </label>
        <label>
          End
          <input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} />
        </label>
        <div className="row wrap gap">
          <button
            className="btn sm ghost"
            onClick={() => {
              const endMs = new Date(end).getTime();
              setStart(toDateTimeLocalInput(endMs - 15 * 60 * 1000));
            }}
          >
            Last 15m
          </button>
          <button
            className="btn sm ghost"
            onClick={() => {
              const endMs = new Date(end).getTime();
              setStart(toDateTimeLocalInput(endMs - 30 * 60 * 1000));
            }}
          >
            Last 30m
          </button>
          <button
            className="btn sm ghost"
            onClick={() => {
              const endMs = new Date(end).getTime();
              setStart(toDateTimeLocalInput(endMs - 60 * 60 * 1000));
            }}
          >
            Last 1h
          </button>
        </div>
        {error && <p className="error">{error}</p>}
        <div className="row gap">
          <button className="btn ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn"
            onClick={async () => {
              const result = await onSave(new Date(start).getTime(), new Date(end).getTime());
              if (result) {
                setError(result);
                return;
              }
              setError(null);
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
