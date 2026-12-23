import type { FrameCollectionId } from "@/types";

export type FrameLabelStyle = "ribbon" | "pill" | "plaque" | "plain";

export interface FrameCollectionPalette {
  outer: string;
  outerAlt: string;
  panel: string;
  border: string;
  ink: string;
  accent: string;
  accentAlt: string;
  soft: string;
}

export interface FrameCollectionSpacing {
  side: number;
  top: number;
  bottom: number;
}

export interface FrameCollectionDesign {
  id: FrameCollectionId;
  name: string;
  description: string;
  motif: FrameCollectionId;
  defaultLabel: string;
  labelStyle: FrameLabelStyle;
  labelColor: string;
  palette: FrameCollectionPalette;
  spacing: FrameCollectionSpacing;
}

const COLLECTION_SPACING: FrameCollectionSpacing = {
  side: 4.2,
  top: 4.6,
  bottom: 6.2,
};

export const FRAME_COLLECTION: readonly FrameCollectionDesign[] = [
  {
    id: "cat-dream",
    name: "Cat Dream",
    description: "Pastel cat ears, paws, stars, and a ribbon",
    motif: "cat-dream",
    defaultLabel: "SCAN ME",
    labelStyle: "ribbon",
    labelColor: "#7b3f5f",
    palette: {
      outer: "#ffd7e6",
      outerAlt: "#e7d9ff",
      panel: "#fffdfd",
      border: "#b56a9a",
      ink: "#7b3f5f",
      accent: "#ff9eb8",
      accentAlt: "#ffe7a8",
      soft: "#fff1f7",
    },
    spacing: COLLECTION_SPACING,
  },
  {
    id: "retro-terminal",
    name: "Retro Terminal",
    description: "Warm beige computer with a smiling screen",
    motif: "retro-terminal",
    defaultLabel: "HELLO THERE",
    labelStyle: "plaque",
    labelColor: "#4e3f32",
    palette: {
      outer: "#e8dcc4",
      outerAlt: "#d4c4a5",
      panel: "#f8f1df",
      border: "#6d5b49",
      ink: "#4e3f32",
      accent: "#d98f63",
      accentAlt: "#8fb7d6",
      soft: "#f4e8cb",
    },
    spacing: COLLECTION_SPACING,
  },
  {
    id: "botanical-garden",
    name: "Botanical Garden",
    description: "Sage leaves, tiny flowers, and fresh green borders",
    motif: "botanical-garden",
    defaultLabel: "VISIT OUR SPACE",
    labelStyle: "pill",
    labelColor: "#476137",
    palette: {
      outer: "#d8edc4",
      outerAlt: "#b9dba4",
      panel: "#fbfdf4",
      border: "#6f965a",
      ink: "#476137",
      accent: "#f5d36b",
      accentAlt: "#ffffff",
      soft: "#e8f5dc",
    },
    spacing: COLLECTION_SPACING,
  },
  {
    id: "cloud-dream",
    name: "Cloud Dream",
    description: "Lavender clouds, moons, and sleepy stars",
    motif: "cloud-dream",
    defaultLabel: "DREAM & DISCOVER",
    labelStyle: "pill",
    labelColor: "#5c4784",
    palette: {
      outer: "#e9defc",
      outerAlt: "#d8e4ff",
      panel: "#fbf9ff",
      border: "#8c6cc0",
      ink: "#5c4784",
      accent: "#ffe28a",
      accentAlt: "#ffffff",
      soft: "#efe6ff",
    },
    spacing: COLLECTION_SPACING,
  },
  {
    id: "pastel-gadget",
    name: "Pastel Gadget",
    description: "Pink-and-blue handheld device with soft controls",
    motif: "pastel-gadget",
    defaultLabel: "SCAN ME · TAP TO VISIT",
    labelStyle: "pill",
    labelColor: "#5c5574",
    palette: {
      outer: "#ffd9de",
      outerAlt: "#cde9ff",
      panel: "#fffdfd",
      border: "#8b7f9e",
      ink: "#5c5574",
      accent: "#ffb7c4",
      accentAlt: "#a8d8ff",
      soft: "#ffe9ed",
    },
    spacing: COLLECTION_SPACING,
  },
  {
    id: "cafe-corner",
    name: "Cafe Corner",
    description: "Latte cup, coffee beans, leaves, and warm paper",
    motif: "cafe-corner",
    defaultLabel: "VISIT CAFE",
    labelStyle: "ribbon",
    labelColor: "#6d4828",
    palette: {
      outer: "#f6e3cc",
      outerAlt: "#e7c9a4",
      panel: "#fffaf0",
      border: "#a9754d",
      ink: "#6d4828",
      accent: "#b8793f",
      accentAlt: "#9fbd7a",
      soft: "#fbf0dc",
    },
    spacing: COLLECTION_SPACING,
  },
  {
    id: "sunny-bloom",
    name: "Sunny Bloom",
    description: "Smiling star, daisies, and candy-bright corners",
    motif: "sunny-bloom",
    defaultLabel: "SCAN & SMILE",
    labelStyle: "pill",
    labelColor: "#5a4a82",
    palette: {
      outer: "#e9dcff",
      outerAlt: "#d6cbff",
      panel: "#fffef8",
      border: "#a489d8",
      ink: "#5a4a82",
      accent: "#ffe58a",
      accentAlt: "#f6a9bf",
      soft: "#f2ebff",
    },
    spacing: COLLECTION_SPACING,
  },
  {
    id: "glass-phone",
    name: "Glass Phone",
    description: "Frosted phone frame with camera dots and soft edges",
    motif: "glass-phone",
    defaultLabel: "SCAN TO CONNECT",
    labelStyle: "plain",
    labelColor: "#4e5b6b",
    palette: {
      outer: "#e6f0f5",
      outerAlt: "#f5dbe6",
      panel: "#f7fbfc",
      border: "#a9b8c7",
      ink: "#4e5b6b",
      accent: "#8ec5ff",
      accentAlt: "#ffb7d5",
      soft: "#f0f6f8",
    },
    spacing: COLLECTION_SPACING,
  },
  {
    id: "torii-blossom",
    name: "Torii Blossom",
    description: "Red gate, lantern, and cascading cherry blossoms",
    motif: "torii-blossom",
    defaultLabel: "SCAN TO EXPLORE",
    labelStyle: "ribbon",
    labelColor: "#6e2c28",
    palette: {
      outer: "#f4c9c4",
      outerAlt: "#f7dfdc",
      panel: "#fffaf8",
      border: "#8d3a33",
      ink: "#6e2c28",
      accent: "#d94a3c",
      accentAlt: "#ffd0dc",
      soft: "#fff1e2",
    },
    spacing: COLLECTION_SPACING,
  },
  {
    id: "bamboo-zen",
    name: "Bamboo Zen",
    description: "Bamboo stalks, a warm sun, and quiet stones",
    motif: "bamboo-zen",
    defaultLabel: "SCAN FOR CALM",
    labelStyle: "pill",
    labelColor: "#3f4b2e",
    palette: {
      outer: "#dbe6c7",
      outerAlt: "#b7c99b",
      panel: "#f8f8ee",
      border: "#5f7345",
      ink: "#3f4b2e",
      accent: "#7fa25d",
      accentAlt: "#d9b779",
      soft: "#edf2de",
    },
    spacing: COLLECTION_SPACING,
  },
  {
    id: "neon-alley",
    name: "Neon Alley",
    description: "Midnight street glow with magenta and cyan lights",
    motif: "neon-alley",
    defaultLabel: "SCAN THE CITY",
    labelStyle: "pill",
    labelColor: "#fff8ff",
    palette: {
      outer: "#121a32",
      outerAlt: "#1f254a",
      panel: "#f7f7ff",
      border: "#ff4fc3",
      ink: "#f7f7ff",
      accent: "#ff4fc3",
      accentAlt: "#58e6ff",
      soft: "#2a1f4a",
    },
    spacing: COLLECTION_SPACING,
  },
  {
    id: "gold-lattice",
    name: "Gold Lattice",
    description: "Navy lacquer, gold geometry, cranes, and mountains",
    motif: "gold-lattice",
    defaultLabel: "OPEN THE GATE",
    labelStyle: "plaque",
    labelColor: "#f4e5c1",
    palette: {
      outer: "#1e3350",
      outerAlt: "#16263f",
      panel: "#f9f4e8",
      border: "#c8a15d",
      ink: "#f4e5c1",
      accent: "#d4af6a",
      accentAlt: "#f2d38b",
      soft: "#2b4363",
    },
    spacing: COLLECTION_SPACING,
  },
  {
    id: "sakura-luck",
    name: "Sakura Luck",
    description: "Lucky cat, daruma, blossoms, and a paper crane",
    motif: "sakura-luck",
    defaultLabel: "GOOD LUCK",
    labelStyle: "ribbon",
    labelColor: "#7a3d4e",
    palette: {
      outer: "#ffe5e7",
      outerAlt: "#fff1e2",
      panel: "#fffefc",
      border: "#d38b9a",
      ink: "#7a3d4e",
      accent: "#f58fa3",
      accentAlt: "#e6483f",
      soft: "#fff7d9",
    },
    spacing: COLLECTION_SPACING,
  },
  {
    id: "matcha-room",
    name: "Matcha Room",
    description: "Tatami green, tea bowl, bamboo whisk, and matcha",
    motif: "matcha-room",
    defaultLabel: "SCAN FOR TEA",
    labelStyle: "pill",
    labelColor: "#44522e",
    palette: {
      outer: "#cdd9a8",
      outerAlt: "#a7b982",
      panel: "#f6f4df",
      border: "#6e7f48",
      ink: "#44522e",
      accent: "#7a8f4f",
      accentAlt: "#e9e4bd",
      soft: "#e3e8c8",
    },
    spacing: COLLECTION_SPACING,
  },
  {
    id: "koi-waves",
    name: "Koi Waves",
    description: "Blue waves, coral koi, and drifting maple leaves",
    motif: "koi-waves",
    defaultLabel: "FOLLOW THE CURRENT",
    labelStyle: "pill",
    labelColor: "#fffdf7",
    palette: {
      outer: "#1f5d8c",
      outerAlt: "#163f6a",
      panel: "#fffdf7",
      border: "#e7d9ba",
      ink: "#f1e7cf",
      accent: "#e9633a",
      accentAlt: "#f4a07a",
      soft: "#2b6f9d",
    },
    spacing: COLLECTION_SPACING,
  },
  {
    id: "festival-lanterns",
    name: "Festival Lanterns",
    description: "Navy night, paper lanterns, fireworks, and taiko",
    motif: "festival-lanterns",
    defaultLabel: "JOIN THE FEST",
    labelStyle: "plaque",
    labelColor: "#f9e9c9",
    palette: {
      outer: "#1a2748",
      outerAlt: "#2a315e",
      panel: "#fff9ec",
      border: "#d7a156",
      ink: "#f9e9c9",
      accent: "#ff8c3a",
      accentAlt: "#e7493f",
      soft: "#34406f",
    },
    spacing: COLLECTION_SPACING,
  },
  {
    id: "great-wave",
    name: "Great Wave",
    description: "Cream clouds, mountain, crane, and rolling blue waves",
    motif: "great-wave",
    defaultLabel: "RIDE THE WAVE",
    labelStyle: "plain",
    labelColor: "#2f4056",
    palette: {
      outer: "#f1e9d7",
      outerAlt: "#d8d1bc",
      panel: "#fffdf8",
      border: "#243f58",
      ink: "#2f4056",
      accent: "#226c9b",
      accentAlt: "#d5b46e",
      soft: "#e8dfc7",
    },
    spacing: COLLECTION_SPACING,
  },
];

const FRAME_COLLECTION_BY_ID = new Map<FrameCollectionId, FrameCollectionDesign>(
  FRAME_COLLECTION.map((design) => [design.id, design]),
);

export function getFrameCollectionDesign(
  kind: string,
): FrameCollectionDesign | undefined {
  return FRAME_COLLECTION_BY_ID.get(kind as FrameCollectionId);
}

export function isFrameCollectionId(kind: string): kind is FrameCollectionId {
  return FRAME_COLLECTION_BY_ID.has(kind as FrameCollectionId);
}
