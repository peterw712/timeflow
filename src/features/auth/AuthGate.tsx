import { useEffect, useState } from "react";
import type { User } from "firebase/auth";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut
} from "firebase/auth";
import { firebaseAuth, googleProvider } from "../../lib/firebase";
import { mapAuthError } from "./authErrors";
import { LoginForm } from "./LoginForm";
import { SignupForm } from "./SignupForm";
import { ForgotPasswordForm } from "./ForgotPasswordForm";

type AuthScreen = "login" | "signup" | "forgot";

interface AuthGateProps {
  children: (user: User, signOutUser: () => Promise<void>) => React.ReactNode;
}

export function AuthGate({ children }: AuthGateProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [screen, setScreen] = useState<AuthScreen>("login");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseAuth, (next) => {
      setUser(next);
      setIsLoading(false);
    });
    return unsubscribe;
  }, []);

  const withErrorBoundary = async (action: () => Promise<void>) => {
    setError(null);
    try {
      await action();
    } catch (err) {
      if (typeof err === "object" && err && "code" in err) {
        setError(mapAuthError(String(err.code)));
      } else {
        setError("Unexpected authentication error.");
      }
      throw err;
    }
  };

  if (isLoading) return <main className="app">Checking authentication...</main>;

  if (!user) {
    return (
      <main className="app auth-shell">
        <header className="app-header">
          <h1>Timeflow</h1>
          <p className="muted">Sign in to sync your data across devices.</p>
        </header>
        {error && <section className="card error">{error}</section>}
        {screen === "login" && (
          <LoginForm
            onLogin={(email, password) =>
              withErrorBoundary(() =>
                signInWithEmailAndPassword(firebaseAuth, email, password).then(() => {})
              )
            }
            onGoogleLogin={() =>
              withErrorBoundary(() => signInWithPopup(firebaseAuth, googleProvider).then(() => {}))
            }
            onShowSignup={() => {
              setError(null);
              setScreen("signup");
            }}
            onShowForgot={() => {
              setError(null);
              setScreen("forgot");
            }}
          />
        )}
        {screen === "signup" && (
          <SignupForm
            onSignup={(email, password) =>
              withErrorBoundary(() =>
                createUserWithEmailAndPassword(firebaseAuth, email, password).then(() => {})
              )
            }
            onShowLogin={() => {
              setError(null);
              setScreen("login");
            }}
          />
        )}
        {screen === "forgot" && (
          <ForgotPasswordForm
            onSendReset={(email) =>
              withErrorBoundary(() => sendPasswordResetEmail(firebaseAuth, email))
            }
            onShowLogin={() => {
              setError(null);
              setScreen("login");
            }}
          />
        )}
      </main>
    );
  }

  return <>{children(user, () => signOut(firebaseAuth))}</>;
}
