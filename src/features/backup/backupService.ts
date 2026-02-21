import type { BackupData } from "../../domain/types";

export function exportJson(data: BackupData): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `timeflow-backup-${new Date().toISOString().slice(0, 19)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseBackupJson(text: string): BackupData {
  const parsed = JSON.parse(text) as Partial<BackupData>;
  if (
    parsed.version !== 1 ||
    !Array.isArray(parsed.activities) ||
    !Array.isArray(parsed.entries) ||
    !parsed.meta
  ) {
    throw new Error("Invalid backup format.");
  }
  return parsed as BackupData;
}
