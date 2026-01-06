-- Promote current user to admin
INSERT INTO public.user_roles (user_id, role)
VALUES ('ce999147-838f-42d8-ac24-8a782d1d03ab', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;

-- Update handle_new_user function to make first user admin automatically
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  admin_exists boolean;
BEGIN
  -- Insert profile
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name'
  );
  
  -- Check if any admin exists
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles WHERE role = 'admin'
  ) INTO admin_exists;
  
  -- Insert user role (admin if first user, otherwise user)
  IF admin_exists THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (new.id, 'user');
  ELSE
    INSERT INTO public.user_roles (user_id, role)
    VALUES (new.id, 'admin');
  END IF;
  
  -- Insert default favorite services (WhatsApp, Telegram, Instagram, Google)
  INSERT INTO public.user_favorite_services (user_id, service_code)
  VALUES 
    (new.id, 'wa'),
    (new.id, 'tg'),
    (new.id, 'ig'),
    (new.id, 'go');
  
  RETURN new;
END;
$$;