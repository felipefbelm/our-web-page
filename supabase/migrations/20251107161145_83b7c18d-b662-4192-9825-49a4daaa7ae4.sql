-- Fix SECURITY DEFINER functions by adding fixed search_path
-- This prevents search_path manipulation attacks

-- Update has_role function
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$function$;

-- Update increment_balance function
CREATE OR REPLACE FUNCTION public.increment_balance(target_user_id uuid, amount_delta numeric)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  UPDATE public.profiles
  SET balance = balance + amount_delta
  WHERE id = target_user_id;
END;
$function$;

-- Update deduct_balance function
CREATE OR REPLACE FUNCTION public.deduct_balance(target_user_id uuid, amount_delta numeric)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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
$function$;

-- Update process_referral_bonus function
CREATE OR REPLACE FUNCTION public.process_referral_bonus()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  referrer_id uuid;
  bonus_amount numeric;
BEGIN
  -- Only process for completed recharge transactions
  IF NEW.type = 'recharge' AND NEW.status = 'completed' AND OLD.status != 'completed' THEN
    -- Get the referrer of this user
    SELECT referred_by INTO referrer_id
    FROM public.profiles
    WHERE id = NEW.user_id;
    
    -- If user was referred by someone, give 10% bonus
    IF referrer_id IS NOT NULL THEN
      bonus_amount := NEW.amount * 0.10;
      
      -- Add bonus to referrer's balance
      UPDATE public.profiles
      SET balance = balance + bonus_amount
      WHERE id = referrer_id;
      
      -- Record the referral earning
      INSERT INTO public.referral_earnings (referrer_id, referred_user_id, transaction_id, amount)
      VALUES (referrer_id, NEW.user_id, NEW.id, bonus_amount);
      
      -- Create a transaction record for the referrer
      INSERT INTO public.transactions (user_id, type, amount, status, description)
      VALUES (
        referrer_id,
        'recharge',
        bonus_amount,
        'completed',
        'Bônus de indicação - 10% da recarga de ' || (SELECT full_name FROM public.profiles WHERE id = NEW.user_id)
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Update handle_new_user function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  admin_exists boolean;
BEGIN
  -- Insert profile
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name'
  );
  
  -- Check if any admin exists
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE role = 'admin'
  ) INTO admin_exists;
  
  -- Insert user role (admin if first user, otherwise user)
  IF admin_exists THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (new.id, 'user');
  ELSE
    INSERT INTO public.user_roles (user_id, role)
    VALUES (new.id, 'admin');
  END IF;
  
  -- Insert default favorite services (WhatsApp, Telegram, Instagram, Google)
  INSERT INTO public.user_favorite_services (user_id, service_code)
  VALUES 
    (new.id, 'wa'),
    (new.id, 'tg'),
    (new.id, 'ig'),
    (new.id, 'go');
  
  RETURN new;
END;
$function$;