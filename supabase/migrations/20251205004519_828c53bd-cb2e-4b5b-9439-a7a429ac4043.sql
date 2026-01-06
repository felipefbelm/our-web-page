-- Create table for user balances per bot
CREATE TABLE public.user_bot_balances (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  bot_id uuid NOT NULL REFERENCES public.telegram_bots(id) ON DELETE CASCADE,
  balance numeric NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (user_id, bot_id)
);

-- Enable RLS
ALTER TABLE public.user_bot_balances ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own bot balances"
ON public.user_bot_balances
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage all bot balances"
ON public.user_bot_balances
FOR ALL
USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text);

CREATE POLICY "Bot owners can view their customers balances"
ON public.user_bot_balances
FOR SELECT
USING (bot_id IN (
  SELECT id FROM public.telegram_bots WHERE owner_id = auth.uid()
));

CREATE POLICY "Bot admins can view their customers balances"
ON public.user_bot_balances
FOR SELECT
USING (bot_id IN (
  SELECT bot_id FROM public.bot_admins WHERE user_id = auth.uid()
));

CREATE POLICY "Admins can view all bot balances"
ON public.user_bot_balances
FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

-- Trigger for updated_at
CREATE TRIGGER update_user_bot_balances_updated_at
BEFORE UPDATE ON public.user_bot_balances
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Function to increment bot-specific balance
CREATE OR REPLACE FUNCTION public.increment_bot_balance(target_user_id uuid, target_bot_id uuid, amount_delta numeric)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_bot_balances (user_id, bot_id, balance)
  VALUES (target_user_id, target_bot_id, amount_delta)
  ON CONFLICT (user_id, bot_id)
  DO UPDATE SET balance = user_bot_balances.balance + amount_delta;
END;
$$;

-- Function to deduct bot-specific balance (with check)
CREATE OR REPLACE FUNCTION public.deduct_bot_balance(target_user_id uuid, target_bot_id uuid, amount_delta numeric)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_balance decimal;
BEGIN
  -- Lock the row and get current balance
  SELECT balance INTO current_balance
  FROM public.user_bot_balances
  WHERE user_id = target_user_id AND bot_id = target_bot_id
  FOR UPDATE;
  
  -- If no record exists, balance is 0
  IF current_balance IS NULL THEN
    RETURN false;
  END IF;
  
  -- Check if sufficient balance
  IF current_balance < amount_delta THEN
    RETURN false;
  END IF;
  
  -- Deduct balance
  UPDATE public.user_bot_balances
  SET balance = balance - amount_delta
  WHERE user_id = target_user_id AND bot_id = target_bot_id;
  
  RETURN true;
END;
$$;

-- Function to get bot-specific balance
CREATE OR REPLACE FUNCTION public.get_bot_balance(target_user_id uuid, target_bot_id uuid)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  current_balance numeric;
BEGIN
  SELECT balance INTO current_balance
  FROM public.user_bot_balances
  WHERE user_id = target_user_id AND bot_id = target_bot_id;
  
  -- Return 0 if no record exists
  RETURN COALESCE(current_balance, 0);
END;
$$;

-- Function to ensure bot balance record exists (called on login)
CREATE OR REPLACE FUNCTION public.ensure_bot_balance(target_user_id uuid, target_bot_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_bot_balances (user_id, bot_id, balance)
  VALUES (target_user_id, target_bot_id, 0)
  ON CONFLICT (user_id, bot_id) DO NOTHING;
END;
$$;