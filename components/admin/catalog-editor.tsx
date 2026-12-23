"use client";

import { useCallback, useId, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  Save,
  Send,
} from "lucide-react";

import {
  archiveCatalogEntryAction,
  publishCatalogEntryAction,
  rollbackCatalogEntryAction,
  saveCatalogDraftAction,
} from "@/app/admin/actions";
import {
  CatalogScanPreview,
  type CatalogScanUpdate,
} from "@/components/admin/catalog-scan-preview";
import { CatalogStatusBadge } from "@/components/admin/catalog-status-badge";
import { ScanBadge } from "@/components/studio/scan-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CATALOG_TEMPLATES, CATALOG_USE_CASES, requireUseCase } from "@/lib/catalog";
import {
  FRAME_COLLECTION,
  getFrameCollectionDesign,
} from "@/lib/frame-collection";
import { CLASSIC_FRAME_KIND_OPTIONS } from "@/lib/frame-kinds";
import { STYLE_PRESETS } from "@/lib/presets";
import { buildUpiPayload, buildWifiPayload } from "@/lib/payload";
import {
  buildCatalogSettings,
  CATALOG_KINDS,
  CATALOG_KIND_LABELS,
  CATALOG_PAYLOAD_TYPES,
  getDefaultVisualForPreset,
  snapshotToCatalogInput,
  validateCatalogInput,
  type CatalogInput,
  type CatalogKind,
  type CatalogStatus,
  type CatalogVersionSnapshot,
  type PublishEvidence,
  type PublishEvidenceDraft,
} from "@/lib/admin/catalog-schema";
import { cn } from "@/lib/utils";
import type { FinderShape, ModuleShape, PayloadType, ScanResult } from "@/types";

export interface CatalogEditorInitial {
  id: string;
  status: CatalogStatus;
  input: CatalogInput;
  createdAt: string;
  updatedAt: string;
}

export interface CatalogEditorVersion {
  id: string;
  version: number;
  snapshot: CatalogVersionSnapshot;
  scanEvidence: PublishEvidence;
  actorEmail: string;
  createdAt: string;
}

interface CatalogEditorProps {
  initial: CatalogEditorInitial | null;
  versions: CatalogEditorVersion[];
}

interface FormState {
  kind: CatalogKind;
  slug: string;
  title: string;
  description: string;
  category: string;
  sortOrder: string;
  builtInTemplateId: string;
  useCase: string;
  badge: string;
  priority: boolean;
  note: string;
  basePresetId: string;
  payloadType: PayloadType;
  samplePayload: string;
  frameKind: string;
  frameLabel: string;
  requiresLogo: boolean;
  previewSize: string;
  moduleShape: ModuleShape;
  finderShape: FinderShape;
  fillColors: string;
  backgroundColors: string;
  grain: string;
  halftoneStrength: string;
}

interface FeedbackState {
  kind: "success" | "error";
  message: string;
  details?: string[];
}

const MODULE_SHAPE_OPTIONS: { value: ModuleShape; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "rounded", label: "Rounded" },
  { value: "dot", label: "Dot" },
  { value: "halftone", label: "Halftone" },
  { value: "pixel", label: "Pixel" },
  { value: "hatch", label: "Hatch" },
  { value: "circuit", label: "Circuit" },
];

const FINDER_SHAPE_OPTIONS: { value: FinderShape; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "rounded", label: "Rounded" },
  { value: "circle", label: "Circle" },
];

const PAYLOAD_LABELS: Record<PayloadType, string> = {
  url: "URL",
  text: "Text",
  wifi: "Wi-Fi",
  upi: "UPI",
  email: "Email",
  phone: "Phone",
  vcard: "vCard",
};

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60";

const TEXTAREA_CLASS =
  "min-h-24 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm leading-relaxed outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60";

