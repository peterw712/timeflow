import { useState } from "react";
import { parseBackupJson } from "./backupService";
import type { BackupData } from "../../domain/types";
import { ConfirmDialog } from "../../components/ConfirmDialog";

interface BackupControlsProps {
  onExport: () => Promise<BackupData>;
  onDownload: (data: BackupData) => void;
  onImport: (data: BackupData, replaceAll: boolean) => Promise<void>;
  onClearSamples: () => Promise<void>;
  onNotify?: (message: string, tone?: "info" | "success" | "error") => void;
}

export function BackupControls({
  onExport,
  onDownload,
  onImport,
  onClearSamples,
  onNotify
}: BackupControlsProps) {
  const [replaceAll, setReplaceAll] = useState(true);
  const [clearOpen, setClearOpen] = useState(false);
  return (
    <section className="card">
      <h2>Backup & Data</h2>
      <p className="muted small">Export/import your complete dataset as readable JSON.</p>
      <div className="row wrap gap">
        <button
          className="btn"
          onClick={async () => {
            const data = await onExport();
            onDownload(data);
            onNotify?.("Backup exported.", "success");
          }}
        >
          Export JSON
        </button>
        <label className="btn ghost">
          Import JSON
          <input
            hidden
            type="file"
            accept="application/json"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const text = await file.text();
              try {
                const data = parseBackupJson(text);
                await onImport(data, replaceAll);
                onNotify?.("Backup imported.", "success");
              } catch (error) {
                onNotify?.(error instanceof Error ? error.message : "Import failed", "error");
              } finally {
                e.currentTarget.value = "";
              }
            }}
          />
        </label>
        <label className="row gap">
          <input
            type="checkbox"
            checked={replaceAll}
            onChange={(e) => setReplaceAll(e.target.checked)}
          />
          Replace all data on import
        </label>
        <button
          className="btn danger"
          onClick={() => setClearOpen(true)}
        >
          Clear all data
        </button>
      </div>
      <ConfirmDialog
        isOpen={clearOpen}
        title="Clear all data?"
        description="This removes all activities and entries from this device."
        confirmLabel="Clear data"
        onCancel={() => setClearOpen(false)}
        onConfirm={async () => {
          await onClearSamples();
          onNotify?.("All local data cleared.", "info");
          setClearOpen(false);
        }}
      />
    </section>
  );
}
