"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { AlertTriangle, ArrowLeft, Loader2, LockKeyhole } from "lucide-react";
import { toast } from "sonner";
import {
  getFirebaseClientAuth,
  isFirebaseClientConfigured,
} from "@/lib/firebase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Wordmark } from "@/components/layout/wordmark";

interface SessionApiErrorPayload {
  ok?: boolean;
  code?: string;
  message?: string;
  error?: string;
}

function mapFirebaseAuthError(err: unknown): string {
  const code =
    typeof err === "object" && err !== null && "code" in err
      ? String((err as { code: unknown }).code)
      : "";

  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
    case "auth/invalid-email":
      return "Incorrect email or password. Please check and try again.";
    case "auth/unauthorized-domain":
      return "This domain is not authorised for sign-in. Please contact the developer.";
    case "auth/too-many-requests":
      return "Too many sign-in attempts. Please wait a few minutes and try again.";
    case "auth/network-request-failed":
      return "Network problem, try again.";
    default:
      if (err instanceof TypeError) {
        return "Network problem, try again.";
      }
      return "Unable to sign in right now. Please try again.";
  }
}

function mapSessionApiError(
  status: number,
  payload: SessionApiErrorPayload | null
): string {
  const code = payload?.code;
  if (code === "NOT_ALLOWED" || status === 403) {
    return "This email is not authorised";
  }
  if (
    code === "ENV_MISSING" ||
    code === "FIREBASE_ADMIN_INIT_FAILED" ||
    status >= 500
  ) {
    return "Server is not configured correctly, please contact the developer";
  }
  if (code === "TOKEN_INVALID" || status === 401) {
    return "Your sign-in session could not be verified. Please try again.";
  }
  return payload?.message || payload?.error || "Sign-in denied.";
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const firebaseConfigured = isFirebaseClientConfigured();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    const auth = getFirebaseClientAuth();
    if (!auth) {
      const msg = "Firebase client environment variables are not configured yet.";
      setErrorMessage(msg);
      toast.error(msg);
      return;
    }

    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const idToken = await cred.user.getIdToken();

      let res: Response;
      try {
        res = await fetch("/api/admin/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken }),
        });
      } catch {
        const msg = "Network problem, try again.";
        setErrorMessage(msg);
        toast.error(msg);
        return;
      }

      let json: SessionApiErrorPayload | null = null;
      try {
        json = (await res.json()) as SessionApiErrorPayload;
      } catch {
        json = null;
      }

      if (!res.ok) {
        const msg = mapSessionApiError(res.status, json);
        setErrorMessage(msg);
        toast.error(msg);
        return;
      }

      toast.success("Signed in to Vedhamya Admin");
      router.push("/admin");
      router.refresh();
    } catch (err) {
      const msg = mapFirebaseAuthError(err);
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-muted/50 px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Wordmark />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Public Site
          </Link>
        </div>

        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <LockKeyhole className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-foreground">
                Admin Dashboard Login
              </h1>
              <p className="text-xs text-muted-foreground">
                Authorized Vedhamya Tours N Travels operators only
              </p>
            </div>
          </div>

          {!firebaseConfigured ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950 space-y-1.5">
              <div className="flex items-center gap-2 font-bold">
                <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
                <span>Firebase Auth Not Configured Yet</span>
              </div>
              <p className="leading-relaxed">
                Public pages are running on local seed JSON fallback. To enable admin
                login, set the Firebase keys and <code>ADMIN_EMAILS</code> in{" "}
                <code>.env.local</code> as described in <code>README.md</code>.
              </p>
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMessage ? (
              <div
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
              >
                {errorMessage}
              </div>
            ) : null}
            <div className="space-y-1.5">
              <label
                htmlFor="admin-email"
                className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Admin Email
              </label>
              <Input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                placeholder="kiran@vedhamyatravels.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Password
              </label>
              <Input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <Button
              type="submit"
              variant="default"
              size="lg"
              className="w-full"
              disabled={loading || !firebaseConfigured}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Sign In to Dashboard</span>
              )}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
