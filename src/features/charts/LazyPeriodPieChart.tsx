import { Suspense, lazy } from "react";
import type { BreakdownRow } from "../../domain/types";

const PeriodPieChart = lazy(() =>
  import("./PeriodPieChart").then((module) => ({ default: module.PeriodPieChart }))
);

export function LazyPeriodPieChart({ rows }: { rows: BreakdownRow[] }) {
  return (
    <Suspense fallback={<div className="card chart-skeleton">Loading chart...</div>}>
      <PeriodPieChart rows={rows} />
    </Suspense>
  );
}
