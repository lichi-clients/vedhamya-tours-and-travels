"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Admin workspace error:", error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full rounded-2xl border border-border bg-card p-7 text-center space-y-4 shadow-sm">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-foreground">
            Unable to load admin data
          </h2>
          <p className="text-sm text-muted-foreground">
            {error.message ||
              "The database request timed out or your session expired. Please retry."}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2.5 pt-2">
          <Button type="button" variant="default" onClick={() => reset()}>
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
          <Button asChild variant="outline">
            <Link href="/admin/login">Sign In Again</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
