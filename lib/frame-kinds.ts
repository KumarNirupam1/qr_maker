import type { FrameOptions } from "@/types";

export const FRAME_KIND_OPTIONS = [
  { value: "none", label: "None" },
  { value: "card", label: "Card" },
  { value: "ticket", label: "Ticket" },
  { value: "stamp", label: "Stamp" },
  { value: "counter-card", label: "Counter card" },
  { value: "table-tent", label: "Table tent" },
  { value: "sticker", label: "Sticker" },
] as const satisfies readonly {
  value: FrameOptions["kind"];
  label: string;
}[];

export const FRAME_KINDS: readonly FrameOptions["kind"][] =
  FRAME_KIND_OPTIONS.map((option) => option.value);

export function getFrameKindLabel(kind: FrameOptions["kind"]): string {
  return (
    FRAME_KIND_OPTIONS.find((option) => option.value === kind)?.label ?? kind
  );
}
