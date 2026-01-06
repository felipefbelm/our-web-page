-- Create indexes for faster bot-related queries
CREATE INDEX IF NOT EXISTS idx_transactions_source_bot_id ON public.transactions(source_bot_id);
CREATE INDEX IF NOT EXISTS idx_activations_source_bot_id ON public.activations(source_bot_id);
CREATE INDEX IF NOT EXISTS idx_profiles_source_bot_id ON public.profiles(source_bot_id);