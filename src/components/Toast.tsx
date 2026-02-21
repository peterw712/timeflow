interface ToastProps {
  message: string;
  tone?: "info" | "success" | "error";
  onClose: () => void;
}

export function Toast({ message, tone = "info", onClose }: ToastProps) {
  return (
    <div className={`toast ${tone}`}>
      <span>{message}</span>
      <button className="btn sm ghost" onClick={onClose} aria-label="Dismiss message">
        Close
      </button>
    </div>
  );
}
