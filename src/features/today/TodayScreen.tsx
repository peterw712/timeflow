import { buildBreakdown, getPeriodWindow, overlapMs } from "../../domain/periodMath";
import type { Activity, TimeEntry } from "../../domain/types";
import { ActivityList } from "./ActivityList";
import { TodaySummary } from "./TodaySummary";
import { LazyPeriodPieChart } from "../charts/LazyPeriodPieChart";

interface TodayScreenProps {
  nowMs: number;
  activities: Activity[];
  entries: TimeEntry[];
  runningActivityId: string | null;
  pausedActivityId: string | null;
  onStart: (id: string) => void;
  onPause: () => void;
  onStop: () => void;
  onResumePaused: () => void;
  onRestart: (id: string) => void;
  onAddActivity: (name: string, color?: string) => void;
  onRenameActivity: (id: string, name: string) => void;
  onReorderActivity: (id: string, direction: -1 | 1) => void;
  onDeleteActivity: (id: string) => void;
  onManualAdd: (id: string, startMs: number, endMs: number) => Promise<string | null>;
  onNotify?: (message: string, tone?: "info" | "success" | "error") => void;
}

export function TodayScreen(props: TodayScreenProps) {
  const {
    nowMs,
    activities,
    entries,
    runningActivityId,
    pausedActivityId,
    onStart,
    onPause,
    onStop,
    onResumePaused,
    onRestart,
    onAddActivity,
    onRenameActivity,
    onReorderActivity,
    onDeleteActivity,
    onManualAdd,
    onNotify
  } = props;
  const todayWindow = getPeriodWindow("day", nowMs);
  const breakdown = buildBreakdown({ activities, entries, window: todayWindow, nowMs });
  const activityElapsedTodayMs = new Map<string, number>();
  const elapsedEndMs = todayWindow.startMs + breakdown.elapsedMs;
  for (const activity of activities) activityElapsedTodayMs.set(activity.id, 0);
  for (const entry of entries) {
    const ms = overlapMs(
      entry.startMs,
      entry.endMs,
      todayWindow.startMs,
      elapsedEndMs,
      nowMs
    );
    if (ms > 0) {
      activityElapsedTodayMs.set(
        entry.activityId,
        (activityElapsedTodayMs.get(entry.activityId) ?? 0) + ms
      );
    }
  }
  const runningName = activities.find((a) => a.id === runningActivityId)?.name;
  const pausedName = activities.find((a) => a.id === pausedActivityId)?.name;

  return (
    <div className="stack">
      <TodaySummary
        elapsedMs={breakdown.elapsedMs}
        accountedMs={breakdown.accountedMs}
        unaccountedMs={breakdown.unaccountedMs}
        runningName={runningName}
        pausedName={pausedName}
        onResumePaused={onResumePaused}
      />
      <LazyPeriodPieChart rows={breakdown.rows} />
      <ActivityList
        activities={activities}
        runningActivityId={runningActivityId}
        pausedActivityId={pausedActivityId}
        activityElapsedTodayMs={activityElapsedTodayMs}
        onStart={onStart}
        onPause={onPause}
        onStop={onStop}
        onResume={onStart}
        onRestart={onRestart}
        onAdd={onAddActivity}
        onRename={onRenameActivity}
        onReorder={onReorderActivity}
        onDelete={onDeleteActivity}
        onManualAdd={onManualAdd}
        onNotify={onNotify}
      />
    </div>
  );
}
