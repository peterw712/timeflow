import { Suspense, lazy, useEffect, useState } from "react";
import { Toast } from "./components/Toast";
import { BackupControls } from "./features/backup/BackupControls";
import { exportJson } from "./features/backup/backupService";
import { useTimeflowData } from "./state/useTimeflow";
import { AuthGate } from "./features/auth/AuthGate";
import { LocalDataMigrationDialog } from "./features/auth/LocalDataMigrationDialog";

type Tab = "today" | "entries" | "analytics" | "settings";
const TodayScreen = lazy(() =>
  import("./features/today/TodayScreen").then((m) => ({ default: m.TodayScreen }))
);
const EntriesScreen = lazy(() =>
  import("./features/entries/EntriesScreen").then((m) => ({ default: m.EntriesScreen }))
);
const AnalyticsScreen = lazy(() =>
  import("./features/analytics/AnalyticsScreen").then((m) => ({ default: m.AnalyticsScreen }))
);

function AppContent({
  uid,
  userEmail,
  onSignOut
}: {
  uid: string;
  userEmail: string | null;
  onSignOut: () => Promise<void>;
}) {
  const [tab, setTab] = useState<Tab>("today");
  const [toast, setToast] = useState<{
    message: string;
    tone?: "info" | "success" | "error";
  } | null>(null);
  const app = useTimeflowData(uid);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = (message: string, tone: "info" | "success" | "error" = "info") =>
    setToast({ message, tone });

  if (!app.isReady) return <main className="app">Loading...</main>;

  return (
    <main className="app">
      <header className="app-header">
        <h1>Timeflow</h1>
        <p className="muted">Single-active activity tracker with resilient period analytics.</p>
      </header>
      {app.syncError && <section className="card error">Sync issue: {app.syncError}</section>}
      <nav className="tabs">
        <button className={`tab ${tab === "today" ? "active" : ""}`} onClick={() => setTab("today")}>
          Today
        </button>
        <button className={`tab ${tab === "entries" ? "active" : ""}`} onClick={() => setTab("entries")}>
          Entries
        </button>
        <button
          className={`tab ${tab === "analytics" ? "active" : ""}`}
          onClick={() => setTab("analytics")}
        >
          Analytics
        </button>
        <button
          className={`tab ${tab === "settings" ? "active" : ""}`}
          onClick={() => setTab("settings")}
        >
          Settings
        </button>
      </nav>

      <Suspense fallback={<section className="card">Loading view...</section>}>
        {tab === "today" && (
          <TodayScreen
            nowMs={app.nowMs}
            activities={app.activities}
            entries={app.entries}
            runningActivityId={app.meta.runningActivityId}
            pausedActivityId={app.meta.pausedActivityId}
            onStart={app.startActivity}
            onPause={app.pauseActivity}
            onStop={app.stopActivity}
            onResumePaused={app.resumePausedActivity}
            onRestart={app.restartActivity}
            onAddActivity={app.addActivity}
            onRenameActivity={app.renameActivity}
            onReorderActivity={app.reorderActivity}
            onDeleteActivity={app.deleteActivity}
            onManualAdd={app.addManualEntry}
            onNotify={notify}
          />
        )}
        {tab === "entries" && (
          <EntriesScreen
            entries={app.entries}
            activities={app.activities}
            nowMs={app.nowMs}
            onDelete={app.deleteEntry}
            onUpdate={app.updateEntry}
            onNotify={notify}
          />
        )}
        {tab === "analytics" && (
          <AnalyticsScreen
            nowMs={app.nowMs}
            activities={app.activities}
            entries={app.entries}
            weekStartsOn={app.meta.weekStartsOn}
          />
        )}
      </Suspense>
      {tab === "settings" && (
        <div className="stack">
          <BackupControls
            onExport={app.exportBackup}
            onDownload={exportJson}
            onImport={app.importBackup}
            onClearSamples={app.clearSampleData}
            onNotify={notify}
          />
          <section className="card">
            <h2>Analytics settings</h2>
            <label className="row gap">
              <span>Week starts on:</span>
              <select
                value={app.meta.weekStartsOn}
                onChange={(e) => {
                  void app.setWeekStartsOn(Number(e.target.value) as 0 | 1);
                  notify("Week start updated.", "success");
                }}
              >
                <option value={1}>Monday</option>
                <option value={0}>Sunday</option>
              </select>
            </label>
          </section>
          <section className="card">
            <h2>How to use</h2>
            <p>1) Add activities on Today. 2) Start one timer; starting another auto-stops the previous one.</p>
            <p>3) Use Manual Add for exact historical intervals. 4) Edit entries from Entries.</p>
            <p>5) Explore Daily/Weekly/Monthly/Yearly totals in Analytics.</p>
          </section>
          <section className="card">
            <h2>Account</h2>
            <p className="muted small">{userEmail ?? "Signed in"}</p>
            <button
              className="btn ghost"
              onClick={async () => {
                await onSignOut();
              }}
            >
              Sign out
            </button>
          </section>
        </div>
      )}
      {toast && <Toast message={toast.message} tone={toast.tone} onClose={() => setToast(null)} />}
      {app.localMigrationData && (
        <LocalDataMigrationDialog
          data={app.localMigrationData}
          onMerge={() => app.migrateLocalData("merge")}
          onReplace={() => app.migrateLocalData("replace")}
          onSkip={app.dismissLocalMigrationPrompt}
        />
      )}
    </main>
  );
}

export default function App() {
  return (
    <AuthGate>
      {(user, signOutUser) => (
        <AppContent uid={user.uid} userEmail={user.email} onSignOut={signOutUser} />
      )}
    </AuthGate>
  );
}
