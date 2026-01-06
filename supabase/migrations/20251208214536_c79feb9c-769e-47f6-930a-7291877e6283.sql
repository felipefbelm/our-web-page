-- Remove the public policy that exposes services to everyone
DROP POLICY IF EXISTS "Anyone can view active services" ON public.services;

-- Create a policy that only allows authenticated users to view active services
CREATE POLICY "Authenticated users can view active services"
ON public.services
FOR SELECT
TO authenticated
USING (is_active = true);