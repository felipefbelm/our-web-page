-- Add unique constraint to payment_id to prevent duplicate processing
ALTER TABLE transactions 
ADD CONSTRAINT transactions_payment_id_unique 
UNIQUE (payment_id);

-- Create index for faster lookup
CREATE INDEX IF NOT EXISTS idx_transactions_payment_id 
ON transactions(payment_id) 
WHERE payment_id IS NOT NULL;

-- Add a processed_at timestamp for audit trail
ALTER TABLE transactions 
ADD COLUMN IF NOT EXISTS processed_at TIMESTAMP WITH TIME ZONE;

-- Update existing completed transactions to have processed_at = completed_at
UPDATE transactions 
SET processed_at = completed_at 
WHERE status = 'completed' AND processed_at IS NULL;