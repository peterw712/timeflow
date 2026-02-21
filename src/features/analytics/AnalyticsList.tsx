import { formatDuration } from "../../domain/format";
import type { BreakdownRow, DurationFormat } from "../../domain/types";

interface AnalyticsListProps {
  rows: BreakdownRow[];
  formatMode: DurationFormat;
  showPct: boolean;
}

export function AnalyticsList({ rows, formatMode, showPct }: AnalyticsListProps) {
  return (
    <div className="card">
      <h3>Breakdown</h3>
      <div className="entries-list">
        {rows.map((row) => (
          <div key={row.key} className="row between item">
            <div className="row">
              <span className="dot" style={{ background: row.color }} />
              <span>{row.label}</span>
            </div>
            <div className="row gap">
              <strong>{formatDuration(row.ms, formatMode)}</strong>
              {showPct && <span className="muted">{(row.pct * 100).toFixed(1)}%</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
