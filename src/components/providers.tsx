"use client";

import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      {children}
      <Toaster richColors position="top-center" />
    </MotionConfig>
  );
}
