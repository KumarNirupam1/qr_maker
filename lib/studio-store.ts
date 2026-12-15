"use client";

import { create } from "zustand";

import {
  DEFAULT_SETTINGS,
  getPresetStyle,
  type StylePreset,
} from "@/lib/presets";
import type { PayloadType, StyleSettings } from "@/types";

interface StudioState {
  settings: StyleSettings;
  hydrationVersion: number;
  setText: (text: string) => void;
  setPayload: (payloadType: PayloadType, text: string) => void;
  updateSettings: (patch: Partial<StyleSettings>) => void;
  replaceSettings: (settings: StyleSettings) => void;
  applyPreset: (preset: StylePreset) => void;
  resetStyle: () => void;
}

export const useStudioStore = create<StudioState>((set) => ({
  settings: DEFAULT_SETTINGS,
  hydrationVersion: 0,
  setText: (text) =>
    set((state) => ({ settings: { ...state.settings, text } })),
  setPayload: (payloadType, text) =>
    set((state) => ({
      settings: { ...state.settings, payloadType, text },
    })),
  updateSettings: (patch) =>
    set((state) => ({ settings: { ...state.settings, ...patch } })),
  replaceSettings: (settings) =>
    set((state) => ({
      settings,
      hydrationVersion: state.hydrationVersion + 1,
    })),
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
