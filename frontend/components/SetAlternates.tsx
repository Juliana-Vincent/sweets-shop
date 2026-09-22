"use client";
import { useEffect } from "react";
import { useAlternates } from "@/lib/alternates-store";
import type { AltHref, Alternates } from "@/lib/alternates";

type Props = {
  alternates: Alternates;
  fallback: AltHref; // where to go if the page doesn't exist in the chosen language
};

export default function SetAlternates({ alternates, fallback }: Props) {
  const set = useAlternates((s) => s.set);

  // Compare by content, so a re-render with equal data doesn't reset anything
  const key = JSON.stringify({ alternates, fallback });

  useEffect(() => {
    const data = JSON.parse(key) as Props;
    set(data.alternates, data.fallback);
    return () => set(null, null);
  }, [key, set]);

  return null;
}