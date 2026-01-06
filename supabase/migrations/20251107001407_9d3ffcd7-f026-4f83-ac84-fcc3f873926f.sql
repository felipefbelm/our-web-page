-- Add referral system
-- Add referred_by column to profiles
ALTER TABLE public.profiles 
ADD COLUMN referred_by uuid REFERENCES public.profiles(id) ON DELETE SET NULL;

-- Create referral_earnings table to track referral bonuses
CREATE TABLE public.referral_earnings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  referred_user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  transaction_id uuid NOT NULL REFERENCES public.transactions(id) ON DELETE CASCADE,
  amount numeric NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  CONSTRAINT positive_amount CHECK (amount > 0)
);

-- Enable RLS on referral_earnings
ALTER TABLE public.referral_earnings ENABLE ROW LEVEL SECURITY;

-- Policy for users to view their own referral earnings
CREATE POLICY "Users can view own referral earnings"
ON public.referral_earnings
FOR SELECT
USING (auth.uid() = referrer_id);

-- Create index for better performance
CREATE INDEX idx_referral_earnings_referrer ON public.referral_earnings(referrer_id);
CREATE INDEX idx_referral_earnings_referred ON public.referral_earnings(referred_user_id);

-- Create function to process referral bonus when a recharge is completed
CREATE OR REPLACE FUNCTION public.process_referral_bonus()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
$$;

-- Create trigger to process referral bonus
CREATE TRIGGER on_transaction_completed
AFTER UPDATE ON public.transactions
FOR EACH ROW
EXECUTE FUNCTION public.process_referral_bonus();

-- Add realtime publication for activations table
ALTER PUBLICATION supabase_realtime ADD TABLE public.activations;