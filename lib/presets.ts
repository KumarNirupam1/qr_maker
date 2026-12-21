import type {
  Fill,
  FinderShape,
  ModuleShape,
  StyleSettings,
} from "@/types";

export interface StylePreset {
  id: string;
  name: string;
  description: string;
  moduleShape: ModuleShape;
  finderShape: FinderShape;
  fill: Fill;
  background: Fill;
  grain: number;
  halftoneStrength: number;
}

export const DEFAULT_SETTINGS: StyleSettings = {
  payloadType: "url",
  text: "https://example.com",
  moduleShape: "square",
  finderShape: "square",
  fill: { kind: "solid", colors: ["#141414"] },
  background: { kind: "solid", colors: ["#ffffff"] },
  grain: 0,
  halftoneStrength: 0.6,
  frame: { kind: "none" },
  quietZone: 4,
  size: 1024,
};

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: "terracotta-riso",
    name: "Terracotta Riso",
    description: "Warm risograph halftone",
    moduleShape: "halftone",
    finderShape: "rounded",
    fill: { kind: "solid", colors: ["#8f2e10"] },
    background: { kind: "solid", colors: ["#f4e6d0"] },
    grain: 0.5,
    halftoneStrength: 0.6,
  },
  {
    id: "cobalt-statue",
    name: "Cobalt Statue",
    description: "Bold blue on warm sand",
    moduleShape: "halftone",
    finderShape: "square",
    fill: { kind: "solid", colors: ["#1f3fff"] },
    background: { kind: "solid", colors: ["#f2d98a"] },
    grain: 0.15,
    halftoneStrength: 0.95,
  },
  {
    id: "paper-ink",
    name: "Paper Ink",
    description: "Engraved hatch on paper",
    moduleShape: "hatch",
    finderShape: "square",
    fill: { kind: "solid", colors: ["#141414"] },
    background: { kind: "solid", colors: ["#f4efe6"] },
    grain: 0.25,
    halftoneStrength: 0.5,
  },
  {
    id: "himalaya-dusk",
    name: "Himalaya Dusk",
    description: "Cool blue gradient",
    moduleShape: "rounded",
    finderShape: "rounded",
    fill: { kind: "gradient", colors: ["#1b3a8c", "#3e6fd0"], angle: 45 },
    background: { kind: "solid", colors: ["#f6f1e4"] },
    grain: 0.3,
    halftoneStrength: 0.5,
  },
  {
    id: "thar-sunset",
    name: "Thar Sunset",
    description: "Desert sunset gradient dots",
    moduleShape: "dot",
    finderShape: "circle",
    fill: { kind: "gradient", colors: ["#82240a", "#b03e10"], angle: 45 },
    background: { kind: "solid", colors: ["#fff3e0"] },
    grain: 0,
    halftoneStrength: 0.5,
  },
  {
    id: "pixel-cloud",
    name: "Pixel Cloud",
    description: "Crisp pixel grid in sky blue",
    moduleShape: "pixel",
    finderShape: "square",
    fill: { kind: "gradient", colors: ["#17408f", "#2f6fd6"], angle: 45 },
    background: { kind: "solid", colors: ["#eaf4ff"] },
    grain: 0,
    halftoneStrength: 0.5,
  },
  {
    id: "violet-bloom",
    name: "Violet Bloom",
    description: "Soft dot grid with a violet gradient",
    moduleShape: "dot",
    finderShape: "rounded",
    fill: { kind: "gradient", colors: ["#4c1d95", "#7c3aed"], angle: 45 },
    background: { kind: "solid", colors: ["#faf8ff"] },
    grain: 0,
    halftoneStrength: 0.5,
  },
  {
    id: "mono-pop",
    name: "Mono Pop",
    description: "Ink dots, rounded eyes, zero noise",
    moduleShape: "dot",
    finderShape: "rounded",
    fill: { kind: "solid", colors: ["#18181b"] },
    background: { kind: "solid", colors: ["#ffffff"] },
    grain: 0,
    halftoneStrength: 0.5,
  },
  {
    id: "lagoon-blue",
    name: "Lagoon Blue",
    description: "Bright social-style blue on ice",
    moduleShape: "dot",
    finderShape: "rounded",
    fill: { kind: "gradient", colors: ["#0b3b8c", "#1d5fd6"], angle: 45 },
    background: { kind: "solid", colors: ["#f3f8ff"] },
    grain: 0,
    halftoneStrength: 0.5,
  },
  {
    id: "rose-pop",
    name: "Rose Pop",
    description: "Berry gradient dots for bold cards",
    moduleShape: "dot",
    finderShape: "rounded",
    fill: { kind: "gradient", colors: ["#9f1239", "#c81e4a"], angle: 45 },
    background: { kind: "solid", colors: ["#fff5f8"] },
    grain: 0,
    halftoneStrength: 0.5,
  },
  {
    id: "grove-green",
    name: "Grove Green",
    description: "Fresh forest green with soft eyes",
    moduleShape: "dot",
    finderShape: "rounded",
    fill: { kind: "gradient", colors: ["#14532d", "#166534"], angle: 45 },
    background: { kind: "solid", colors: ["#f4fbf6"] },
    grain: 0,
    halftoneStrength: 0.5,
  },
];

export function getPresetStyle(
  preset: StylePreset,
): Pick<
  StyleSettings,
  | "moduleShape"
  | "finderShape"
  | "fill"
  | "background"
  | "grain"
  | "halftoneStrength"
> {
  return {
    moduleShape: preset.moduleShape,
    finderShape: preset.finderShape,
    fill: preset.fill,
    background: preset.background,
    grain: preset.grain,
    halftoneStrength: preset.halftoneStrength,
  };
}
