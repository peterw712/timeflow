import { Pie, PieChart, ResponsiveContainer, Cell, Tooltip } from "recharts";
import type { BreakdownRow } from "../../domain/types";

export function PeriodPieChart({ rows }: { rows: BreakdownRow[] }) {
  const visible = rows.filter((r) => r.ms > 0);
  return (
    <div className="chart-card">
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie data={visible} dataKey="ms" nameKey="label" innerRadius={55} outerRadius={90}>
            {visible.map((entry) => (
              <Cell key={entry.key} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value: number) => `${Math.round(value / 1000)}s`} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
