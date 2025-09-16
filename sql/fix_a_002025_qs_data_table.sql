-- =======================================================
-- FIX SUPABASE TABLE a_002025_qs_data
-- Ensure table exists with correct structure for quantity surveying
-- =======================================================

-- First, check if table exists and its structure
DO $$
BEGIN
    -- Check if table exists
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name = 'a_002025_qs_data'
    ) THEN

        -- Create the table if it doesn't exist
        CREATE TABLE public.a_002025_qs_data (
            id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
            created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
            updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()),

            -- Document Control References
            doc_control_document_id uuid,
            document_version_used integer,

            -- Core data classification
            data_type text NOT NULL CHECK (data_type IN ('drawing', 'measurement')) DEFAULT 'measurement',

            -- Drawing data (when data_type = 'drawing')
            title text,
            scale text,
            approval_status text DEFAULT 'draft',

            -- Measurement data (when data_type = 'measurement')
            measurement_type text,
            value numeric,
            unit text,
            element_type text,
            element_identifier text,
            coordinate_reference jsonb,
            grid_location text,
            room_relation jsonb,
            drawing_id text,
            measured_by text,
            measured_at timestamp with time zone DEFAULT now(),
            recorded_by text DEFAULT 'system',
            recorded_at timestamp with time zone DEFAULT now(),
            status text DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'approved', 'rejected')),

            -- Compliance and standards
            asaqs_compliant boolean DEFAULT false,
            sans_compliant boolean DEFAULT false,
            cidb_compliant boolean DEFAULT false,

            -- Audit trail
            verification_criteria jsonb,
            conformity_check jsonb,
            contract_reference text,
            specification_reference text,
            compliance_certificate jsonb,

            -- Professional information
            recorded_by_professional_uuid text,

            -- Metadata
            project_id uuid,
            organization_id uuid,
            workspace_id uuid,

            -- Digital integrity
            digital_signature text,
            hash_verification text,

            -- Search and indexes
            search_vector tsvector
        );

        -- Create indexes
        CREATE INDEX idx_a_002025_qs_data_data_type ON a_002025_qs_data(data_type);
        CREATE INDEX idx_a_002025_qs_data_status ON a_002025_qs_data(status);
        CREATE INDEX idx_a_002025_qs_data_drawing_id ON a_002025_qs_data(drawing_id);
        CREATE INDEX idx_a_002025_qs_data_project ON a_002025_qs_data(project_id);
        CREATE INDEX idx_a_002025_qs_data_org ON a_002025_qs_data(organization_id);

        -- Enable RLS
        ALTER TABLE public.a_002025_qs_data ENABLE ROW LEVEL SECURITY;

        -- Simple RLS policy for development
        CREATE POLICY "Allow authenticated users full access" ON public.a_002025_qs_data
            FOR ALL USING (true);

        RAISE NOTICE 'Table a_002025_qs_data created successfully';

    ELSE
        -- Table exists, check and add missing columns
        RAISE NOTICE 'Table a_002025_qs_data already exists, checking columns...';

        -- Add data_type column if missing
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public'
            AND table_name = 'a_002025_qs_data'
            AND column_name = 'data_type'
        ) THEN
            ALTER TABLE public.a_002025_qs_data ADD COLUMN data_type text DEFAULT 'measurement';
            RAISE NOTICE 'Added data_type column';
        END IF;

        -- Add title column if missing
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public'
            AND table_name = 'a_002025_qs_data'
            AND column_name = 'title'
        ) THEN
            ALTER TABLE public.a_002025_qs_data ADD COLUMN title text;
            RAISE NOTICE 'Added title column';
        END IF;

        -- CRITICAL: Add scale column if missing
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public'
            AND table_name = 'a_002025_qs_data'
            AND column_name = 'scale'
        ) THEN
            ALTER TABLE public.a_002025_qs_data ADD COLUMN scale text;
            RAISE NOTICE 'Added scale column';
        END IF;

        -- Add approval_status column if missing
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns
            WHERE table_schema = 'public'
            AND table_name = 'a_002025_qs_data'
            AND column_name = 'approval_status'
        ) THEN
            ALTER TABLE public.a_002025_qs_data ADD COLUMN approval_status text DEFAULT 'draft';
            RAISE NOTICE 'Added approval_status column';
        END IF;

        -- Add measurement columns
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'a_002025_qs_data' AND column_name = 'measurement_type') THEN
            ALTER TABLE public.a_002025_qs_data ADD COLUMN measurement_type text;
        END IF;

        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'a_002025_qs_data' AND column_name = 'value') THEN
            ALTER TABLE public.a_002025_qs_data ADD COLUMN value numeric;
        END IF;

        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'a_002025_qs_data' AND column_name = 'unit') THEN
            ALTER TABLE public.a_002025_qs_data ADD COLUMN unit text;
        END IF;

        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'a_002025_qs_data' AND column_name = 'status') THEN
            ALTER TABLE public.a_002025_qs_data ADD COLUMN status text DEFAULT 'pending';
        END IF;

        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'a_002025_qs_data' AND column_name = 'element_type') THEN
            ALTER TABLE public.a_002025_qs_data ADD COLUMN element_type text;
        END IF;

        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'a_002025_qs_data' AND column_name = 'element_identifier') THEN
            ALTER TABLE public.a_002025_qs_data ADD COLUMN element_identifier text;
        END IF;

        -- Add asaqs_compliant column if missing
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'a_002025_qs_data' AND column_name = 'asaqs_compliant') THEN
            ALTER TABLE public.a_002025_qs_data ADD COLUMN asaqs_compliant boolean DEFAULT false;
        END IF;

        -- Add sans_compliant column if missing
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'a_002025_qs_data' AND column_name = 'sans_compliant') THEN
            ALTER TABLE public.a_002025_qs_data ADD COLUMN sans_compliant boolean DEFAULT false;
        END IF;

        -- Add measured_by column if missing
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'a_002025_qs_data' AND column_name = 'measured_by') THEN
            ALTER TABLE public.a_002025_qs_data ADD COLUMN measured_by text;
        END IF;

        -- Add recorded_by column if missing
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'a_002025_qs_data' AND column_name = 'recorded_by') THEN
            ALTER TABLE public.a_002025_qs_data ADD COLUMN recorded_by text DEFAULT 'system';
        END IF;

        RAISE NOTICE 'Table structure updated successfully';
    END IF;
