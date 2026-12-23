ALTER TABLE dodo_order
  ADD COLUMN IF NOT EXISTS upgrade_source_license_hash text;

CREATE INDEX IF NOT EXISTS dodo_order_upgrade_source_idx
  ON dodo_order (upgrade_source_license_hash)
  WHERE upgrade_source_license_hash IS NOT NULL;
