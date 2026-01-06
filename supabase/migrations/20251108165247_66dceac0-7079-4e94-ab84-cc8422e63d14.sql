-- Restrict service_prices table to service role only
-- This table contains internal supplier costs and profit margins that should not be public

DROP POLICY IF EXISTS "Anyone can view service prices" ON public.service_prices;

CREATE POLICY "Service role can view prices"
ON public.service_prices
FOR SELECT
USING ((auth.jwt() ->> 'role') = 'service_role');