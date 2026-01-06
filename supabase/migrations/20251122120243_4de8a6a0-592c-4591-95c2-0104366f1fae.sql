-- Remove the check constraint that limits profit margin to 100%
ALTER TABLE public.services DROP CONSTRAINT IF EXISTS services_profit_margin_check;