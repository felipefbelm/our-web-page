-- Add profit_margin column to services table
ALTER TABLE public.services 
ADD COLUMN profit_margin numeric DEFAULT 0 CHECK (profit_margin >= 0 AND profit_margin <= 100);

COMMENT ON COLUMN public.services.profit_margin IS 'Margem de lucro individual do serviço em porcentagem (0-100)';

-- Add unique_id to profiles table
ALTER TABLE public.profiles 
ADD COLUMN unique_id integer UNIQUE;

-- Create sequence for unique_id
CREATE SEQUENCE IF NOT EXISTS profiles_unique_id_seq START WITH 1000;

-- Function to generate unique_id on profile creation
CREATE OR REPLACE FUNCTION generate_unique_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.unique_id IS NULL THEN
    NEW.unique_id := nextval('profiles_unique_id_seq');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate unique_id
CREATE TRIGGER set_unique_id_on_insert
BEFORE INSERT ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION generate_unique_id();

-- Update existing profiles with unique_id
UPDATE public.profiles
SET unique_id = nextval('profiles_unique_id_seq')
WHERE unique_id IS NULL;