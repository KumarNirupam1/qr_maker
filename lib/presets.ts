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
}

export const DEFAULT_SETTINGS: StyleSettings = {
  payloadType: "url",
  text: "https://example.com",
  moduleShape: "square",
  finderShape: "square",
  fill: { kind: "solid", colors: ["#141414"] },
  background: { kind: "solid", colors: ["#ffffff"] },
  grain: 0,
  halftoneStrength: 0,
  frame: { kind: "none" },
  quietZone: 4,
  size: 1024,
};

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: "terracotta-riso",
    name: "Terracotta Riso",
    description: "Warm risograph feel",
    moduleShape: "dot",
    finderShape: "rounded",
    fill: { kind: "solid", colors: ["#b5431a"] },
    background: { kind: "solid", colors: ["#f4e6d0"] },
  },
  {
    id: "paper-ink",
    name: "Paper Ink",
    description: "Clean editorial black",
    moduleShape: "rounded",
    finderShape: "square",
    fill: { kind: "solid", colors: ["#141414"] },
    background: { kind: "solid", colors: ["#f4efe6"] },
  },
  {
    id: "himalaya-dusk",
    name: "Himalaya Dusk",
    description: "Cool blue gradient",
    moduleShape: "rounded",
    finderShape: "rounded",
    fill: { kind: "gradient", colors: ["#1b3a8c", "#3e6fd0"], angle: 45 },
    background: { kind: "solid", colors: ["#f6f1e4"] },
  },
  {
    id: "thar-sunset",
    name: "Thar Sunset",
    description: "Desert sunset gradient",
    moduleShape: "dot",
    finderShape: "circle",
    fill: { kind: "gradient", colors: ["#a83210", "#d9601a"], angle: 45 },
    background: { kind: "solid", colors: ["#fff3e0"] },
  },
];

export function getPresetStyle(
  preset: StylePreset,
): Pick<
  StyleSettings,
  "moduleShape" | "finderShape" | "fill" | "background"
> {
  return {
    moduleShape: preset.moduleShape,
    finderShape: preset.finderShape,
    fill: preset.fill,
    background: preset.background,
  };
}
