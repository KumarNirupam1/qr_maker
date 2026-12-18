ALTER TABLE dodo_order
  ADD COLUMN IF NOT EXISTS checkout_request_key text;

CREATE UNIQUE INDEX IF NOT EXISTS dodo_order_checkout_request_key_idx
  ON dodo_order (checkout_request_key);
