-- Add working hours and holidays to clinics table
ALTER TABLE clinics 
ADD COLUMN IF NOT EXISTS working_hours jsonb DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS holidays jsonb DEFAULT '[]'::jsonb;
