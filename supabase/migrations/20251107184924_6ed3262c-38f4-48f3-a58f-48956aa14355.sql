-- Camada 1: Tabela de Rate Limiting
CREATE TABLE IF NOT EXISTS public.rate_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  ip_address text,
  action_type text NOT NULL,
  action_count integer DEFAULT 1,
  window_start timestamptz NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_rate_limits_user_action 
  ON public.rate_limits(user_id, action_type, window_start);
CREATE INDEX IF NOT EXISTS idx_rate_limits_ip_action 
  ON public.rate_limits(ip_address, action_type, window_start);

-- RLS
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all rate limits"
  ON public.rate_limits
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Service role can manage rate limits"
  ON public.rate_limits
  FOR ALL
  USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text);

-- Camada 2: Tabela de Risk Score
CREATE TABLE IF NOT EXISTS public.user_risk_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  risk_score integer DEFAULT 0 CHECK (risk_score >= 0 AND risk_score <= 100),
  factors jsonb DEFAULT '{}',
  last_calculated timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_risk_scores_user ON public.user_risk_scores(user_id);
CREATE INDEX IF NOT EXISTS idx_risk_scores_score ON public.user_risk_scores(risk_score);

ALTER TABLE public.user_risk_scores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all risk scores"
  ON public.user_risk_scores
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can view own risk score"
  ON public.user_risk_scores
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage risk scores"
  ON public.user_risk_scores
  FOR ALL
  USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text);

-- Camada 3: Tabela de Action Logs
CREATE TABLE IF NOT EXISTS public.action_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  ip_address text,
  user_agent text,
  action_type text NOT NULL,
  action_data jsonb,
  fingerprint text,
  timestamp timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_action_logs_user_time 
  ON public.action_logs(user_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_action_logs_fingerprint 
  ON public.action_logs(fingerprint, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_action_logs_ip 
  ON public.action_logs(ip_address, timestamp DESC);

ALTER TABLE public.action_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all action logs"
  ON public.action_logs
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Service role can manage action logs"
  ON public.action_logs
  FOR ALL
  USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text);