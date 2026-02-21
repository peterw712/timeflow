import { useMemo, useState } from "react";
import { formatDuration } from "../../domain/format";
import { EditEntryDialog } from "./EditEntryDialog";
import type { Activity, TimeEntry } from "../../domain/types";
import { ConfirmDialog } from "../../components/ConfirmDialog";

interface EntriesScreenProps {
  entries: TimeEntry[];
  activities: Activity[];
  nowMs: number;
  onDelete: (id: string) => void;
  onUpdate: (id: string, activityId: string, startMs: number, endMs: number) => Promise<string | null>;
  onNotify?: (message: string, tone?: "info" | "success" | "error") => void;
}

export function EntriesScreen({
  entries,
  activities,
  nowMs,
  onDelete,
  onUpdate,
  onNotify
}: EntriesScreenProps) {
  const [editing, setEditing] = useState<TimeEntry | null>(null);
  const [activityFilter, setActivityFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const rows = useMemo(() => {
    const sorted = [...entries].sort((a, b) => b.startMs - a.startMs);
    return sorted.filter((entry) => {
      if (activityFilter !== "all" && entry.activityId !== activityFilter) return false;
      if (dateFilter) {
        const entryDate = new Date(entry.startMs).toISOString().slice(0, 10);
        if (entryDate !== dateFilter) return false;
      }
      return true;
    });
  }, [entries, activityFilter, dateFilter]);
  const activityName = (id: string) => activities.find((a) => a.id === id)?.name || "Unknown";

  return (
    <section className="card">
      <h2>Entries</h2>
      <p className="muted">Edit past entries and delete mistakes. Overlaps are blocked.</p>
      <div className="filters">
        <label>
          Activity
          <select value={activityFilter} onChange={(e) => setActivityFilter(e.target.value)}>
            <option value="all">All activities</option>
            {activities.map((activity) => (
              <option key={activity.id} value={activity.id}>
                {activity.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Date
          <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
        </label>
      </div>
      <div className="entries-list">
        {rows.length === 0 && <div className="item muted">No entries for this filter.</div>}
        {rows.map((entry) => {
          const end = entry.endMs ?? nowMs;
          return (
            <div key={entry.id} className="item">
              <div className="row between">
                <strong>{activityName(entry.activityId)}</strong>
                <span>{formatDuration(end - entry.startMs)}</span>
              </div>
              <div className="muted small">
                {new Date(entry.startMs).toLocaleString()} - {new Date(end).toLocaleString()} ({entry.source})
              </div>
              <div className="row gap">
                <button
                  className="btn sm ghost icon-btn"
                  title="Edit entry"
                  aria-label="Edit entry"
                  onClick={() => setEditing(entry)}
                >
                  ✎
                  <span className="sr-only">Edit</span>
                </button>
                <button
                  className="btn sm danger icon-btn"
                  title="Delete entry"
                  aria-label="Delete entry"
                  onClick={() => setDeleteId(entry.id)}
                >
                  ✕
                  <span className="sr-only">Delete</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <EditEntryDialog
        entry={editing}
        activities={activities}
        onClose={() => setEditing(null)}
        onSave={async (id, activityId, startMs, endMs) => {
          const error = await onUpdate(id, activityId, startMs, endMs);
          if (!error) onNotify?.("Entry updated.", "success");
          return error;
        }}
      />
      <ConfirmDialog
        isOpen={!!deleteId}
        title="Delete entry?"
        description="This will permanently remove the selected time entry."
        confirmLabel="Delete"
        onCancel={() => setDeleteId(null)}
        onConfirm={() => {
          if (!deleteId) return;
          onDelete(deleteId);
          onNotify?.("Entry deleted.", "info");
          setDeleteId(null);
        }}
      />
    </section>
  );
}
