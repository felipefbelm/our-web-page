-- Add migration_pending column to profiles table
ALTER TABLE profiles 
ADD COLUMN migration_pending BOOLEAN DEFAULT false;

-- Create index for faster lookups of pending migrations
CREATE INDEX idx_profiles_migration_pending 
ON profiles(telegram_id) 
WHERE migration_pending = true;

COMMENT ON COLUMN profiles.migration_pending IS 'Marca usuários migrados do bot antigo que ainda precisam fornecer email';