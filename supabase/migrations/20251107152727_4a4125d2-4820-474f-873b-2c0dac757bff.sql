-- Drop the existing policy
DROP POLICY IF EXISTS "Admins can insert broadcasts" ON public.admin_broadcasts;

-- Create corrected policy
CREATE POLICY "Admins can insert broadcasts"
ON public.admin_broadcasts FOR INSERT
WITH CHECK (
  has_role(auth.uid(), 'admin'::app_role) AND
  auth.uid() = admin_id
);