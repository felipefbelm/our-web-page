-- Remove policies that give bot owners/admins access to customer personal data
DROP POLICY IF EXISTS "Bot admins can view their customers" ON public.profiles;
DROP POLICY IF EXISTS "Bot owners can view their customers" ON public.profiles;

-- Create a security definer function for bot owners to get limited customer data
CREATE OR REPLACE FUNCTION public.get_bot_customers(target_bot_id uuid)
RETURNS TABLE (
  user_id uuid,
  unique_id integer,
  telegram_username text,
  created_at timestamptz,
  balance numeric
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    p.id as user_id,
    p.unique_id,
    p.telegram_username,
    p.created_at,
    COALESCE(ubb.balance, 0) as balance
  FROM public.profiles p
  LEFT JOIN public.user_bot_balances ubb ON ubb.user_id = p.id AND ubb.bot_id = target_bot_id
  WHERE p.source_bot_id = target_bot_id
    AND (
      -- Caller is global admin
      public.has_role(auth.uid(), 'admin')
      -- OR caller is bot owner
      OR EXISTS (SELECT 1 FROM public.telegram_bots WHERE id = target_bot_id AND owner_id = auth.uid())
      -- OR caller is bot admin
      OR EXISTS (SELECT 1 FROM public.bot_admins WHERE bot_id = target_bot_id AND user_id = auth.uid())
    )
$$;