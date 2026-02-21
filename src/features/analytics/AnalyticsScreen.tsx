import { useState } from "react";
import { format } from "date-fns";
import { formatDuration } from "../../domain/format";
import { buildBreakdown, getPeriodWindow } from "../../domain/periodMath";
import type { Activity, DurationFormat, PeriodKind, TimeEntry } from "../../domain/types";
import { LazyPeriodPieChart } from "../charts/LazyPeriodPieChart";
import { AnalyticsList } from "./AnalyticsList";
import { shiftAnchor } from "./periods";

interface AnalyticsScreenProps {
  nowMs: number;
  activities: Activity[];
  entries: TimeEntry[];
  weekStartsOn: 0 | 1;
}

const labels: Record<PeriodKind, string> = {
  day: "Daily",
  week: "Weekly",
  month: "Monthly",
  year: "Yearly"
};

export function AnalyticsScreen({ nowMs, activities, entries, weekStartsOn }: AnalyticsScreenProps) {
  const [kind, setKind] = useState<PeriodKind>("day");
  const [anchor, setAnchor] = useState(nowMs);
  const [formatMode, setFormatMode] = useState<DurationFormat>("hhmmss");
  const [showPct, setShowPct] = useState(true);
  const periodWindow = getPeriodWindow(kind, anchor, weekStartsOn);
  const breakdown = buildBreakdown({ activities, entries, window: periodWindow, nowMs });
  const nextWindow = getPeriodWindow(kind, shiftAnchor(anchor, kind, 1), weekStartsOn);
  const disableNext = nextWindow.startMs > nowMs;

  const periodTitle =
    kind === "day"
      ? format(new Date(periodWindow.startMs), "EEE, MMM d, yyyy")
      : kind === "week"
        ? `${format(new Date(periodWindow.startMs), "MMM d")} - ${format(
            new Date(periodWindow.endMs - 1),
            "MMM d, yyyy"
          )}`
        : kind === "month"
          ? format(new Date(periodWindow.startMs), "MMMM yyyy")
          : format(new Date(periodWindow.startMs), "yyyy");
  return (
    <div className="stack">
      <section className="card">
        <h2>Analytics</h2>
        <div className="analytics-controls">
          <div className="row wrap gap">
            {(Object.keys(labels) as PeriodKind[]).map((k) => (
              <button
                key={k}
                className={`btn sm ${kind === k ? "" : "ghost"}`}
                onClick={() => setKind(k)}
              >
                {labels[k]}
              </button>
            ))}
          </div>
          <div className="row between">
            <button
              className="btn sm ghost icon-btn"
              title="Previous period"
              aria-label="Previous period"
              onClick={() => setAnchor(shiftAnchor(anchor, kind, -1))}
            >
              ◀
              <span className="sr-only">Previous</span>
            </button>
            <strong>{periodTitle}</strong>
            <button
              className="btn sm ghost icon-btn"
              title="Next period"
              aria-label="Next period"
              disabled={disableNext}
              onClick={() => setAnchor(shiftAnchor(anchor, kind, 1))}
            >
              ▶
              <span className="sr-only">Next</span>
            </button>
          </div>
          <div className="row wrap gap">
            <button className="btn sm ghost" onClick={() => setAnchor(nowMs)}>
              Jump to current period
            </button>
          </div>
        </div>
        <div className="row wrap gap">
          <label className="row gap">
            <input
              type="checkbox"
              checked={formatMode === "ddhhmmss"}
              onChange={(e) => setFormatMode(e.target.checked ? "ddhhmmss" : "hhmmss")}
            />
            Show dd:hh:mm:ss
          </label>
          <label className="row gap">
            <input type="checkbox" checked={showPct} onChange={(e) => setShowPct(e.target.checked)} />
            Show percentages
          </label>
        </div>
        <div className="kpi-row">
          <div className="kpi">
            <span className="muted small">Elapsed</span>
            <strong>{formatDuration(breakdown.elapsedMs, formatMode)}</strong>
          </div>
          <div className="kpi">
            <span className="muted small">Accounted</span>
            <strong>{formatDuration(breakdown.accountedMs, formatMode)}</strong>
          </div>
          <div className="kpi">
            <span className="muted small">Unaccounted</span>
            <strong>{formatDuration(breakdown.unaccountedMs, formatMode)}</strong>
          </div>
        </div>
      </section>
      <LazyPeriodPieChart rows={breakdown.rows} />
      <AnalyticsList rows={breakdown.rows} formatMode={formatMode} showPct={showPct} />
    </div>
  );
}
