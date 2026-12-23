import { FRAME_COLLECTION, getFrameCollectionDesign } from "@/lib/frame-collection";
import type { ClassicFrameKind, FrameKind } from "@/types";

export const CLASSIC_FRAME_KIND_OPTIONS = [
  { value: "none", label: "None" },
  { value: "card", label: "Card" },
  { value: "ticket", label: "Ticket" },
  { value: "stamp", label: "Stamp" },
  { value: "counter-card", label: "Counter card" },
  { value: "table-tent", label: "Table tent" },
  { value: "sticker", label: "Sticker" },
] as const satisfies readonly {
  value: ClassicFrameKind;
  label: string;
}[];

export const FRAME_KIND_OPTIONS: readonly {
  value: FrameKind;
  label: string;
  collection: boolean;
}[] = [
  ...CLASSIC_FRAME_KIND_OPTIONS.map((option) => ({
    ...option,
    collection: false,
  })),
  ...FRAME_COLLECTION.map((design) => ({
    value: design.id,
    label: design.name,
    collection: true,
  })),
];

export const FRAME_KINDS: readonly FrameKind[] = FRAME_KIND_OPTIONS.map(
  (option) => option.value,
);

export function isCollectionFrameKind(
  kind: FrameKind,
): boolean {
  return getFrameCollectionDesign(kind) !== undefined;
}

export function getFrameKindLabel(kind: FrameKind): string {
  return (
    FRAME_KIND_OPTIONS.find((option) => option.value === kind)?.label ?? kind
  );
}
