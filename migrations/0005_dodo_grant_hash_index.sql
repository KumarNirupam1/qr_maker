DROP INDEX IF EXISTS dodo_license_grant_key_hash_idx;

CREATE INDEX IF NOT EXISTS dodo_license_grant_key_hash_idx
  ON dodo_license_grant (license_key_hash)
  WHERE license_key_hash IS NOT NULL;

ALTER TABLE dodo_order
  DROP COLUMN IF EXISTS grant_sync_attempted_at;
