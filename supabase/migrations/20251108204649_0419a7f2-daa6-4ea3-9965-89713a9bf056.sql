-- Reset all services with profit_margin = 0 to NULL so they use global margin
UPDATE services 
SET profit_margin = NULL 
WHERE profit_margin = 0;

-- Add comment for future reference
COMMENT ON COLUMN services.profit_margin IS 'Individual profit margin for this service. NULL or 0 means use global margin from system_settings.';