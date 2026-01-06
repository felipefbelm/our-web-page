-- Create service_prices table to store last paid price per service + country
CREATE TABLE IF NOT EXISTS public.service_prices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_code TEXT NOT NULL,
  country TEXT NOT NULL,
  last_paid_price_usd NUMERIC NOT NULL,
  last_price_updated_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT unique_service_country UNIQUE(service_code, country)
);

-- Create index for fast lookups
CREATE INDEX IF NOT EXISTS idx_service_prices_lookup ON public.service_prices(service_code, country);

-- Enable RLS
ALTER TABLE public.service_prices ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can view service prices"
  ON public.service_prices FOR SELECT
  USING (true);

CREATE POLICY "Service role can manage prices"
  ON public.service_prices FOR ALL
  USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text);