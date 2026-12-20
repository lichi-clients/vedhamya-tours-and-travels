"use client";

import { toast } from "sonner";

export const ADMIN_UNAUTHORIZED_EVENT = "vedhamya:admin-unauthorized";

/**
 * Shared client fetch helper for /api/admin/* calls.
 * Always sends same-origin credentials and handles 401/403 expired sessions
 * by alerting the operator and triggering an App Router redirect to /admin/login.
 */
export async function adminFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const res = await fetch(input, {
    credentials: "same-origin",
    ...init,
  });

  if (res.status === 401 || res.status === 403) {
    toast.error("Session expired, please sign in again");
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(ADMIN_UNAUTHORIZED_EVENT));
    }
  }

  return res;
}
