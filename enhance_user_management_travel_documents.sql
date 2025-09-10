-- Enhance user_management table with travel document fields for flight booking integration
-- This SQL script adds comprehensive travel document tracking to the user_management table

-- Add passport and travel document fields to user_management table
ALTER TABLE public.user_management
ADD COLUMN IF NOT EXISTS passport_number CHARACTER VARYING(50),
ADD COLUMN IF NOT EXISTS passport_expiry_date DATE,
ADD COLUMN IF NOT EXISTS passport_issue_date DATE,
ADD COLUMN IF NOT EXISTS passport_issuing_country CHARACTER VARYING(100),
ADD COLUMN IF NOT EXISTS alternative_travel_docs JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS medical_info JSONB DEFAULT '{}'::jsonb,
ADD COLUMN IF NOT EXISTS dietary_restrictions TEXT[],
ADD COLUMN IF NOT EXISTS special_assistance TEXT,
ADD COLUMN IF NOT EXISTS date_of_birth DATE,
ADD COLUMN IF NOT EXISTS gender CHARACTER VARYING(20),
ADD COLUMN IF NOT EXISTS nationality CHARACTER VARYING(100),
ADD COLUMN IF NOT EXISTS residence_country CHARACTER VARYING(100),
ADD COLUMN IF NOT EXISTS title CHARACTER VARYING(20);

-- Note: visa_requirements, frequent_flyer_programs, and user_preferences already exist as JSONB fields in the original schema

-- Add indexes for better query performance on travel document fields
CREATE INDEX IF NOT EXISTS idx_user_management_passport_number ON public.user_management (passport_number);
CREATE INDEX IF NOT EXISTS idx_user_management_passport_expiry ON public.user_management (passport_expiry_date);
CREATE INDEX IF NOT EXISTS idx_user_management_passport_issuing_country ON public.user_management (passport_issuing_country);
CREATE INDEX IF NOT EXISTS idx_user_management_alterative_travel_docs ON public.user_management USING GIN (alternative_travel_docs);
CREATE INDEX IF NOT EXISTS idx_user_management_visa_requirements ON public.user_management USING GIN (visa_requirements);
CREATE INDEX IF NOT EXISTS idx_user_management_frequent_flyer_programs ON public.user_management USING GIN (frequent_flyer_programs);

-- Add constraints for data validation (commented out to avoid errors with existing data)
-- Uncomment these after reviewing existing data and adjusting as needed:
/*
ALTER TABLE public.user_management
ADD CONSTRAINT chk_gender_value CHECK (gender IS NULL OR gender IN ('male', 'female', 'other', 'prefer_not_to_say')),
ADD CONSTRAINT chk_title_value CHECK (title IS NULL OR title IN ('Mr', 'Mrs', 'Ms', 'Dr', 'Prof', 'Hon'));
*/

-- These date constraints may need adjustment based on existing data:
-- ADD CONSTRAINT chk_passport_expiry_date CHECK (passport_expiry_date > CURRENT_DATE),
-- ADD CONSTRAINT chk_passport_issue_date CHECK (passport_issue_date < CURRENT_DATE),

-- Add constraint to ensure passport expiry is after issue date
ALTER TABLE public.user_management
ADD CONSTRAINT chk_passport_dates_order CHECK (passport_issue_date IS NULL OR passport_expiry_date IS NULL OR passport_expiry_date > passport_issue_date);

-- Create a view for active users with travel documents for reporting
CREATE OR REPLACE VIEW public.active_users_travel_docs AS
SELECT
  user_id,
  email,
  full_name,
  passport_number,
  passport_expiry_date,
  passport_issuing_country,
  alternative_travel_docs,
  nationality,
  residence_country,
  emergency_contact,
  active,
  updated_at
FROM public.user_management
WHERE active = true
AND (passport_number IS NOT NULL OR JSONB_ARRAY_LENGTH(alternative_travel_docs) > 0);

-- Create a function to update passport expiry status
CREATE OR REPLACE FUNCTION get_passport_renewal_status()
RETURNS TABLE (
  user_id UUID,
  full_name TEXT,
  passport_number TEXT,
  expiry_date DATE,
  days_until_expiry INTEGER,
  renewal_status TEXT,
  action_required TEXT
)
AS $$
BEGIN
  RETURN QUERY
  SELECT
    um.user_id,
    um.full_name,
    um.passport_number,
    um.passport_expiry_date,
    (um.passport_expiry_date - CURRENT_DATE)::INTEGER as days_until_expiry,
    CASE
      WHEN um.passport_expiry_date <= CURRENT_DATE THEN 'EXPIRED'
      WHEN um.passport_expiry_date <= CURRENT_DATE + INTERVAL '30 days' THEN 'URGENT'
      WHEN um.passport_expiry_date <= CURRENT_DATE + INTERVAL '180 days' THEN 'SOON'
      ELSE 'VALID'
    END as renewal_status,
    CASE
      WHEN um.passport_expiry_date <= CURRENT_DATE THEN 'Passport expired - immediate renewal required'
      WHEN um.passport_expiry_date <= CURRENT_DATE + INTERVAL '30 days' THEN 'Renew passport within 30 days'
      WHEN um.passport_expiry_date <= CURRENT_DATE + INTERVAL '180 days' THEN 'Consider renewing passport within 6 months'
      ELSE NULL
    END as action_required
  FROM user_management um
  WHERE um.passport_number IS NOT NULL
  AND um.passport_expiry_date IS NOT NULL
  ORDER BY um.passport_expiry_date ASC;
