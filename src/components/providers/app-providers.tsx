"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { AnchorFocus } from "@/components/providers/anchor-focus";
import { SmoothScroll } from "@/components/providers/smooth-scroll";
import { CustomCursor } from "@/components/ui/custom-cursor";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <AnchorFocus />
      <SmoothScroll />
      {children}
      <CustomCursor />
    </MotionConfig>
  );
}
