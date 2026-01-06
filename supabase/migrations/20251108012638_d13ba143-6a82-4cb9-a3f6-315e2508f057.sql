-- Update handle_new_user trigger to read referred_by from metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  admin_exists boolean;
  referrer_uuid uuid;
BEGIN
  -- Extract referred_by from metadata if present
  referrer_uuid := NULL;
  IF new.raw_user_meta_data->>'referred_by' IS NOT NULL THEN
    -- Validate it's a valid UUID and exists in profiles
    BEGIN
      referrer_uuid := (new.raw_user_meta_data->>'referred_by')::uuid;
      
      -- Check if referrer exists and is not the same user (prevent self-referral)
      IF referrer_uuid = new.id THEN
        referrer_uuid := NULL;
      ELSIF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = referrer_uuid) THEN
        referrer_uuid := NULL;
      END IF;
    EXCEPTION WHEN others THEN
      referrer_uuid := NULL;
    END;
  END IF;
  
  -- Insert profile with referred_by
  INSERT INTO public.profiles (id, email, full_name, referred_by)
  VALUES (
    new.id,
    new.email,
    new.raw_user_meta_data->>'full_name',
    referrer_uuid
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
$function$;