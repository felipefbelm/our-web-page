-- Create broadcast progress tracking table
CREATE TABLE IF NOT EXISTS public.broadcast_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  broadcast_id uuid NOT NULL,
  total_users integer NOT NULL DEFAULT 0,
  processed integer NOT NULL DEFAULT 0,
  sent integer NOT NULL DEFAULT 0,
  failed integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'running',
  started_at timestamp with time zone NOT NULL DEFAULT now(),
  completed_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.broadcast_progress ENABLE ROW LEVEL SECURITY;

-- Admins can view all progress
CREATE POLICY "Admins can view broadcast progress"
ON public.broadcast_progress
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'));

-- Service role can manage progress
CREATE POLICY "Service role can manage broadcast progress"
ON public.broadcast_progress
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Add updated_at trigger
CREATE TRIGGER update_broadcast_progress_updated_at
BEFORE UPDATE ON public.broadcast_progress
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.broadcast_progress;