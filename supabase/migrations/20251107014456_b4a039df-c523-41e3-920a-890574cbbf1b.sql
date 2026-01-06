-- Create exchange_rates table to store daily USD to BRL rates
CREATE TABLE public.exchange_rates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  currency_from text NOT NULL DEFAULT 'USD',
  currency_to text NOT NULL DEFAULT 'BRL',
  rate numeric NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.exchange_rates ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read exchange rates
CREATE POLICY "Anyone can view exchange rates"
ON public.exchange_rates
FOR SELECT
USING (true);

-- Only allow service role to insert/update (via edge functions)
CREATE POLICY "Service role can manage exchange rates"
ON public.exchange_rates
FOR ALL
USING (auth.jwt() ->> 'role' = 'service_role');

-- Create index for faster lookups
CREATE INDEX idx_exchange_rates_currencies ON public.exchange_rates(currency_from, currency_to);
CREATE INDEX idx_exchange_rates_created_at ON public.exchange_rates(created_at DESC);

-- Insert initial rate (will be updated by cron job)
INSERT INTO public.exchange_rates (currency_from, currency_to, rate)
VALUES ('USD', 'BRL', 5.50)
ON CONFLICT DO NOTHING;