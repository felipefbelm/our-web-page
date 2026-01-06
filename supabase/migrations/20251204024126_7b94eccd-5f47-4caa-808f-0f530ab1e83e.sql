-- Add source_bot_id to profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS source_bot_id uuid REFERENCES public.telegram_bots(id);

-- Add source_bot_id to transactions table
ALTER TABLE public.transactions ADD COLUMN IF NOT EXISTS source_bot_id uuid REFERENCES public.telegram_bots(id);

-- Add source_bot_id to activations table
ALTER TABLE public.activations ADD COLUMN IF NOT EXISTS source_bot_id uuid REFERENCES public.telegram_bots(id);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_source_bot_id ON public.profiles(source_bot_id);
CREATE INDEX IF NOT EXISTS idx_transactions_source_bot_id ON public.transactions(source_bot_id);
CREATE INDEX IF NOT EXISTS idx_activations_source_bot_id ON public.activations(source_bot_id);

-- RLS Policy: Bot owners can view their customers' profiles
CREATE POLICY "Bot owners can view their customers"
ON public.profiles FOR SELECT
USING (
  source_bot_id IN (
    SELECT id FROM public.telegram_bots WHERE owner_id = auth.uid()
  )
);

-- RLS Policy: Bot owners can view their customers' transactions
CREATE POLICY "Bot owners can view their customer transactions"
ON public.transactions FOR SELECT
USING (
  source_bot_id IN (
    SELECT id FROM public.telegram_bots WHERE owner_id = auth.uid()
  )
);

-- RLS Policy: Bot owners can view their customers' activations
CREATE POLICY "Bot owners can view their customer activations"
ON public.activations FOR SELECT
USING (
  source_bot_id IN (
    SELECT id FROM public.telegram_bots WHERE owner_id = auth.uid()
  )
);