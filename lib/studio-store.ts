"use client";

import { create } from "zustand";

import {
  DEFAULT_SETTINGS,
  getArtisticStylePatch,
  getStylePatch,
  type ArtisticStyleId,
  type QRStyleId,
} from "@/lib/presets";
import type { ArtisticStyle, PayloadType, StyleSettings } from "@/types";

interface StudioState {
  settings: StyleSettings;
  hydrationVersion: number;
  setText: (text: string) => void;
  setPayload: (payloadType: PayloadType, text: string) => void;
  updateSettings: (patch: Partial<StyleSettings>) => void;
  replaceSettings: (settings: StyleSettings) => void;
  applyStyle: (styleId: QRStyleId) => void;
  applyArtisticStyle: (styleId: ArtisticStyle | ArtisticStyleId) => void;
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
  applyStyle: (styleId) =>
    set((state) => ({
      settings: {
        ...state.settings,
        ...getStylePatch(styleId),
        artisticStyle: "none",
      },
    })),
  applyArtisticStyle: (styleId) =>
    set((state) => ({
      settings: {
        ...state.settings,
        ...getArtisticStylePatch(styleId),
      },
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
