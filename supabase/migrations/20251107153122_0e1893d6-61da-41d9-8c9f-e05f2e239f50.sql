-- Create user restrictions table
CREATE TABLE public.user_restrictions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  restricted_by uuid NOT NULL REFERENCES auth.users(id),
  restriction_type text NOT NULL DEFAULT 'service_purchase',
  reason text,
  restricted_until timestamp with time zone NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.user_restrictions ENABLE ROW LEVEL SECURITY;

-- Policies for user restrictions
CREATE POLICY "Admins can view all restrictions"
ON public.user_restrictions FOR SELECT
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can create restrictions"
ON public.user_restrictions FOR INSERT
WITH CHECK (
  has_role(auth.uid(), 'admin'::app_role) AND
  auth.uid() = restricted_by
);

CREATE POLICY "Admins can delete restrictions"
ON public.user_restrictions FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create index for better performance
CREATE INDEX idx_user_restrictions_user_id ON public.user_restrictions(user_id);
CREATE INDEX idx_user_restrictions_until ON public.user_restrictions(restricted_until);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.user_restrictions;