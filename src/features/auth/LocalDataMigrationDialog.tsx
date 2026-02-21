import type { BackupData } from "../../domain/types";

interface LocalDataMigrationDialogProps {
  data: BackupData;
  onMerge: () => Promise<void>;
  onReplace: () => Promise<void>;
  onSkip: () => Promise<void>;
}

export function LocalDataMigrationDialog({
  data,
  onMerge,
  onReplace,
  onSkip
}: LocalDataMigrationDialogProps) {
  return (
    <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true" aria-label="Migrate local data">
        <h3>Import local data to cloud?</h3>
        <p className="muted">
          Found {data.activities.length} local activities and {data.entries.length} local entries on this
          device.
        </p>
        <p className="muted small">
          Merge keeps existing cloud data and adds local data. Replace clears cloud data first.
        </p>
        <div className="row wrap gap">
          <button className="btn" onClick={() => void onMerge()}>
            Merge local into cloud
          </button>
          <button className="btn danger" onClick={() => void onReplace()}>
            Replace cloud with local
          </button>
          <button className="btn ghost" onClick={() => void onSkip()}>
            Skip
          </button>
        </div>
      </div>
    </div>
  );
}
