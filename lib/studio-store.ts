"use client";

import { create } from "zustand";

import {
  DEFAULT_SETTINGS,
  getPresetStyle,
  type StylePreset,
} from "@/lib/presets";
import type { StyleSettings } from "@/types";

interface StudioState {
  settings: StyleSettings;
  setText: (text: string) => void;
  updateSettings: (patch: Partial<StyleSettings>) => void;
  applyPreset: (preset: StylePreset) => void;
  resetStyle: () => void;
}

export const useStudioStore = create<StudioState>((set) => ({
  settings: DEFAULT_SETTINGS,
  setText: (text) =>
    set((state) => ({ settings: { ...state.settings, text } })),
  updateSettings: (patch) =>
    set((state) => ({ settings: { ...state.settings, ...patch } })),
  applyPreset: (preset) =>
    set((state) => ({
      settings: { ...state.settings, ...getPresetStyle(preset) },
    })),
  resetStyle: () =>
    set((state) => ({
      settings: {
        ...DEFAULT_SETTINGS,
        text: state.settings.text,
        payloadType: state.settings.payloadType,
      },
    })),
}));
