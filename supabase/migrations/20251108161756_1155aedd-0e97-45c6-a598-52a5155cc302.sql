-- Add is_pwa_user column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS is_pwa_user BOOLEAN DEFAULT false;

-- Add comment explaining the column
COMMENT ON COLUMN public.profiles.is_pwa_user IS 'Indicates if user accesses the app through installed PWA (Progressive Web App)';

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_profiles_is_pwa_user ON public.profiles(is_pwa_user) WHERE is_pwa_user = true;