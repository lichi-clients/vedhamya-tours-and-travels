import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, timingSafeEqual } from "node:crypto";
import { getAdminAuth } from "@/lib/firebase/admin";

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
  const adminAuth = getAdminAuth();
  if (!adminAuth) {
    throw new Error("Firebase Admin SDK is not configured");
  }
  const decoded = await adminAuth.verifyIdToken(idToken, true);
  if (!decoded.email || !isEmailAllowedAdmin(decoded.email)) {
    throw new Error("Unauthorized: email is not in ADMIN_EMAILS allowlist");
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

export { SESSION_MAX_AGE_SECONDS };
