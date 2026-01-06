-- Remove the overly permissive policy
DROP POLICY IF EXISTS "Users can view broadcasts sent to them or to all users" ON public.admin_broadcasts;

-- Create a more restrictive policy - users only see broadcasts targeted to them specifically
CREATE POLICY "Users can view broadcasts targeted to them"
ON public.admin_broadcasts
FOR SELECT
USING (auth.uid() = target_user_id);