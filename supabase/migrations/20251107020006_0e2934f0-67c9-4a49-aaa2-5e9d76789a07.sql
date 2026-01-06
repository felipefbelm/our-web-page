-- Create system_settings table to store application configuration
CREATE TABLE IF NOT EXISTS public.system_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL,
  description TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_by UUID REFERENCES auth.users(id)
);

-- Enable RLS
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;

-- Only admins can view settings
CREATE POLICY "Admins can view system settings"
  ON public.system_settings
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Only admins can update settings
CREATE POLICY "Admins can update system settings"
  ON public.system_settings
  FOR UPDATE
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Only admins can insert settings
CREATE POLICY "Admins can insert system settings"
  ON public.system_settings
  FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Insert default settings
INSERT INTO public.system_settings (key, value, description) VALUES
  ('financial', '{"profitMargin": 15, "minRecharge": 10, "serviceFee": 0}', 'Financial settings including profit margin and fees'),
  ('activation', '{"defaultExpiration": 20, "maxSmsAttempts": 3, "autoCancel": true}', 'Activation settings including expiration time and SMS attempts'),
  ('referral', '{"bonusPercentage": 10, "minPayout": 50, "enabled": true}', 'Referral program settings'),
  ('api', '{"provider": "sms-activate", "timeout": 30, "retryAttempts": 3}', 'API configuration and connection settings'),
  ('notifications', '{"emailEnabled": true, "smsEnabled": false, "webhookEnabled": false}', 'Notification settings for different channels')
ON CONFLICT (key) DO NOTHING;

-- Create trigger to update updated_at
CREATE TRIGGER update_system_settings_updated_at
  BEFORE UPDATE ON public.system_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();