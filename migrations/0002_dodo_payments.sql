CREATE TABLE IF NOT EXISTS dodo_order (
  id text PRIMARY KEY,
  status text NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'processing', 'succeeded', 'failed', 'cancelled', 'refunded')
  ),
  plan text NOT NULL CHECK (plan IN ('pro', 'kit')),
  currency text NOT NULL CHECK (currency IN ('inr', 'usd')),
  product_id text NOT NULL,
  payment_id text UNIQUE,
  customer_id text,
  customer_email text,
  amount_minor integer CHECK (amount_minor IS NULL OR amount_minor >= 0),
  paid_at timestamptz,
  grant_sync_attempted_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS dodo_order_status_idx ON dodo_order (status);
CREATE INDEX IF NOT EXISTS dodo_order_created_at_idx ON dodo_order (created_at DESC);

CREATE TABLE IF NOT EXISTS dodo_payment_refund (
  payment_id text PRIMARY KEY,
  refunded_at timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS dodo_license_grant (
  grant_id text PRIMARY KEY,
  payment_id text,
  customer_id text NOT NULL,
  entitlement_id text NOT NULL,
  license_key_id text,
  license_key_hash text,
  status text NOT NULL CHECK (status IN ('Pending', 'Delivered', 'Failed', 'Revoked')),
  provider_updated_at timestamptz NOT NULL,
  synced_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS dodo_license_grant_payment_idx
  ON dodo_license_grant (payment_id, provider_updated_at DESC);

CREATE TABLE IF NOT EXISTS dodo_webhook_event (
  webhook_id text PRIMARY KEY,
  event_type text NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now()
);