END $$;

-- Insert sample data to ensure functionality
INSERT INTO public.a_002025_qs_data (data_type, title, scale, approval_status, measurement_type, value, unit, element_type, element_identifier, status, asaqs_compliant, sans_compliant, measured_by, recorded_by)
VALUES
    ('drawing', 'Ground Floor Layout - Architectural Plan', '1:50', 'approved', NULL, NULL, NULL, NULL, NULL, 'approved', true, false, 'System', 'System'),
    ('measurement', NULL, NULL, NULL, 'area_calculation', 25.5, 'm²', 'architectural', 'ROOM_101', 'verified', true, false, 'Jane Doe', 'System');

-- Verify table structure
SELECT
    'Table Check Results:' as check_type,
    table_name,
    COUNT(*) as column_count
FROM information_schema.columns
WHERE table_schema = 'public'
    AND table_name = 'a_002025_qs_data'
GROUP BY table_name;

-- Test the specific queries that were failing
SELECT
    'Drawings Query Test:' as test_type,
    COUNT(*) as drawing_count
FROM a_002025_qs_data
WHERE data_type = 'drawing';

SELECT
    'Measurements Query Test:' as test_type,
    COUNT(*) as measurement_count
FROM a_002025_qs_data
WHERE data_type = 'measurement';

-- Confirm RLS is enabled
SELECT
    'RLS Status Check:' as check_type,
    schemaname,
    tablename,
    rowsecurity as rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
    AND tablename = 'a_002025_qs_data';

-- Success message
SELECT '✅ SUPABASE TABLE FIXED SUCCESSFULLY!' as status;
COMMENT ON TABLE a_002025_qs_data IS 'QuantUM Quantity Surveying Data Table - Stores drawings and measurements with full audit trails and compliance tracking';
