ALTER TABLE dodo_order
ADD COLUMN payment_currency text NULL DEFAULT 'usd',
ADD COLUMN settlement_currency text NULL DEFAULT 'usd';
