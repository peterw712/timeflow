import { useState } from "react";

interface SignupFormProps {
  onSignup: (email: string, password: string) => Promise<void>;
  onShowLogin: () => void;
}

export function SignupForm({ onSignup, onShowLogin }: SignupFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const mismatch = confirm.length > 0 && password !== confirm;

  return (
    <section className="card auth-card">
      <h2>Create account</h2>
      <label>
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>
        Password
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
        />
      </label>
      <label>
        Confirm password
        <input
          type="password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          autoComplete="new-password"
        />
      </label>
      {mismatch && <p className="error">Passwords do not match.</p>}
      <div className="row gap">
        <button
          className="btn"
          disabled={isBusy || mismatch || !email.trim() || password.length < 6}
          onClick={async () => {
            setIsBusy(true);
            try {
              await onSignup(email.trim(), password);
            } finally {
              setIsBusy(false);
            }
          }}
        >
          Sign up
        </button>
        <button className="btn ghost" disabled={isBusy} onClick={onShowLogin}>
          Back to sign in
        </button>
      </div>
    </section>
  );
}
