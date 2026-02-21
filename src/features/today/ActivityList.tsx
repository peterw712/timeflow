import { useEffect, useRef, useState } from "react";
import type { Activity } from "../../domain/types";
import { formatDuration } from "../../domain/format";
import { ManualEntryDialog } from "./ManualEntryDialog";
import { ConfirmDialog } from "../../components/ConfirmDialog";

interface ActivityListProps {
  activities: Activity[];
  runningActivityId: string | null;
  pausedActivityId: string | null;
  activityElapsedTodayMs: Map<string, number>;
  onStart: (id: string) => void;
  onPause: () => void;
  onStop: () => void;
  onResume: (id: string) => void;
  onRestart: (id: string) => void;
  onAdd: (name: string, color?: string) => void;
  onRename: (id: string, name: string) => void;
  onReorder: (id: string, direction: -1 | 1) => void;
  onDelete: (id: string) => void;
  onManualAdd: (id: string, startMs: number, endMs: number) => Promise<string | null>;
  onNotify?: (message: string, tone?: "info" | "success" | "error") => void;
}

export function ActivityList(props: ActivityListProps) {
  const {
    activities,
    runningActivityId,
    pausedActivityId,
    activityElapsedTodayMs,
    onStart,
    onPause,
    onStop,
    onResume,
    onRestart,
    onAdd,
    onRename,
    onReorder,
    onDelete,
    onManualAdd,
    onNotify
  } = props;

  const [name, setName] = useState("");
  const [color, setColor] = useState("#3b82f6");
  const [manualActivity, setManualActivity] = useState<Activity | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState("");
  const [deleteCandidate, setDeleteCandidate] = useState<Activity | null>(null);
  const colorPickerRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!renamingId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setRenamingId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [renamingId]);

  return (
    <section className="card">
      <h2>Activities</h2>
      <div className="add-row">
        <input
          placeholder="New activity"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button
          className="btn ghost icon-btn"
          title="Pick color"
          aria-label="Pick activity color"
          onClick={() => colorPickerRef.current?.click()}
        >
          ◉
          <span className="sr-only">Pick color</span>
        </button>
        <input
          ref={colorPickerRef}
          hidden
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
        />
        <button
          className="btn icon-btn"
          title="Add activity"
          aria-label="Add activity"
          onClick={() => {
            if (!name.trim()) return;
            onAdd(name, color);
            onNotify?.("Activity added.", "success");
            setName("");
          }}
        >
          +
          <span className="sr-only">Add</span>
        </button>
      </div>
      <ul className="list">
        {activities.map((activity) => {
          const isRunning = activity.id === runningActivityId;
          const isPaused = activity.id === pausedActivityId && !runningActivityId;
          const canPause = isRunning;
          const canStop = isRunning || isPaused;
          return (
            <li key={activity.id} className={`item ${isRunning ? "running" : ""} ${isPaused ? "paused" : ""}`}>
              <div className="row between">
                <div className="row">
                  <span className="dot" style={{ background: activity.color || "#6b7280" }} />
                  <strong>{activity.name}</strong>
                </div>
                {(isRunning || isPaused) && (
                  <span>{formatDuration(activityElapsedTodayMs.get(activity.id) ?? 0)}</span>
                )}
              </div>
              <div className="row wrap gap">
                <button
                  className="btn sm icon-btn"
                  title={isPaused ? "Resume" : "Start"}
                  aria-label={`${isPaused ? "Resume" : "Start"} ${activity.name}`}
                  onClick={() => (isPaused ? onResume(activity.id) : onStart(activity.id))}
                >
                  {isPaused ? "⏵" : "▶"}
                  <span className="sr-only">{isPaused ? "Resume" : "Start"}</span>
                </button>
                <button
                  className="btn sm ghost icon-btn"
                  title="Pause"
                  aria-label={`Pause ${activity.name}`}
                  disabled={!canPause}
                  onClick={() => onPause()}
                >
                  ⏸
                  <span className="sr-only">Pause</span>
                </button>
                <button
                  className="btn sm ghost icon-btn"
                  title="Stop"
                  aria-label={`Stop ${activity.name}`}
                  disabled={!canStop}
                  onClick={() => onStop()}
                >
                  ⏹
                  <span className="sr-only">Stop</span>
                </button>
                <button
                  className="btn sm ghost icon-btn"
                  title="Restart"
                  aria-label={`Restart ${activity.name}`}
                  onClick={() => onRestart(activity.id)}
                >
                  ↺
                  <span className="sr-only">Restart</span>
                </button>
                <button className="btn sm ghost" onClick={() => setManualActivity(activity)}>
                  Manual Add
                </button>
                <button
                  className="btn sm ghost icon-btn"
                  title="Rename"
                  aria-label={`Rename ${activity.name}`}
                  onClick={() => {
                    setRenamingId(activity.id);
                    setRenameText(activity.name);
                  }}
                >
                  ✎
                  <span className="sr-only">Rename</span>
                </button>
                <button
                  className="btn sm ghost icon-btn"
                  title="Move up"
                  aria-label={`Move ${activity.name} up`}
                  onClick={() => onReorder(activity.id, -1)}
                >
                  ↑
                  <span className="sr-only">Up</span>
                </button>
                <button
                  className="btn sm ghost icon-btn"
                  title="Move down"
                  aria-label={`Move ${activity.name} down`}
                  onClick={() => onReorder(activity.id, 1)}
                >
                  ↓
                  <span className="sr-only">Down</span>
                </button>
                <button
                  className="btn sm danger icon-btn"
                  title="Delete"
                  aria-label={`Delete ${activity.name}`}
                  onClick={() => setDeleteCandidate(activity)}
                >
                  ✕
                  <span className="sr-only">Delete</span>
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {renamingId && (
        <div className="modal-backdrop">
          <div className="modal" role="dialog" aria-modal="true" aria-label="Rename activity">
            <h3>Rename activity</h3>
            <input
              value={renameText}
              onChange={(e) => setRenameText(e.target.value)}
              placeholder="Activity name"
            />
            <div className="row gap">
              <button className="btn ghost" onClick={() => setRenamingId(null)}>
                Cancel
              </button>
              <button
                className="btn"
                onClick={() => {
                  const trimmed = renameText.trim();
                  if (!trimmed) return;
                  onRename(renamingId, trimmed);
                  onNotify?.("Activity renamed.", "success");
                  setRenamingId(null);
                }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
      <ManualEntryDialog
        isOpen={!!manualActivity}
        activityName={manualActivity?.name ?? ""}
        onClose={() => setManualActivity(null)}
        onSave={async (startMs, endMs) => {
          const result = await onManualAdd(manualActivity!.id, startMs, endMs);
          if (!result) onNotify?.("Manual entry saved.", "success");
          return result;
        }}
      />
      <ConfirmDialog
        isOpen={!!deleteCandidate}
        title="Delete activity?"
        description={
          deleteCandidate
            ? `This removes "${deleteCandidate.name}" and all of its entries. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        onCancel={() => setDeleteCandidate(null)}
        onConfirm={() => {
          if (!deleteCandidate) return;
          onDelete(deleteCandidate.id);
          onNotify?.("Activity deleted.", "info");
          setDeleteCandidate(null);
        }}
      />
    </section>
  );
}
