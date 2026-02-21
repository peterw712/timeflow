import { useState } from "react";

interface LoginFormProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onGoogleLogin: () => Promise<void>;
  onShowSignup: () => void;
  onShowForgot: () => void;
}

export function LoginForm({
  onLogin,
  onGoogleLogin,
  onShowSignup,
  onShowForgot
}: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  return (
    <section className="card auth-card">
      <h2>Sign in</h2>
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
          autoComplete="current-password"
        />
      </label>
      <div className="row gap">
        <button
          className="btn"
          disabled={isBusy || !email.trim() || !password}
          onClick={async () => {
            setIsBusy(true);
            try {
              await onLogin(email.trim(), password);
            } finally {
              setIsBusy(false);
            }
          }}
        >
          Sign in
        </button>
        <button
          className="btn ghost"
          disabled={isBusy}
          onClick={async () => {
            setIsBusy(true);
            try {
              await onGoogleLogin();
            } finally {
              setIsBusy(false);
            }
          }}
        >
          Continue with Google
        </button>
      </div>
      <div className="row wrap gap">
        <button className="btn sm ghost" onClick={onShowForgot}>
          Forgot password
        </button>
        <button className="btn sm ghost" onClick={onShowSignup}>
          Create account
        </button>
      </div>
    </section>
  );
}
