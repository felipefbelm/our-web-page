-- Add terms acceptance fields to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS accepted_terms boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS accepted_terms_at timestamp with time zone;

-- Add comment for documentation
COMMENT ON COLUMN public.profiles.accepted_terms IS 'Whether user has accepted terms of service';
COMMENT ON COLUMN public.profiles.accepted_terms_at IS 'Timestamp when user accepted terms of service';