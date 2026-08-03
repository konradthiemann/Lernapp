"use client";

import { LearningProvider } from "@/lib/store";

export function Providers({ children }: { children: React.ReactNode }) {
  return <LearningProvider>{children}</LearningProvider>;
}
