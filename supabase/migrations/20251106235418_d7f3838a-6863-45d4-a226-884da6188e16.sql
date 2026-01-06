-- Create table for user favorite services
CREATE TABLE public.user_favorite_services (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  service_code text NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  UNIQUE(user_id, service_code)
);

-- Enable RLS
ALTER TABLE public.user_favorite_services ENABLE ROW LEVEL SECURITY;

-- Users can view their own favorites
CREATE POLICY "Users can view own favorites"
ON public.user_favorite_services
FOR SELECT
USING (auth.uid() = user_id);

-- Users can insert their own favorites
CREATE POLICY "Users can insert own favorites"
ON public.user_favorite_services
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can delete their own favorites
CREATE POLICY "Users can delete own favorites"
ON public.user_favorite_services
FOR DELETE
USING (auth.uid() = user_id);

-- Update the handle_new_user function to add default favorites
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Insert profile
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name'
  );
  
  -- Insert user role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (new.id, 'user');
  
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