-- Remove public policy
DROP POLICY IF EXISTS "Anyone can view exchange rates" ON public.exchange_rates;

-- Add policy requiring authentication
CREATE POLICY "Authenticated users can view exchange rates" 
ON public.exchange_rates 
FOR SELECT 
USING (auth.uid() IS NOT NULL);