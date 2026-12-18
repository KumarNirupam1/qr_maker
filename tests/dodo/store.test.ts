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

  it("rejects reusing a request key for a different plan", async () => {
    const db = createDatabase([
      { rows: [], rowCount: 0 },
      {
        rows: [{ ...EXISTING_ORDER, plan: "kit" }],
        rowCount: 1,
      },
    ]);

    await expect(createPendingOrder(INPUT, db)).resolves.toBeNull();
  });
});
