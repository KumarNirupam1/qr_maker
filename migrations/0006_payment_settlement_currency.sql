ALTER TABLE dodo_order
  ADD COLUMN IF NOT EXISTS payment_currency text,
  ADD COLUMN IF NOT EXISTS settlement_currency text;

UPDATE dodo_order
SET
  payment_currency = COALESCE(payment_currency, UPPER(currency)),
  settlement_currency = COALESCE(settlement_currency, UPPER(currency))
WHERE payment_currency IS NULL OR settlement_currency IS NULL;
