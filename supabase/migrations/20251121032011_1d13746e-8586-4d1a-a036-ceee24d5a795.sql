-- Create table for recurring telegram broadcasts configuration
CREATE TABLE IF NOT EXISTS public.telegram_recurring_broadcast (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  is_active BOOLEAN NOT NULL DEFAULT false,
  interval_minutes INTEGER NOT NULL DEFAULT 60,
  message TEXT NOT NULL,
  image_url TEXT,
  last_sent_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID NOT NULL
);

-- Enable RLS
ALTER TABLE public.telegram_recurring_broadcast ENABLE ROW LEVEL SECURITY;

-- Admin can view
CREATE POLICY "Admins can view recurring broadcasts"
  ON public.telegram_recurring_broadcast
  FOR SELECT
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Admin can insert
CREATE POLICY "Admins can insert recurring broadcasts"
  ON public.telegram_recurring_broadcast
  FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) AND auth.uid() = created_by);

-- Admin can update
CREATE POLICY "Admins can update recurring broadcasts"
  ON public.telegram_recurring_broadcast
  FOR UPDATE
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Admin can delete
CREATE POLICY "Admins can delete recurring broadcasts"
  ON public.telegram_recurring_broadcast
  FOR DELETE
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Service role can manage
CREATE POLICY "Service role can manage recurring broadcasts"
  ON public.telegram_recurring_broadcast
  FOR ALL
  USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text);

-- Trigger to update updated_at
CREATE TRIGGER update_telegram_recurring_broadcast_updated_at
  BEFORE UPDATE ON public.telegram_recurring_broadcast
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Table to store message IDs sent by recurring broadcast
CREATE TABLE IF NOT EXISTS public.telegram_recurring_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_id BIGINT NOT NULL,
  message_id INTEGER NOT NULL,
  sent_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(telegram_id, message_id)
);

-- Enable RLS
ALTER TABLE public.telegram_recurring_messages ENABLE ROW LEVEL SECURITY;

-- Service role can manage
CREATE POLICY "Service role can manage recurring messages"
  ON public.telegram_recurring_messages
  FOR ALL
  USING ((auth.jwt() ->> 'role'::text) = 'service_role'::text);