export type PayloadType =
  | "url"
  | "text"
  | "wifi"
  | "upi"
  | "email"
  | "phone"
  | "vcard"
  | "pdf"
  | "file"
  | "multi-url"
  | "socials"
  | "app";

export type ModuleShape =
  | "square"
  | "rounded"
  | "thin"
  | "smooth"
  | "dot"
  | "halftone"
  | "pixel"
  | "hatch"
  | "circuit";

export type FinderShape = "square" | "rounded" | "thin" | "circle";

export type ArtisticStyle = "none" | "circuit" | "ink" | "mosaic";

export interface Fill {
  kind: "solid" | "gradient";
  colors: string[];
  angle?: number;
}

export interface LogoOptions {
  dataUrl: string;
  scale: number;
  padding: number;
  shape: "square" | "circle" | "rounded";
}

export type ClassicFrameKind =
  | "none"
  | "card"
  | "ticket"
  | "stamp"
  | "counter-card"
  | "table-tent"
  | "sticker";

export type FrameCollectionId =
  | "cat-dream"
  | "retro-terminal"
  | "botanical-garden"
  | "cloud-dream"
  | "pastel-gadget"
  | "cafe-corner"
  | "sunny-bloom"
  | "glass-phone"
  | "torii-blossom"
  | "bamboo-zen"
  | "neon-alley"
  | "gold-lattice"
  | "sakura-luck"
  | "matcha-room"
  | "koi-waves"
  | "festival-lanterns"
  | "great-wave";

export type FrameKind = ClassicFrameKind | FrameCollectionId;

export interface FrameOptions {
  kind: FrameKind;
  label?: string;
  labelColor?: string;
}

export interface StyleSettings {
  payloadType: PayloadType;
  text: string;
  moduleShape: ModuleShape;
  finderShape: FinderShape;
  fill: Fill;
  finderFill?: Fill;
  background: Fill;
  grain: number;
  halftoneStrength: number;
  artisticStyle: ArtisticStyle;
  logo?: LogoOptions;
  frame: FrameOptions;
  quietZone: number;
  size: number;
}

export interface ScanResult {
  status: "passed" | "risky" | "failed";
  tests: { name: string; ok: boolean }[];
  contrastRatio: number;
  notes: string[];
}
