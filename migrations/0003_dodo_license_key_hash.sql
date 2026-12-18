CREATE EXTENSION IF NOT EXISTS pgcrypto;

ALTER TABLE dodo_license_grant
  ADD COLUMN IF NOT EXISTS license_key_hash text;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'dodo_license_grant'
      AND table_schema = current_schema()
      AND column_name = 'license_key'
  ) THEN
    EXECUTE '
      UPDATE dodo_license_grant
      SET license_key_hash = encode(digest(convert_to(license_key, ''UTF8''), ''sha256''), ''hex'')
      WHERE license_key IS NOT NULL AND license_key_hash IS NULL
    ';
    ALTER TABLE dodo_license_grant DROP COLUMN license_key;
  END IF;
END
$$;

ALTER TABLE dodo_order
  DROP COLUMN IF EXISTS claim_token_hash;

CREATE TABLE IF NOT EXISTS dodo_payment_refund (
  payment_id text PRIMARY KEY,
  refunded_at timestamptz NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS dodo_license_grant_key_hash_idx
  ON dodo_license_grant (license_key_hash)
  WHERE license_key_hash IS NOT NULL;
