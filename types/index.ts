export type PayloadType =
  | "url"
  | "text"
  | "wifi"
  | "upi"
  | "email"
  | "phone"
  | "vcard";

export type ModuleShape =
  | "square"
  | "rounded"
  | "dot"
  | "halftone"
  | "pixel"
  | "hatch";

export type FinderShape = "square" | "rounded" | "circle";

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

export interface FrameOptions {
  kind:
    | "none"
    | "card"
    | "ticket"
    | "stamp"
    | "counter-card"
    | "table-tent"
    | "sticker";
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
