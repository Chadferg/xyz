/**
 * PRAGMATIC APPROACH: UUID Standardization Migration Plan
 * =======================================================
 *
 * Instead of removing the 'name' column (which could break things),
 * we'll implement a graceful migration to UUID-based retrieval.
 */

-- PHASE 1: Add UUID column if it doesn't exist (for backward compatibility)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'prompts' AND column_name = 'uuid_identifier'
    ) THEN
        -- Add a new UUID field that serves as the primary identifier
        ALTER TABLE public.prompts ADD COLUMN uuid_identifier UUID;
        UPDATE public.prompts SET uuid_identifier = gen_random_uuid() WHERE uuid_identifier IS NULL;
        ALTER TABLE public.prompts ALTER COLUMN uuid_identifier SET NOT NULL;
        ALTER TABLE public.prompts ADD CONSTRAINT unique_uuid_identifier UNIQUE(uuid_identifier);

        -- Create index for optimal UUID lookups
        CREATE INDEX IF NOT EXISTS idx_prompts_uuid_identifier ON public.prompts(uuid_identifier);
    END IF;
END $$;

-- PHASE 2: Create standardized UUID constants mapping
-- (This would be in your application constants file)

-- PHASE 3: Migrate existing retrieval patterns (IN APPLICATION CODE)
/*
PAST (Text-based - fragile):
```javascript
PromptsService.getPromptByKey('procurement_supplier_analysis_default')
```

FUTURE (UUID-based - robust):
```javascript
const promptId = '9df8ba44-3b44-4a2c-b8e0-880617b87c59'; // Supplier Analysis
fetch(`/api/prompts/id/${promptId}`);
```
*/

-- PHASE 4: Keep name column but deprecate it (optional)
/*
COMMENT ON COLUMN public.prompts.name IS
'DEPRECATED: Use uuid_identifier for new implementations. Kept for backward compatibility.';
*/

-- PHASE 5: Add trigger to auto-fold UUID if needed
/*
CREATE OR REPLACE FUNCTION populate_uuid_identifier()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.uuid_identifier IS NULL THEN
        NEW.uuid_identifier := gen_random_uuid();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER populate_uuid_on_insert
    BEFORE INSERT ON public.prompts
    FOR EACH ROW
    EXECUTE FUNCTION populate_uuid_identifier();
*/

COMMENT ON TABLE public.prompts IS
'AI prompt management system. UUIDs recommended for new implementations, names kept for compatibility.';
COMMENT ON COLUMN public.prompts.uuid_identifier IS
'Primary identifier for direct, guaranteed-unique prompt retrieval.';
COMMENT ON COLUMN public.prompts.name IS
'Legacy text identifier. Use uuid_identifier for new implementations.';