function createDemoPayload(type: PayloadType): string {
  switch (type) {
    case "url":
      return "https://example.com";
    case "text":
      return "Scan to open QR Studio";
    case "wifi": {
      const payload = buildWifiPayload({
        ssid: "Studio Guest",
        password: "guest-demo-2026",
        encryption: "WPA",
        hidden: false,
      });
      return payload.ok ? payload.value : "WIFI:T:WPA;S:Studio Guest;P:guest-demo-2026;;";
    }
    case "upi": {
      const payload = buildUpiPayload({
        pa: "demo@okaxis",
        pn: "Demo Store",
        tn: "Counter payment",
      });
      return payload.ok ? payload.value : "upi://pay?pa=demo@okaxis&pn=Demo%20Store&tn=Counter%20payment";
    }
    case "email":
      return "mailto:hello@example.com";
    case "phone":
      return "tel:+919876543210";
    case "vcard":
      return "BEGIN:VCARD\nVERSION:3.0\nFN:Demo Store\nEND:VCARD";
  }
}

function parseFillInput(raw: string): {
  kind: "solid" | "gradient";
  colors: string[];
  angle?: number;
} {
  const colors = raw
    .split(/[,\s]+/)
    .map((value) => value.trim())
    .filter(Boolean);
  if (colors.length <= 1) {
    return { kind: "solid", colors };
  }
  return { kind: "gradient", colors, angle: 45 };
}

function toCandidate(form: FormState): Record<string, unknown> {
  const frameKind = form.frameKind;
  const frameLabel = form.frameLabel.trim();
  const builtInTemplateId =
    form.kind === "preset" || !form.builtInTemplateId
      ? null
      : form.builtInTemplateId;
  const useCase =
    form.kind === "preset" || !form.useCase ? null : form.useCase;

  return {
    kind: form.kind,
    slug: form.slug,
    title: form.title,
    description: form.description,
    category: form.category,
    sortOrder: Number(form.sortOrder),
    definition: {
      schemaVersion: 1,
      builtInTemplateId,
      useCase,
      badge: form.badge,
      priority: form.priority,
      note: form.note,
      basePresetId: form.basePresetId,
      payloadType: form.payloadType,
      samplePayload: form.samplePayload,
      frame: {
        kind: frameKind,
        ...(frameKind !== "none" && frameLabel ? { label: frameLabel } : {}),
      },
      requiresLogo: form.requiresLogo,
      previewSize: Number(form.previewSize),
      visual: {
        moduleShape: form.moduleShape,
        finderShape: form.finderShape,
        fill: parseFillInput(form.fillColors),
        background: parseFillInput(form.backgroundColors),
        grain: Number(form.grain),
        halftoneStrength: Number(form.halftoneStrength),
      },
    },
  };
}

function fromInput(input: CatalogInput): FormState {
  const { definition } = input;
  return {
    kind: input.kind,
    slug: input.slug,
    title: input.title,
    description: input.description,
    category: input.category,
    sortOrder: String(input.sortOrder),
    builtInTemplateId: definition.builtInTemplateId ?? "",
    useCase: definition.useCase ?? "",
    badge: definition.badge,
    priority: definition.priority,
    note: definition.note,
    basePresetId: definition.basePresetId,
    payloadType: definition.payloadType,
    samplePayload: definition.samplePayload,
    frameKind: definition.frame.kind,
    frameLabel: definition.frame.label ?? "",
    requiresLogo: definition.requiresLogo,
    previewSize: String(definition.previewSize),
    moduleShape: definition.visual.moduleShape,
    finderShape: definition.visual.finderShape,
    fillColors: definition.visual.fill.colors.join(", "),
    backgroundColors: definition.visual.background.colors.join(", "),
    grain: String(definition.visual.grain),
    halftoneStrength: String(definition.visual.halftoneStrength),
  };
}

function createBlankForm(): FormState {
  const visual = getDefaultVisualForPreset("paper-ink");
  return {
    kind: "template",
    slug: "",
    title: "",
    description: "",
    category: "",
    sortOrder: "0",
    builtInTemplateId: "",
    useCase: "",
    badge: "",
    priority: false,
    note: "",
    basePresetId: "paper-ink",
    payloadType: "url",
    samplePayload: createDemoPayload("url"),
    frameKind: "none",
    frameLabel: "",
    requiresLogo: false,
    previewSize: "560",
    moduleShape: visual.moduleShape,
    finderShape: visual.finderShape,
    fillColors: visual.fill.colors.join(", "),
    backgroundColors: visual.background.colors.join(", "),
    grain: String(visual.grain),
    halftoneStrength: String(visual.halftoneStrength),
  };
}

