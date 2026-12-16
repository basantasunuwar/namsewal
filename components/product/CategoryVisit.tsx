"use client";

import { useEffect } from "react";
import { useAchievements } from "@/lib/store/achievements";

/** Records a category visit for the Explorer / Cherry Picker badges. */
export default function CategoryVisit({ slug }: { slug: string }) {
  const visit = useAchievements((s) => s.visitCategory);
  useEffect(() => {
    const id = window.setTimeout(() => visit(slug), 1200);
    return () => window.clearTimeout(id);
  }, [slug, visit]);
  return null;
}
