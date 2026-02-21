import type { DurationFormat } from "./types";

const pad2 = (n: number) => n.toString().padStart(2, "0");

export function formatDuration(ms: number, mode: DurationFormat = "hhmmss"): string {
  const safe = Math.max(0, Math.floor(ms / 1000));
  const seconds = safe % 60;
  const minutes = Math.floor(safe / 60) % 60;
  const totalHours = Math.floor(safe / 3600);
  if (mode === "ddhhmmss") {
    const days = Math.floor(totalHours / 24);
    const hours = totalHours % 24;
    return `${pad2(days)}:${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
  }
  return `${pad2(totalHours)}:${pad2(minutes)}:${pad2(seconds)}`;
}

export function toDateTimeLocalInput(ms: number): string {
  const d = new Date(ms);
  const yyyy = d.getFullYear();
  const mm = pad2(d.getMonth() + 1);
  const dd = pad2(d.getDate());
  const hh = pad2(d.getHours());
  const min = pad2(d.getMinutes());
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}

export function fromDateTimeLocalInput(value: string): number {
  return new Date(value).getTime();
}
