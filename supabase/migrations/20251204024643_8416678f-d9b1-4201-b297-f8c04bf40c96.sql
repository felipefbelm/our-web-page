-- Create bot_admins table
CREATE TABLE public.bot_admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bot_id uuid NOT NULL REFERENCES telegram_bots(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  assigned_by uuid NOT NULL,
  assigned_at timestamp with time zone DEFAULT now(),
  role text DEFAULT 'admin',
  UNIQUE (bot_id, user_id)
);

-- Indexes for performance
CREATE INDEX idx_bot_admins_bot_id ON bot_admins(bot_id);
CREATE INDEX idx_bot_admins_user_id ON bot_admins(user_id);

-- Enable RLS
ALTER TABLE bot_admins ENABLE ROW LEVEL SECURITY;

-- RLS policies for bot_admins
CREATE POLICY "Bot admins can view their assignments"
ON bot_admins FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY "Global admins can manage bot admins"
ON bot_admins FOR ALL
USING (has_role(auth.uid(), 'admin'))
WITH CHECK (has_role(auth.uid(), 'admin'));

-- Function to check if user is admin of a specific bot
CREATE OR REPLACE FUNCTION public.is_bot_admin(_user_id uuid, _bot_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.bot_admins
    WHERE user_id = _user_id AND bot_id = _bot_id
  ) OR EXISTS (
    SELECT 1 FROM public.telegram_bots
    WHERE id = _bot_id AND owner_id = _user_id
  )
$$;

-- Update RLS policies for profiles to include bot admins
CREATE POLICY "Bot admins can view their customers"
ON profiles FOR SELECT
USING (
  source_bot_id IN (
    SELECT bot_id FROM bot_admins WHERE user_id = auth.uid()
  )
);

-- Update RLS policies for transactions to include bot admins
CREATE POLICY "Bot admins can view customer transactions"
ON transactions FOR SELECT
USING (
  source_bot_id IN (
    SELECT bot_id FROM bot_admins WHERE user_id = auth.uid()
  )
);

-- Update RLS policies for activations to include bot admins
CREATE POLICY "Bot admins can view customer activations"
ON activations FOR SELECT
USING (
  source_bot_id IN (
    SELECT bot_id FROM bot_admins WHERE user_id = auth.uid()
  )
);

-- Bot admins can update their bots settings (margin, theme)
CREATE POLICY "Bot admins can update their bots"
ON telegram_bots FOR UPDATE
USING (
  id IN (SELECT bot_id FROM bot_admins WHERE user_id = auth.uid())
);

-- Bot admins can view their bots
CREATE POLICY "Bot admins can view their bots"
ON telegram_bots FOR SELECT
USING (
  id IN (SELECT bot_id FROM bot_admins WHERE user_id = auth.uid())
);