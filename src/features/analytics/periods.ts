import { addDays, addMonths, addWeeks, addYears } from "date-fns";
import type { PeriodKind } from "../../domain/types";

export function shiftAnchor(anchorMs: number, kind: PeriodKind, direction: -1 | 1): number {
  const date = new Date(anchorMs);
  if (kind === "day") return addDays(date, direction).getTime();
  if (kind === "week") return addWeeks(date, direction).getTime();
  if (kind === "month") return addMonths(date, direction).getTime();
  return addYears(date, direction).getTime();
}
