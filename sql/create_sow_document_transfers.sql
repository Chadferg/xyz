-- Create SOW Document Transfers Table
-- This table tracks the conversion and transfer of Scope of Work documents to HTML formats

CREATE TABLE IF NOT EXISTS public.sow_document_transfers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Source SOW reference
    scope_of_work_id UUID REFERENCES scope_of_work(id) ON DELETE CASCADE NOT NULL,

    -- Document type and metadata
    document_type VARCHAR(50) NOT NULL CHECK (document_type IN ('purchase_order', 'work_order', 'service_order')),
    document_title TEXT NOT NULL,
    document_version VARCHAR(20) DEFAULT '1.0',

    -- Generated content and URLs
    html_content TEXT,
    css_styles TEXT,
    generated_pdf_url TEXT,
    cloud_storage_url TEXT,

    -- Generation and approval tracking
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    last_modified_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    generated_by UUID REFERENCES user_management(user_id),
    approved_by UUID REFERENCES user_management(user_id),
    approval_status VARCHAR(20) DEFAULT 'draft' CHECK (approval_status IN ('draft', 'pending_approval', 'approved', 'rejected')),

    -- Routing and signature tracking
    routed_for_signature BOOLEAN DEFAULT FALSE,
    signature_status VARCHAR(20) DEFAULT 'not_started' CHECK (signature_status IN ('not_started', 'pending', 'signed', 'rejected', 'expired')),
    route_id UUID, -- Reference to signature routing workflow

    -- Status and metadata
    transfer_status VARCHAR(20) DEFAULT 'processing' CHECK (transfer_status IN ('processing', 'completed', 'failed', 'cancelled')),
    processing_errors TEXT,
    file_size_bytes INTEGER,
    content_hash VARCHAR(64), -- For integrity checking

    -- Audit fields
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- Constraints
    CONSTRAINT valid_content CHECK (html_content IS NOT NULL OR transfer_status = 'failed')
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_sow_transfers_sow ON public.sow_document_transfers(scope_of_work_id);
CREATE INDEX IF NOT EXISTS idx_sow_transfers_type ON public.sow_document_transfers(document_type);
CREATE INDEX IF NOT EXISTS idx_sow_transfers_status ON public.sow_document_transfers(transfer_status);
CREATE INDEX IF NOT EXISTS idx_sow_transfers_generated_by ON public.sow_document_transfers(generated_by);
CREATE INDEX IF NOT EXISTS idx_sow_transfers_approved_by ON public.sow_document_transfers(approved_by);
CREATE INDEX IF NOT EXISTS idx_sow_transfers_route ON public.sow_document_transfers(route_id);

-- Create updated_at trigger
CREATE TRIGGER update_sow_transfers_updated_at
    BEFORE UPDATE ON public.sow_document_transfers
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- RLS Policies
ALTER TABLE public.sow_document_transfers ENABLE ROW LEVEL SECURITY;

-- Policy for users to see their own transfers
CREATE POLICY "Users can view their own transfers" ON public.sow_document_transfers
    FOR SELECT USING (auth.uid() = generated_by);

-- Policy for approvers to see transfers they need to approve
CREATE POLICY "Approvers can view transfers for approval" ON public.sow_document_transfers
    FOR SELECT USING (
        approval_status IN ('pending_approval', 'approved')
        AND auth.uid() IN (
            SELECT user_id FROM approval_instances
            WHERE document_id = sow_document_transfers.id::text
        )
    );

-- Policy for admins to view all transfers
CREATE POLICY "Admins can view all transfers" ON public.sow_document_transfers
    FOR ALL USING (
        auth.uid() IN (
            SELECT user_id FROM user_roles
            WHERE role_id IN (
                SELECT id FROM roles WHERE name IN ('admin', 'procurement_manager')
            )
        )
    );

-- Grants
GRANT SELECT, INSERT, UPDATE, DELETE ON public.sow_document_transfers TO authenticated;

-- Comments
COMMENT ON TABLE public.sow_document_transfers IS 'Tracks the conversion and transfer of Scope of Work documents to various HTML formats (Purchase Orders, Work Orders, Service Orders)';
COMMENT ON COLUMN public.sow_document_transfers.html_content IS 'Generated HTML content of the document';
COMMENT ON COLUMN public.sow_document_transfers.css_styles IS 'Embedded or referenced CSS styles for the document';
COMMENT ON COLUMN public.sow_document_transfers.generated_pdf_url IS 'URL to generated PDF version if available';
COMMENT ON COLUMN public.sow_document_transfers.cloud_storage_url IS 'URL to cloud storage location for sharing';
COMMENT ON COLUMN public.sow_document_transfers.route_id IS 'Reference to signature workflow routing system';

-- Insert sample data for testing
INSERT INTO public.sow_document_transfers (scope_of_work_id, document_type, document_title, transfer_status, approval_status) VALUES
    ((SELECT id FROM scope_of_work LIMIT 1), 'purchase_order', 'Sample Purchase Order Transfer', 'completed', 'approved'),
    ((SELECT id FROM scope_of_work LIMIT 1 OFFSET 1), 'work_order', 'Sample Work Order Transfer', 'processing', 'pending_approval')
ON CONFLICT DO NOTHING;
