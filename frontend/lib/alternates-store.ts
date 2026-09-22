import { create } from "zustand";
import type { AltHref, Alternates } from "./alternates";

type AlternatesState = {
  alternates: Alternates | null;
  fallback: AltHref | null;
  set: (alternates: Alternates | null, fallback: AltHref | null) => void;
};

export const useAlternates = create<AlternatesState>((set) => ({
  alternates: null,
  fallback: null,
  set: (alternates, fallback) => set({ alternates, fallback }),
}));