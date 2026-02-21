import { formatDuration } from "../../domain/format";

interface TodaySummaryProps {
  elapsedMs: number;
  accountedMs: number;
  unaccountedMs: number;
  runningName?: string;
  pausedName?: string;
  onResumePaused?: () => void;
}

export function TodaySummary({
  elapsedMs,
  accountedMs,
  unaccountedMs,
  runningName,
  pausedName,
  onResumePaused
}: TodaySummaryProps) {
  return (
    <section className="card">
      <h2>Today Summary</h2>
      <div className="grid summary-grid">
        <div>
          <div className="muted">Elapsed</div>
          <strong>{formatDuration(elapsedMs)}</strong>
        </div>
        <div>
          <div className="muted">Accounted</div>
          <strong>{formatDuration(accountedMs)}</strong>
        </div>
        <div>
          <div className="muted">Unaccounted</div>
          <strong>{formatDuration(unaccountedMs)}</strong>
        </div>
        <div>
          <div className="muted">Running</div>
          <strong>{runningName ?? "None"}</strong>
        </div>
      </div>
      {!runningName && pausedName && onResumePaused && (
        <div className="row gap resume-strip">
          <span className="muted">Paused: {pausedName}</span>
          <button className="btn sm icon-btn" onClick={onResumePaused} aria-label={`Resume ${pausedName}`}>
            ⏵
            <span className="sr-only">Resume</span>
          </button>
        </div>
      )}
    </section>
  );
}
