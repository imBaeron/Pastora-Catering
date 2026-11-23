-- Xendit (GCash sandbox) support.
-- payment_status now holds: 'Paid', 'Pending', 'Expired', 'Cancelled'
ALTER TABLE payment
  ADD COLUMN xendit_invoice_id VARCHAR(50) UNIQUE,
  ADD COLUMN checkout_url TEXT;
