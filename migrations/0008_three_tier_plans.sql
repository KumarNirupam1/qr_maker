ALTER TABLE dodo_order
  DROP CONSTRAINT IF EXISTS dodo_order_plan_check;

UPDATE dodo_order SET plan = 'pro' WHERE plan = 'kit';

ALTER TABLE dodo_order
  ADD CONSTRAINT dodo_order_plan_check CHECK (plan IN ('clean_qr', 'pro'));

UPDATE catalog_entry
  SET status = 'archived'
  WHERE kind = 'preset';