function formatUtcTimestamp(value: string): string {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export function CatalogEditor({ initial, versions }: CatalogEditorProps) {
  const router = useRouter();
  const fieldPrefix = useId();
  const [form, setForm] = useState<FormState>(() =>
    initial ? fromInput(initial.input) : createBlankForm(),
  );
  const [entryId, setEntryId] = useState(initial?.id ?? null);
  const [status, setStatus] = useState<CatalogStatus>(initial?.status ?? "draft");
  const [busy, setBusy] = useState<
    "save" | "publish" | "archive" | "rollback" | null
  >(null);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [scanState, setScanState] = useState<{
    fingerprint: string;
    isChecking: boolean;
    result: ScanResult | null;
    evidence: PublishEvidenceDraft | null;
    error: string | null;
  }>({
    fingerprint: "",
    isChecking: false,
    result: null,
    evidence: null,
    error: null,
  });

  const handleScanUpdate = useCallback((update: CatalogScanUpdate) => {
    setScanState(update);
  }, []);

  const candidate = useMemo(() => toCandidate(form), [form]);
  const validation = useMemo(() => validateCatalogInput(candidate), [candidate]);
  const normalized = validation.ok ? validation.value : null;
  const fingerprint = normalized ? JSON.stringify(normalized) : null;
  const settings = useMemo(
    () => (normalized ? buildCatalogSettings(normalized.definition) : null),
    [normalized],
  );

  const scanIsCurrent =
    fingerprint !== null &&
    scanState.fingerprint === fingerprint &&
    !scanState.isChecking;
  const canPublish = Boolean(
    normalized &&
      scanIsCurrent &&
      scanState.result?.status === "passed" &&
      scanState.evidence?.status === "passed",
  );
  const errors = validation.ok ? [] : validation.errors;
  const idFor = (name: string) => `${fieldPrefix}-${name}`;

  function patchForm(patch: Partial<FormState>) {
    setForm((previous) => ({ ...previous, ...patch }));
    setFeedback(null);
  }

  function handleBuiltInChange(templateId: string) {
    if (!templateId) {
      patchForm({ builtInTemplateId: "" });
      return;
    }
    const template = CATALOG_TEMPLATES.find((candidate) => candidate.id === templateId);
    if (!template) return;
    const useCase = requireUseCase(template.useCase);
    const visual = getDefaultVisualForPreset(template.presetId);
    const templateIndex = CATALOG_TEMPLATES.findIndex(
      (candidate) => candidate.id === templateId,
    );
    patchForm({
      kind: "template",
      builtInTemplateId: template.id,
      slug: template.id,
      title: template.name,
      description: template.description,
      category: useCase.filterLabel,
      sortOrder: String(templateIndex * 10),
      useCase: template.useCase,
      badge: template.badge,
      priority: template.priority,
      note: template.note,
      basePresetId: template.presetId,
      payloadType: template.payloadType,
      samplePayload: template.text,
      frameKind: template.frame.kind,
      frameLabel: template.frame.label ?? "",
      requiresLogo: Boolean(template.requiresLogo),
      previewSize: String(template.previewSize ?? 560),
      moduleShape: visual.moduleShape,
      finderShape: visual.finderShape,
      fillColors: visual.fill.colors.join(", "),
      backgroundColors: visual.background.colors.join(", "),
      grain: String(visual.grain),
      halftoneStrength: String(visual.halftoneStrength),
    });
  }

  function handleBasePresetChange(presetId: string) {
    const visual = getDefaultVisualForPreset(presetId);
    patchForm({
      basePresetId: presetId,
      moduleShape: visual.moduleShape,
      finderShape: visual.finderShape,
      fillColors: visual.fill.colors.join(", "),
      backgroundColors: visual.background.colors.join(", "),
      grain: String(visual.grain),
      halftoneStrength: String(visual.halftoneStrength),
    });
  }

  async function handleSaveDraft() {
    if (!normalized || busy) return;
    setBusy("save");
    setFeedback(null);
    try {
      const result = await saveCatalogDraftAction(entryId, normalized);
      if (!result.ok) {
        setFeedback({
          kind: "error",
          message: result.error,
          details: result.errors,
        });
        return;
      }
      setStatus(result.status);
      if (!entryId) {
        setEntryId(result.entryId);
        router.replace(`/admin/catalog/${result.entryId}`);
        return;
      }
      setFeedback({
        kind: "success",
        message:
          result.status === "published"
            ? "Draft saved. The live published snapshot stays unchanged until you publish again."
            : "Draft saved.",
      });
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  async function handlePublish() {
    if (!normalized || !canPublish || !scanState.evidence || busy) return;
    setBusy("publish");
    setFeedback(null);
    try {
      const result = await publishCatalogEntryAction(
        entryId,
        normalized,
        scanState.evidence,
      );
      if (!result.ok) {
        setFeedback({
          kind: "error",
          message: result.error,
          details: result.errors,
        });
        return;
      }
      setStatus("published");
      if (!entryId) {
        setEntryId(result.entryId);
        router.replace(`/admin/catalog/${result.entryId}`);
        return;
      }
      setFeedback({
        kind: "success",
        message: `Published version ${result.version ?? ""}. The public catalog now serves this snapshot.`,
      });
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  async function handleArchive() {
    if (!entryId || busy) return;
    const confirmed = window.confirm(
      "Archive this catalog entry? It will be removed from public listings. Existing downloaded QR codes are not affected.",
    );
    if (!confirmed) return;
    setBusy("archive");
    setFeedback(null);
    try {
      const result = await archiveCatalogEntryAction(entryId);
      if (!result.ok) {
        setFeedback({ kind: "error", message: result.error });
        return;
      }
      setStatus("archived");
      setFeedback({
        kind: "success",
        message: "Archived and removed from public listings.",
      });
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  async function handleRollback(version: CatalogEditorVersion) {
    if (!entryId || busy) return;
    const confirmed = window.confirm(
      `Restore version ${version.version} as a new published version?`,
    );
    if (!confirmed) return;
    setBusy("rollback");
    setFeedback(null);
    try {
      const result = await rollbackCatalogEntryAction(entryId, version.id);
      if (!result.ok) {
        setFeedback({ kind: "error", message: result.error });
        return;
      }
      setStatus("published");
      setForm(fromInput(snapshotToCatalogInput(version.snapshot)));
      setFeedback({
        kind: "success",
        message: `Restored version ${version.version} as version ${result.version ?? ""}.`,
      });
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  const notesForScan = scanIsCurrent ? scanState.result : null;
  const scanError = scanIsCurrent ? scanState.error : null;
  const isChecking = scanIsCurrent && scanState.isChecking;

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <Link
            href="/admin/catalog"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to catalog
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {entryId ? form.title || "Edit catalog entry" : "New catalog entry"}
            </h1>
            <CatalogStatusBadge status={status} />
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Edit only QR Studio-owned catalog metadata and structured style
            values. Never paste a customer payload, logo, or Wi-Fi password.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div className="grid gap-6">
          {errors.length > 0 ? (
            <div
              role="alert"
              className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4 text-sm"
            >
              <p className="flex items-center gap-2 font-medium text-destructive">
                <AlertTriangle className="size-4" aria-hidden="true" />
                Fix these fields before saving or publishing
              </p>
              <ul className="mt-2 grid gap-1 pl-6 text-xs leading-relaxed text-muted-foreground">
                {errors.slice(0, 8).map((error) => (
                  <li key={error} className="list-disc">
                    {error}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <fieldset disabled={busy !== null} className="grid gap-6 border-0 p-0">
            <section className="grid gap-4 rounded-2xl border border-border bg-card p-5">
              <div>
                <h2 className="text-base font-semibold tracking-tight">Identity</h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Stable catalog fields. Published edits do not go live until
                  you publish a new scanned version.
                </p>
              </div>

              {!entryId ? (
                <div className="grid gap-2">
                  <label htmlFor={idFor("builtin")} className="text-sm font-medium">
                    Start from built-in template (optional)
                  </label>
                  <select
                    id={idFor("builtin")}
                    value={form.builtInTemplateId}
                    onChange={(event) => handleBuiltInChange(event.target.value)}
                    className={FIELD_CLASS}
                  >
                    <option value="">Custom entry</option>
                    {CATALOG_TEMPLATES.map((template) => (
                      <option key={template.id} value={template.id}>
                        {template.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <label htmlFor={idFor("kind")} className="text-sm font-medium">
                    Kind
                  </label>
                  <select
                    id={idFor("kind")}
                    value={form.kind}
                    onChange={(event) => {
                      const kind = event.target.value as CatalogKind;
                      patchForm({
                        kind,
                        ...(kind === "preset"
                          ? { useCase: "", builtInTemplateId: "" }
                          : {}),
                      });
                    }}
                    className={FIELD_CLASS}
                  >
                    {CATALOG_KINDS.map((kind) => (
                      <option key={kind} value={kind}>
                        {CATALOG_KIND_LABELS[kind]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-2">
                  <label htmlFor={idFor("slug")} className="text-sm font-medium">
                    Slug
                  </label>
                  <Input
                    id={idFor("slug")}
                    value={form.slug}
                    onChange={(event) => patchForm({ slug: event.target.value })}
                    placeholder="restaurant-menu-tent"
                    className="h-10 font-mono text-xs"
                  />
                </div>

                <div className="grid gap-2 sm:col-span-2">
                  <label htmlFor={idFor("title")} className="text-sm font-medium">
                    Title
                  </label>
                  <Input
                    id={idFor("title")}
                    value={form.title}
                    onChange={(event) => patchForm({ title: event.target.value })}
                    placeholder="Restaurant Menu Table Tent"
                    className="h-10"
                  />
                </div>

                <div className="grid gap-2 sm:col-span-2">
                  <label htmlFor={idFor("description")} className="text-sm font-medium">
                    Description
                  </label>
                  <textarea
                    id={idFor("description")}
                    value={form.description}
                    onChange={(event) =>
                      patchForm({ description: event.target.value })
                    }
                    placeholder="Describe the layout and when to use it."
                    maxLength={360}
                    className={TEXTAREA_CLASS}
                  />
                </div>

                <div className="grid gap-2">
                  <label htmlFor={idFor("category")} className="text-sm font-medium">
                    Category
                  </label>
                  <Input
                    id={idFor("category")}
                    value={form.category}
                    onChange={(event) =>
                      patchForm({ category: event.target.value })
                    }
                    placeholder="Restaurant menu"
                    className="h-10"
                  />
                </div>

                <div className="grid gap-2">
                  <label htmlFor={idFor("sort")} className="text-sm font-medium">
                    Sort order
                  </label>
                  <Input
                    id={idFor("sort")}
                    type="number"
                    value={form.sortOrder}
                    onChange={(event) =>
                      patchForm({ sortOrder: event.target.value })
                    }
                    className="h-10"
                  />
                </div>

                {form.kind !== "preset" ? (
                  <div className="grid gap-2">
                    <label htmlFor={idFor("usecase")} className="text-sm font-medium">
                      Use case {form.kind === "template" ? "" : "(optional)"}
                    </label>
                    <select
                      id={idFor("usecase")}
                      value={form.useCase}
                      onChange={(event) =>
                        patchForm({ useCase: event.target.value })
                      }
                      className={FIELD_CLASS}
                    >
                      <option value="">None</option>
                      {CATALOG_USE_CASES.map((useCase) => (
                        <option key={useCase.id} value={useCase.id}>
                          {useCase.name}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div className="grid gap-2">
                    <span className="text-sm font-medium">Use case</span>
                    <p className="rounded-lg border border-dashed border-border px-3 py-2.5 text-xs text-muted-foreground">
                      Style presets do not belong to a single use case.
                    </p>
                  </div>
                )}

                <div className="grid gap-2">
                  <label htmlFor={idFor("builtinmap")} className="text-sm font-medium">
                    Built-in template mapping
                  </label>
                  {form.kind === "preset" ? (
                    <p className="rounded-lg border border-dashed border-border px-3 py-2.5 text-xs text-muted-foreground">
                      Not available for presets. Use a built-in preset slug
                      (for example paper-ink) to override one, or a new slug to
                      add a studio preset.
                    </p>
                  ) : (
                    <select
                      id={idFor("builtinmap")}
                      value={form.builtInTemplateId}
                      onChange={(event) =>
                        patchForm({ builtInTemplateId: event.target.value })
                      }
                      className={FIELD_CLASS}
                    >
                      <option value="">None / custom listing</option>
                      {CATALOG_TEMPLATES.map((template) => (
                        <option key={template.id} value={template.id}>
                          {template.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="grid gap-2">
                  <label htmlFor={idFor("badge")} className="text-sm font-medium">
                    Badge
                  </label>
                  <Input
                    id={idFor("badge")}
                    value={form.badge}
                    onChange={(event) => patchForm({ badge: event.target.value })}
                    placeholder="Priority kit"
                    className="h-10"
                  />
                </div>

                <div className="grid gap-2">
                  <label htmlFor={idFor("previewsize")} className="text-sm font-medium">
                    Preview / scan size (px)
                  </label>
                  <Input
                    id={idFor("previewsize")}
                    type="number"
                    value={form.previewSize}
                    onChange={(event) =>
                      patchForm({ previewSize: event.target.value })
                    }
                    className="h-10"
                  />
                </div>

                <div className="grid gap-2 sm:col-span-2">
                  <label htmlFor={idFor("note")} className="text-sm font-medium">
                    Usage note
                  </label>
                  <textarea
                    id={idFor("note")}
                    value={form.note}
                    onChange={(event) => patchForm({ note: event.target.value })}
                    placeholder="Demo payload note — replace with your own details before printing."
                    maxLength={260}
                    className={TEXTAREA_CLASS}
                  />
                </div>

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.priority}
                    onChange={(event) =>
                      patchForm({ priority: event.target.checked })
                    }
                    className="size-4 rounded border-input accent-primary"
                  />
                  Priority entry
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={form.requiresLogo}
                    onChange={(event) =>
                      patchForm({ requiresLogo: event.target.checked })
                    }
                    className="size-4 rounded border-input accent-primary"
                  />
                  Layout expects a customer logo
                </label>
              </div>
            </section>

            <section className="grid gap-4 rounded-2xl border border-border bg-card p-5">
              <div>
                <h2 className="text-base font-semibold tracking-tight">
                  Preview payload and frame
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Use a fixed public sample only. ScanCheck tests this exact
                  payload and render path.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <label htmlFor={idFor("payloadtype")} className="text-sm font-medium">
                    Payload type
                  </label>
                  <select
                    id={idFor("payloadtype")}
                    value={form.payloadType}
                    onChange={(event) => {
                      const payloadType = event.target.value as PayloadType;
                      patchForm({ payloadType });
                    }}
                    className={FIELD_CLASS}
                  >
                    {CATALOG_PAYLOAD_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {PAYLOAD_LABELS[type]}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      patchForm({
                        samplePayload: createDemoPayload(form.payloadType),
                      })
                    }
                  >
                    Use safe demo sample
                  </Button>
                </div>
              </div>

              <div className="grid gap-2">
                <label htmlFor={idFor("sample")} className="text-sm font-medium">
                  Sample payload
                </label>
                <textarea
                  id={idFor("sample")}
                  value={form.samplePayload}
                  onChange={(event) =>
                    patchForm({ samplePayload: event.target.value })
                  }
                  spellCheck={false}
                  className={cn(TEXTAREA_CLASS, "font-mono text-xs")}
                />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Required prefix: {form.payloadType === "url"
                    ? "http:// or https://"
                    : form.payloadType === "wifi"
                      ? "WIFI:"
                      : form.payloadType === "upi"
                        ? "upi://pay?"
                        : form.payloadType === "email"
                          ? "mailto:name@example.com"
                          : form.payloadType === "phone"
                            ? "tel:"
                            : form.payloadType === "vcard"
                              ? "BEGIN:VCARD … END:VCARD"
                              : "plain text"}.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <label htmlFor={idFor("framekind")} className="text-sm font-medium">
                    Frame layout
                  </label>
                  <select
                    id={idFor("framekind")}
                    value={form.frameKind}
                    onChange={(event) => {
                      const frameKind = event.target.value;
                      const collectionDesign = getFrameCollectionDesign(frameKind);
                      patchForm({
                        frameKind,
                        ...(frameKind === "none"
                          ? { frameLabel: "" }
                          : collectionDesign && !form.frameLabel.trim()
                            ? { frameLabel: collectionDesign.defaultLabel }
                            : {}),
                      });
                    }}
                    className={FIELD_CLASS}
                  >
                    <optgroup label="Classic layouts">
                      {CLASSIC_FRAME_KIND_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Frame collection">
                      {FRAME_COLLECTION.map((design) => (
                        <option key={design.id} value={design.id}>
                          {design.name}
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
                <div className="grid gap-2">
                  <label htmlFor={idFor("framelabel")} className="text-sm font-medium">
                    Frame label
                  </label>
                  <Input
                    id={idFor("framelabel")}
                    value={form.frameLabel}
                    onChange={(event) =>
                      patchForm({ frameLabel: event.target.value })
                    }
                    disabled={form.frameKind === "none"}
                    placeholder="Scan for menu"
                    maxLength={60}
                    className="h-10"
                  />
                </div>
              </div>
            </section>

            <section className="grid gap-4 rounded-2xl border border-border bg-card p-5">
              <div>
                <h2 className="text-base font-semibold tracking-tight">
                  Style settings
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Structured values consumed by the existing RenderPlan
                  renderers. Use 1 hex color for solid or 2–3 for a gradient.
                  Grain above 0.3 may reduce scan reliability.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <label htmlFor={idFor("preset")} className="text-sm font-medium">
                    Base style preset
                  </label>
                  <select
                    id={idFor("preset")}
                    value={form.basePresetId}
                    onChange={(event) => handleBasePresetChange(event.target.value)}
                    className={FIELD_CLASS}
                  >
                    {STYLE_PRESETS.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.name} — {preset.description}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-2">
                  <label htmlFor={idFor("moduleShape")} className="text-sm font-medium">
                    Module shape
                  </label>
                  <select
                    id={idFor("moduleShape")}
                    value={form.moduleShape}
                    onChange={(event) =>
                      patchForm({
                        moduleShape: event.target.value as ModuleShape,
                      })
                    }
                    className={FIELD_CLASS}
                  >
                    {MODULE_SHAPE_OPTIONS.map((shape) => (
                      <option key={shape.value} value={shape.value}>
                        {shape.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-2">
                  <label htmlFor={idFor("finderShape")} className="text-sm font-medium">
                    Finder shape
                  </label>
                  <select
                    id={idFor("finderShape")}
                    value={form.finderShape}
                    onChange={(event) =>
                      patchForm({
                        finderShape: event.target.value as FinderShape,
                      })
                    }
                    className={FIELD_CLASS}
                  >
                    {FINDER_SHAPE_OPTIONS.map((shape) => (
                      <option key={shape.value} value={shape.value}>
                        {shape.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-2">
                  <label htmlFor={idFor("fill")} className="text-sm font-medium">
                    Module fill colors
                  </label>
                  <Input
                    id={idFor("fill")}
                    value={form.fillColors}
                    onChange={(event) =>
                      patchForm({ fillColors: event.target.value })
                    }
                    placeholder="#141414 or #1b3a8c, #3e6fd0"
                    spellCheck={false}
                    className="h-10 font-mono text-xs"
                  />
                </div>

                <div className="grid gap-2">
                  <label htmlFor={idFor("background")} className="text-sm font-medium">
                    Background colors
                  </label>
                  <Input
                    id={idFor("background")}
                    value={form.backgroundColors}
                    onChange={(event) =>
                      patchForm({ backgroundColors: event.target.value })
                    }
                    placeholder="#f4efe6"
                    spellCheck={false}
                    className="h-10 font-mono text-xs"
                  />
                </div>

                <div className="grid gap-2">
                  <label htmlFor={idFor("grain")} className="text-sm font-medium">
                    Grain (0–1)
                  </label>
                  <Input
                    id={idFor("grain")}
                    type="number"
                    step="0.05"
                    min="0"
                    max="1"
                    value={form.grain}
                    onChange={(event) => patchForm({ grain: event.target.value })}
                    className="h-10"
                  />
                </div>

                <div className="grid gap-2">
                  <label htmlFor={idFor("halftone")} className="text-sm font-medium">
                    Halftone strength (0–1)
                  </label>
                  <Input
                    id={idFor("halftone")}
                    type="number"
                    step="0.05"
                    min="0"
                    max="1"
                    value={form.halftoneStrength}
                    onChange={(event) =>
                      patchForm({ halftoneStrength: event.target.value })
                    }
                    className="h-10"
                  />
                </div>
              </div>
            </section>
          </fieldset>

          {versions.length > 0 ? (
            <section className="grid gap-3 rounded-2xl border border-border bg-card p-5">
              <div>
                <h2 className="text-base font-semibold tracking-tight">
                  Published versions
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Each publish creates an immutable snapshot with its ScanCheck
                  evidence. Rollback creates a new published version.
                </p>
              </div>
              <ul className="grid gap-2">
                {versions.map((version) => (
                  <li
                    key={version.id}
                    className="flex flex-col gap-3 rounded-xl border border-border/80 p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 text-xs leading-relaxed">
                      <p className="font-medium text-foreground">
                        Version {version.version} · {version.snapshot.title}
                      </p>
                      <p className="mt-0.5 text-muted-foreground">
                        {formatUtcTimestamp(version.createdAt)} UTC ·{" "}
                        {version.actorEmail} · contrast{" "}
                        {version.scanEvidence.contrastRatio}:1
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={busy !== null || status === "archived"}
                      onClick={() => void handleRollback(version)}
                    >
                      <RotateCcw aria-hidden="true" />
                      Restore v{version.version}
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="grid gap-4 lg:sticky lg:top-6">
          <section className="grid gap-4 rounded-2xl border border-border bg-card p-5">
            <div>
              <h2 className="text-base font-semibold tracking-tight">
                Live preview & ScanCheck
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Rendered via the existing Canvas renderer from{" "}
                <code className="font-mono">buildRenderPlan()</code>.
              </p>
            </div>

            {settings && fingerprint ? (
              <CatalogScanPreview
                settings={settings}
                fingerprint={fingerprint}
                onUpdate={handleScanUpdate}
              />
            ) : (
              <div className="flex aspect-square w-full items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 p-6 text-center text-xs leading-relaxed text-muted-foreground">
                Fix the validation errors to render a preview and run
                ScanCheck.
              </div>
            )}

            {scanError ? (
              <p
                role="alert"
                className="rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
              >
                {scanError}
              </p>
            ) : null}

            {settings && fingerprint ? (
              <ScanBadge result={notesForScan} isChecking={isChecking} />
            ) : null}

            {scanIsCurrent && scanState.result?.status !== "passed" ? (
              <p className="text-xs leading-relaxed text-muted-foreground">
                Publishing requires a passed ScanCheck with contrast ≥ 4:1 and
                all decode checks green.
              </p>
            ) : null}

            {form.requiresLogo ? (
              <p className="rounded-xl border border-border/80 bg-muted/40 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                ScanCheck uses the fixed sample without a customer logo.
                Validate the real logo layout on-device before printing.
              </p>
            ) : null}

            {feedback ? (
              <div
                role={feedback.kind === "error" ? "alert" : "status"}
                className={cn(
                  "rounded-xl border px-3 py-2 text-xs leading-relaxed",
                  feedback.kind === "error"
                    ? "border-destructive/30 bg-destructive/5 text-destructive"
                    : "border-emerald-700/25 bg-emerald-500/5 text-foreground",
                )}
              >
                <p className="flex items-start gap-1.5">
                  {feedback.kind === "error" ? (
                    <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{feedback.message}</span>
                </p>
                {feedback.details && feedback.details.length > 1 ? (
                  <ul className="mt-1 grid gap-0.5 pl-5 text-[11px]">
                    {feedback.details.slice(1, 5).map((detail) => (
                      <li key={detail} className="list-disc">
                        {detail}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ) : null}

            <div className="grid gap-2">
              <Button
                type="button"
                onClick={() => void handlePublish()}
                disabled={!canPublish || busy !== null}
                className="h-10 w-full"
              >
                <Send aria-hidden="true" />
                {busy === "publish"
                  ? "Publishing…"
                  : entryId
                    ? "Publish scanned version"
                    : "Create & publish"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => void handleSaveDraft()}
                disabled={!normalized || busy !== null}
                className="h-10 w-full"
              >
                <Save aria-hidden="true" />
                {busy === "save" ? "Saving…" : "Save draft"}
              </Button>
              {entryId ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => void handleArchive()}
                  disabled={busy !== null || status === "archived"}
                  className="h-10 w-full text-destructive hover:bg-destructive/10"
                >
                  <Archive aria-hidden="true" />
                  {busy === "archive" ? "Archiving…" : "Archive entry"}
                </Button>
              ) : null}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card/70 p-4 text-xs leading-relaxed text-muted-foreground">
            <p className="font-medium text-foreground">Privacy boundary</p>
            <p className="mt-1">
              This console stores catalog metadata only. It has no field for a
              customer QR payload, scanned location, generated image, or logo.
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
