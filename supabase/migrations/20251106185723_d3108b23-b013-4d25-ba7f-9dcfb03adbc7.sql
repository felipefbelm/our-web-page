-- Create atomic balance update function to prevent race conditions
CREATE OR REPLACE FUNCTION public.increment_balance(
  target_user_id uuid,
  amount_delta decimal
)
RETURNS void AS $$
BEGIN
  UPDATE public.profiles
  SET balance = balance + amount_delta
  WHERE id = target_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create atomic balance check and deduct function
CREATE OR REPLACE FUNCTION public.deduct_balance(
  target_user_id uuid,
  amount_delta decimal
)
RETURNS boolean AS $$
DECLARE
  current_balance decimal;
BEGIN
  -- Lock the row and get current balance
  SELECT balance INTO current_balance
  FROM public.profiles
  WHERE id = target_user_id
  FOR UPDATE;
  
  -- Check if sufficient balance
  IF current_balance < amount_delta THEN
    RETURN false;
  END IF;
  
  -- Deduct balance
  UPDATE public.profiles
  SET balance = balance - amount_delta
  WHERE id = target_user_id;
  
  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;