import { useState } from "react";

interface ForgotPasswordFormProps {
  onSendReset: (email: string) => Promise<void>;
  onShowLogin: () => void;
}

export function ForgotPasswordForm({ onSendReset, onShowLogin }: ForgotPasswordFormProps) {
  const [email, setEmail] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [sent, setSent] = useState(false);

  return (
    <section className="card auth-card">
      <h2>Reset password</h2>
      <p className="muted">We will email a reset link if this address is registered.</p>
      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      {sent && <p className="muted">Reset email sent. Check your inbox.</p>}
      <div className="row gap">
        <button
          className="btn"
          disabled={isBusy || !email.trim()}
          onClick={async () => {
            setIsBusy(true);
            try {
              await onSendReset(email.trim());
              setSent(true);
            } finally {
              setIsBusy(false);
            }
          }}
        >
          Send reset link
        </button>
        <button className="btn ghost" disabled={isBusy} onClick={onShowLogin}>
          Back to sign in
        </button>
      </div>
    </section>
  );
}
