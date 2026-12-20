import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import {
  FirebaseAdminError,
  requireAdminAuthAsync,
} from "@/lib/firebase/admin";

export type AdminAuthErrorCode =
  | "ENV_MISSING"
  | "FIREBASE_ADMIN_INIT_FAILED"
  | "TOKEN_INVALID"
  | "NOT_ALLOWED";

export class AdminAuthError extends Error {
  readonly code: AdminAuthErrorCode;
  readonly missingEnvVars?: string[];
  readonly moduleName?: string;

  constructor(
    code: AdminAuthErrorCode,
    message: string,
    options?: { missingEnvVars?: string[]; moduleName?: string }
  ) {
    super(message);
    this.name = "AdminAuthError";
    this.code = code;
    this.missingEnvVars = options?.missingEnvVars;
    this.moduleName = options?.moduleName;
  }
}

export const ADMIN_SESSION_COOKIE = "__vedhamya_admin";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 5; // 5 days

export interface AdminSession {
  uid: string;
  email: string;
  exp: number;
}

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 16) return secret;
  // Deterministic fallback when SESSION_SECRET is unset in local dev
  if (process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_PROJECT_ID) {
    return `${process.env.FIREBASE_PROJECT_ID}:${process.env.FIREBASE_PRIVATE_KEY.slice(0, 48)}`;
  }
  return "dev-local-fallback-secret-change-me";
}

export function getAllowedAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isEmailAllowedAdmin(email?: string | null): boolean {
  if (!email) return false;
  const allowlist = getAllowedAdminEmails();
  if (allowlist.length === 0) return false;
  return allowlist.includes(email.trim().toLowerCase());
}

function signPayload(encodedPayload: string): string {
  return createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest("base64url");
}

export function createSignedSessionToken(payload: AdminSession): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(encoded);
  return `${encoded}.${sig}`;
}

export function verifySignedSessionToken(token: string): AdminSession | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;
  const expected = signPayload(encoded);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as AdminSession;
    if (!parsed.email || !parsed.uid || !parsed.exp) return null;
    if (Date.now() > parsed.exp) return null;
    if (!isEmailAllowedAdmin(parsed.email)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function createAdminSessionFromIdToken(idToken: string): Promise<{
  sessionToken: string;
  session: AdminSession;
}> {
  let adminAuth;
  try {
    adminAuth = await requireAdminAuthAsync();
  } catch (error) {
    if (error instanceof FirebaseAdminError) {
      throw new AdminAuthError(error.code, error.message, {
        missingEnvVars: error.missingEnvVars,
        moduleName: error.moduleName,
      });
    }
    throw new AdminAuthError(
      "FIREBASE_ADMIN_INIT_FAILED",
      "Failed to initialize authentication service."
    );
  }

  let decoded;
  try {
    decoded = await adminAuth.verifyIdToken(idToken, true);
  } catch {
    throw new AdminAuthError("TOKEN_INVALID", "Invalid or expired sign-in token.");
  }

  if (getAllowedAdminEmails().length === 0) {
    throw new AdminAuthError(
      "ENV_MISSING",
      "Server admin allowlist is not configured.",
      { missingEnvVars: ["ADMIN_EMAILS"] }
    );
  }

  if (!decoded.email || !isEmailAllowedAdmin(decoded.email)) {
    throw new AdminAuthError(
      "NOT_ALLOWED",
      "This email is not authorised for admin access."
    );
  }

  const session: AdminSession = {
    uid: decoded.uid,
    email: decoded.email.toLowerCase(),
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  };
  return {
    sessionToken: createSignedSessionToken(session),
    session,
  };
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;
  await io();
  return verifySignedSessionToken(token);
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}

export function toAdminErrorResponse(err: unknown): NextResponse {
  if (err instanceof AdminAuthError || err instanceof FirebaseAdminError) {
    if (err.code === "ENV_MISSING") {
      console.error("[admin-api]", {
        code: err.code,
        missingEnvVars: err.missingEnvVars,
      });
      const message = "Server is not configured correctly.";
      return NextResponse.json(
        { ok: false, code: err.code, message, error: message },
        { status: 500 }
      );
    }
    if (err.code === "FIREBASE_ADMIN_INIT_FAILED") {
      console.error("[admin-api]", {
        code: err.code,
        module: err.moduleName,
      });
      const message = "Authentication service failed to initialize.";
      return NextResponse.json(
        { ok: false, code: err.code, message, error: message },
        { status: 500 }
      );
    }
    if (err.code === "NOT_ALLOWED") {
      return NextResponse.json(
        { ok: false, code: err.code, message: err.message, error: err.message },
        { status: 403 }
      );
    }
    return NextResponse.json(
      { ok: false, code: err.code, message: err.message, error: err.message },
      { status: 401 }
    );
  }

  const errorName = err instanceof Error ? err.name : "Error";
  console.error("[admin-api]", { code: "INTERNAL_ERROR", errorName });
  const message = "An unexpected server error occurred. Please try again.";
  return NextResponse.json(
    { ok: false, code: "INTERNAL_ERROR", message, error: message },
    { status: 500 }
  );
}

export { SESSION_MAX_AGE_SECONDS };
