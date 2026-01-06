-- Add cursor tracking to telegram_recurring_broadcast table
ALTER TABLE public.telegram_recurring_broadcast
ADD COLUMN last_cursor bigint DEFAULT NULL;

COMMENT ON COLUMN public.telegram_recurring_broadcast.last_cursor IS 'Last telegram_id processed in the current broadcast cycle';