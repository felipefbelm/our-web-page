-- Drop existing SELECT policies on activations
DROP POLICY IF EXISTS "Users can view own activations" ON public.activations;
DROP POLICY IF EXISTS "Admins can view all activations" ON public.activations;
DROP POLICY IF EXISTS "Bot admins can view customer activations" ON public.activations;
DROP POLICY IF EXISTS "Bot owners can view their customer activations" ON public.activations;

-- Drop existing INSERT policy
DROP POLICY IF EXISTS "Users can insert own activations" ON public.activations;

-- Drop existing UPDATE policy
DROP POLICY IF EXISTS "Admins can update all activations" ON public.activations;

-- Recreate all policies with explicit auth.uid() IS NOT NULL checks

-- SELECT policies
CREATE POLICY "Users can view own activations" 
ON public.activations 
FOR SELECT 
USING ((auth.uid() IS NOT NULL) AND (auth.uid() = user_id));

CREATE POLICY "Admins can view all activations" 
ON public.activations 
FOR SELECT 
USING ((auth.uid() IS NOT NULL) AND has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Bot admins can view customer activations" 
ON public.activations 
FOR SELECT 
USING ((auth.uid() IS NOT NULL) AND (source_bot_id IN ( 
  SELECT bot_admins.bot_id FROM bot_admins WHERE (bot_admins.user_id = auth.uid())
)));

CREATE POLICY "Bot owners can view their customer activations" 
ON public.activations 
FOR SELECT 
USING ((auth.uid() IS NOT NULL) AND (source_bot_id IN ( 
  SELECT telegram_bots.id FROM telegram_bots WHERE (telegram_bots.owner_id = auth.uid())
)));

-- INSERT policy
CREATE POLICY "Users can insert own activations" 
ON public.activations 
FOR INSERT 
WITH CHECK ((auth.uid() IS NOT NULL) AND (auth.uid() = user_id));

-- UPDATE policy
CREATE POLICY "Admins can update all activations" 
ON public.activations 
FOR UPDATE 
USING ((auth.uid() IS NOT NULL) AND has_role(auth.uid(), 'admin'::app_role));