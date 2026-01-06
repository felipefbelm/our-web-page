-- Insert reseller settings if not exists
INSERT INTO public.system_settings (key, value, description)
VALUES (
  'reseller',
  '{"resellerDiscount": 20, "minWithdrawal": 10, "enabled": true}'::jsonb,
  'Configurações do programa de revendedores'
)
ON CONFLICT (key) DO NOTHING;