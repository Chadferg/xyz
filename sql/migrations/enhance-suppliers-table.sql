-- Enhance suppliers table with additional fields for comprehensive supplier management
ALTER TABLE public.suppliers 
ADD COLUMN IF NOT EXISTS website TEXT,
ADD COLUMN IF NOT EXISTS approval_status TEXT DEFAULT 'pending' CHECK (approval_status IN ('pending', 'approved', 'rejected', 'under_review', 'suspended')),
ADD COLUMN IF NOT EXISTS goods_services TEXT,
ADD COLUMN IF NOT EXISTS rating DECIMAL(3,2) DEFAULT 0.00 CHECK (rating >= 0 AND rating <= 5),
ADD COLUMN IF NOT EXISTS completed_projects INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS registration_date DATE DEFAULT CURRENT_DATE,
ADD COLUMN IF NOT EXISTS last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
ADD COLUMN IF NOT EXISTS tax_number TEXT,
ADD COLUMN IF NOT EXISTS compliance_status TEXT DEFAULT 'pending_review' CHECK (compliance_status IN ('compliant', 'non_compliant', 'pending_review', 'under_investigation'));

-- Add indexes for better performance on new columns
CREATE INDEX IF NOT EXISTS idx_suppliers_website ON suppliers(website);
CREATE INDEX IF NOT EXISTS idx_suppliers_approval_status ON suppliers(approval_status);
CREATE INDEX IF NOT EXISTS idx_suppliers_rating ON suppliers(rating);
CREATE INDEX IF NOT EXISTS idx_suppliers_last_activity ON suppliers(last_activity);
CREATE INDEX IF NOT EXISTS idx_suppliers_compliance_status ON suppliers(compliance_status);

-- Add comments for the new columns
COMMENT ON COLUMN public.suppliers.website IS 'Supplier website URL';
COMMENT ON COLUMN public.suppliers.approval_status IS 'Current approval status of the supplier';
COMMENT ON COLUMN public.suppliers.goods_services IS 'Description of goods and services provided';
COMMENT ON COLUMN public.suppliers.rating IS 'Supplier rating (0-5 scale)';
COMMENT ON COLUMN public.suppliers.completed_projects IS 'Number of completed projects';
COMMENT ON COLUMN public.suppliers.registration_date IS 'Date when supplier was registered';
COMMENT ON COLUMN public.suppliers.last_activity IS 'Timestamp of last activity/update';
COMMENT ON COLUMN public.suppliers.tax_number IS 'Tax/VAT registration number';
COMMENT ON COLUMN public.suppliers.compliance_status IS 'Current compliance status';

-- Update existing suppliers to have default values
UPDATE public.suppliers 
SET approval_status = 'pending',
    registration_date = CURRENT_DATE,
    last_activity = NOW(),
    compliance_status = 'pending_review'
WHERE approval_status IS NULL 
   OR registration_date IS NULL 
   OR last_activity IS NULL 
   OR compliance_status IS NULL;

-- Add source tracking columns for scraping
ALTER TABLE public.suppliers 
ADD COLUMN IF NOT EXISTS source_url TEXT,
ADD COLUMN IF NOT EXISTS scrape_method TEXT,
ADD COLUMN IF NOT EXISTS scraped_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Add indexes for source tracking
CREATE INDEX IF NOT EXISTS idx_suppliers_source_url ON suppliers(source_url);
CREATE INDEX IF NOT EXISTS idx_suppliers_scraped_at ON suppliers(scraped_at);

-- Add comments for source tracking columns
COMMENT ON COLUMN public.suppliers.source_url IS 'URL where supplier information was scraped from';
COMMENT ON COLUMN public.suppliers.scrape_method IS 'Method used for scraping (e.g., tavily_search, manual)';
COMMENT ON COLUMN public.suppliers.scraped_at IS 'Timestamp when supplier was scraped';

-- Verification query
SELECT 'Suppliers table enhanced successfully' as status;
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'suppliers' 
AND column_name IN ('website', 'approval_status', 'goods_services', 'rating', 'completed_projects', 'registration_date', 'last_activity', 'tax_number', 'compliance_status', 'source_url', 'scrape_method', 'scraped_at')
ORDER BY ordinal_position;
