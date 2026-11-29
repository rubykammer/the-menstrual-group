"use client";

import { useEffect } from "react";
import { clearBag } from "@/lib/bag";

/** The order went through, so empty the bag. */
export function ClearBag() {
  useEffect(() => {
    clearBag();
  }, []);
  return null;
}
