-- Add new fields to telegram_bots for reseller functionality
ALTER TABLE public.telegram_bots 
ADD COLUMN IF NOT EXISTS status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'suspended'));

ALTER TABLE public.telegram_bots 
ADD COLUMN IF NOT EXISTS theme_config jsonb DEFAULT '{"primary_color": "#10B981", "welcome_message": "Bem-vindo!", "bot_description": "Números virtuais"}';

ALTER TABLE public.telegram_bots 
ADD COLUMN IF NOT EXISTS pending_balance numeric DEFAULT 0;

ALTER TABLE public.telegram_bots 
ADD COLUMN IF NOT EXISTS requested_at timestamp with time zone DEFAULT now();

ALTER TABLE public.telegram_bots 
ADD COLUMN IF NOT EXISTS approved_by uuid;

ALTER TABLE public.telegram_bots 
ADD COLUMN IF NOT EXISTS approved_at timestamp with time zone;

ALTER TABLE public.telegram_bots 
ADD COLUMN IF NOT EXISTS rejection_reason text;

-- Add index for faster lookups by status
CREATE INDEX IF NOT EXISTS idx_telegram_bots_status ON public.telegram_bots(status);

-- Add index for bot_username lookups (for multi-tenant)
CREATE INDEX IF NOT EXISTS idx_telegram_bots_username ON public.telegram_bots(bot_username);

-- Update RLS policies for telegram_bots to allow admins full control
CREATE POLICY "Admins can update any bot" 
ON public.telegram_bots 
FOR UPDATE 
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete any bot" 
ON public.telegram_bots 
FOR DELETE 
USING (has_role(auth.uid(), 'admin'::app_role));

-- Add policy for service role to manage bots (for edge functions)
CREATE POLICY "Service role can manage all bots" 
ON public.telegram_bots 
FOR ALL 
USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text);

-- Update bot_sales to track which sale is from reseller
ALTER TABLE public.bot_sales 
ADD COLUMN IF NOT EXISTS reseller_margin numeric DEFAULT 0;

ALTER TABLE public.bot_sales 
ADD COLUMN IF NOT EXISTS base_price numeric DEFAULT 0;