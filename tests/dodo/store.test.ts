import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/db", () => ({
  getDatabasePool: vi.fn(),
}));

import {
  createPendingOrder,
  type DodoQueryable,
} from "@/lib/dodo/store";

const INPUT = {
  id: "ord_candidate",
  idempotencyKey: "550e8400-e29b-41d4-a716-446655440000",
  plan: "pro" as const,
  currency: "usd" as const,
  productId: "pdt_pro_usd",
};

const EXISTING_ORDER = {
  id: "ord_saved",
  status: "pending",
  plan: "pro",
  currency: "usd",
  product_id: "pdt_pro_usd",
  payment_id: null,
  customer_id: null,
};

function createDatabase(
  results: Array<{ rows: unknown[]; rowCount: number | null }>,
): DodoQueryable {
  const query = vi.fn(async () => {
    const result = results.shift();
    if (!result) {
      throw new Error("Unexpected database query.");
    }
    return result;
  });

  return { query };
}

describe("Dodo checkout order idempotency", () => {
  it("creates an order with the request key", async () => {
    const db = createDatabase([
      { rows: [{ ...EXISTING_ORDER, id: INPUT.id }], rowCount: 1 },
    ]);

    await expect(createPendingOrder(INPUT, db)).resolves.toMatchObject({
      id: INPUT.id,
      plan: "pro",
      currency: "usd",
    });
    expect(db.query).toHaveBeenCalledWith(
      expect.stringContaining("ON CONFLICT (checkout_request_key) DO NOTHING"),
      [
        INPUT.id,
        INPUT.idempotencyKey,
        INPUT.plan,
        INPUT.currency,
        INPUT.productId,
        INPUT.currency,
        INPUT.currency,
        null,
      ],
    );
  });

  it("returns the original matching order when a request is retried", async () => {
    const db = createDatabase([
      { rows: [], rowCount: 0 },
      { rows: [EXISTING_ORDER], rowCount: 1 },
    ]);

    await expect(createPendingOrder(INPUT, db)).resolves.toMatchObject({
      id: "ord_saved",
      plan: "pro",
      currency: "usd",
    });
    expect(db.query).toHaveBeenCalledTimes(2);
  });

  it("binds an upgrade request to its hashed source licence", async () => {
    const db = createDatabase([
      {
        rows: [
          {
            ...EXISTING_ORDER,
            id: "ord_upgrade",
            product_id: "pdt_pro_upgrade_usd",
            upgrade_source_license_hash: "a".repeat(64),
          },
        ],
        rowCount: 1,
      },
    ]);

    await expect(
      createPendingOrder(
        {
          ...INPUT,
          plan: "pro",
          productId: "pdt_pro_upgrade_usd",
          upgradeSourceLicenseHash: "a".repeat(64),
        },
        db,
      ),
    ).resolves.toMatchObject({
      id: "ord_upgrade",
      upgrade_source_license_hash: "a".repeat(64),
    });
    expect(db.query).toHaveBeenCalledWith(
      expect.stringContaining("upgrade_source_license_hash"),
      [
        INPUT.id,
        INPUT.idempotencyKey,
        "pro",
        INPUT.currency,
        "pdt_pro_upgrade_usd",
        INPUT.currency,
        INPUT.currency,
        "a".repeat(64),
      ],
    );
  });

  it("rejects reusing a request key for a different plan", async () => {
    const db = createDatabase([
      { rows: [], rowCount: 0 },
      {
        rows: [{ ...EXISTING_ORDER, plan: "clean_qr" }],
        rowCount: 1,
      },
    ]);

    await expect(createPendingOrder(INPUT, db)).resolves.toBeNull();
  });
});
