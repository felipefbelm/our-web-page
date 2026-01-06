-- Add Telegram integration columns to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS telegram_id bigint UNIQUE,
ADD COLUMN IF NOT EXISTS telegram_username text,
ADD COLUMN IF NOT EXISTS telegram_photo_url text;

-- Create index for faster telegram_id lookups
CREATE INDEX IF NOT EXISTS idx_profiles_telegram_id ON public.profiles(telegram_id);

-- Create table for bot sales tracking
CREATE TABLE IF NOT EXISTS public.telegram_bots (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  owner_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  bot_token text NOT NULL,
  bot_username text NOT NULL UNIQUE,
  bot_name text NOT NULL,
  profit_margin numeric NOT NULL DEFAULT 0 CHECK (profit_margin >= 0 AND profit_margin <= 100),
  is_active boolean NOT NULL DEFAULT true,
  total_sales integer NOT NULL DEFAULT 0,
  total_revenue numeric NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on telegram_bots
ALTER TABLE public.telegram_bots ENABLE ROW LEVEL SECURITY;

-- Policies for telegram_bots
CREATE POLICY "Users can view their own bots"
  ON public.telegram_bots
  FOR SELECT
  USING (auth.uid() = owner_id);

CREATE POLICY "Users can create their own bots"
  ON public.telegram_bots
  FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Users can update their own bots"
  ON public.telegram_bots
  FOR UPDATE
  USING (auth.uid() = owner_id);

CREATE POLICY "Admins can view all bots"
  ON public.telegram_bots
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Create table for bot sales
CREATE TABLE IF NOT EXISTS public.bot_sales (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  bot_id uuid NOT NULL REFERENCES public.telegram_bots(id) ON DELETE CASCADE,
  activation_id uuid NOT NULL REFERENCES public.activations(id) ON DELETE CASCADE,
  customer_telegram_id bigint NOT NULL,
  price_charged numeric NOT NULL,
  bot_profit numeric NOT NULL,
  platform_revenue numeric NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on bot_sales
ALTER TABLE public.bot_sales ENABLE ROW LEVEL SECURITY;

-- Policies for bot_sales
CREATE POLICY "Bot owners can view their sales"
  ON public.bot_sales
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.telegram_bots
      WHERE telegram_bots.id = bot_sales.bot_id
      AND telegram_bots.owner_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all bot sales"
  ON public.bot_sales
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Create trigger for updated_at on telegram_bots
CREATE TRIGGER update_telegram_bots_updated_at
  BEFORE UPDATE ON public.telegram_bots
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();