END;
$$ LANGUAGE plpgsql;

-- Create a function to validate travel document completeness for booking
CREATE OR REPLACE FUNCTION validate_user_travel_readiness(user_id_param UUID, destination_country_code TEXT)
RETURNS TABLE (
  is_ready BOOLEAN,
  missing_docs TEXT[],
  valid_until DATE,
  visa_required BOOLEAN,
  warnings TEXT[]
)
AS $$
DECLARE
  user_record RECORD;
  visa_status RECORD;
  missing_docs TEXT[] := ARRAY[]::TEXT[];
  warnings TEXT[] := ARRAY[]::TEXT[];
  is_ready BOOLEAN := TRUE;
  passport_expiry DATE;
BEGIN
  -- Get user record
  SELECT * INTO user_record FROM user_management WHERE user_id = user_id_param;

  IF NOT FOUND THEN
    RETURN QUERY SELECT FALSE, ARRAY['User not found'::TEXT], NULL::DATE, FALSE, ARRAY[]::TEXT[];
    RETURN;
  END IF;

  -- Check passport validity
  IF user_record.passport_number IS NULL THEN
    missing_docs := missing_docs || 'Passport number not found';
    is_ready := FALSE;
  END IF;

  IF user_record.passport_expiry_date IS NULL THEN
    missing_docs := missing_docs || 'Passport expiry date not found';
    is_ready := FALSE;
  ELSE
    passport_expiry := user_record.passport_expiry_date;

    -- Check if passport expires soon
    IF passport_expiry <= CURRENT_DATE + INTERVAL '30 days' THEN
      warnings := warnings || 'Passport expires within 30 days';
      is_ready := FALSE;
    END IF;
  END IF;

  -- Check alternative documents if passport is missing
  IF user_record.passport_number IS NULL AND JSONB_ARRAY_LENGTH(user_record.alternative_travel_docs) = 0 THEN
    missing_docs := missing_docs || 'Alternative travel documents not found';
  END IF;

  -- Check emergency contact
  IF user_record.emergency_contact IS NULL OR user_record.emergency_contact = '{}'::jsonb THEN
    missing_docs := missing_docs || 'Emergency contact information missing';
  END IF;

  -- Simple visa requirement check (can be enhanced with visa_reqs_table lookup)
  visa_required := FALSE;
  CASE destination_country_code
    WHEN 'GB' THEN
      IF user_record.nationality IS NULL OR user_record.nationality != 'GBR' THEN
        visa_required := TRUE;
        warnings := warnings || 'Visa required for UK entry - please check specific requirements';
      END IF;
    WHEN 'AE' THEN
      IF user_record.nationality IS NULL OR user_record.nationality NOT IN ('ARE', 'GBR') THEN
        visa_required := TRUE;
        warnings := warnings || 'Visa on arrival or e-visa available for UAE';
      END IF;
    ELSE
      -- For other countries, assume visa might be required if not Schengen area
      NULL;
  END CASE;

  RETURN QUERY SELECT is_ready, missing_docs, passport_expiry, visa_required, warnings;

END;
$$ LANGUAGE plpgsql;

-- Create a trigger function to automatically update full_name when travel docs change
CREATE OR REPLACE FUNCTION update_full_name()
RETURNS TRIGGER AS $$
BEGIN
  IF COALESCE(NEW.first_name, '') != '' AND COALESCE(NEW.last_name, '') != '' THEN
    NEW.full_name := TRIM(NEW.first_name || ' ' || NEW.last_name);
  ELSE
    NEW.full_name := NULL;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Grant permissions (adjust based on your authentication setup)
GRANT SELECT, INSERT, UPDATE ON public.user_management TO anon, authenticated;
GRANT SELECT ON public.active_users_travel_docs TO anon, authenticated;

-- Comments for documentation
COMMENT ON COLUMN user_management.passport_number IS 'Primary passport number for international travel';
COMMENT ON COLUMN user_management.passport_expiry_date IS 'Passport expiry date - must be validated before booking flights';
COMMENT ON COLUMN user_management.alternative_travel_docs IS 'JSON array of alternative travel documents (visa, green card, resident permit, etc.)';
COMMENT ON COLUMN user_management.visa_requirements IS 'JSON array of visa requirements for different destinations';
COMMENT ON COLUMN user_management.frequent_flyer_programs IS 'JSON array of frequent flyer program memberships and account numbers';

-- Update RLS (Row Level Security) if you're using Supabase or similar
-- These permissions should be configured based on your authentication system

/*
-- Example RLS policies (adjust for your authentication system):
CREATE POLICY "Users can view their own travel documents" ON public.user_management
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own travel documents" ON public.user_management
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
*/
