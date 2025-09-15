-- Create the procurement_voice_calls table for tracking voice calls with suppliers
CREATE TABLE IF NOT EXISTS procurement_voice_calls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    supplier_id UUID REFERENCES suppliers(id),
    supplier_name VARCHAR(255),
    contact_person VARCHAR(255),
    phone VARCHAR(50),
    user_id UUID REFERENCES user_management(user_id),
    call_purpose VARCHAR(100) NOT NULL,
    call_notes TEXT,
    call_status VARCHAR(50) DEFAULT 'pending' CHECK (call_status IN ('pending', 'initiated', 'completed', 'failed', 'cancelled')),
    call_duration INTEGER DEFAULT 0,
    call_recording_url TEXT,
    documents UUID[], -- Array of document IDs for reference
    twilio_call_sid VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_voice_calls_supplier ON procurement_voice_calls(supplier_id);
CREATE INDEX IF NOT EXISTS idx_voice_calls_user ON procurement_voice_calls(user_id);
CREATE INDEX IF NOT EXISTS idx_voice_calls_status ON procurement_voice_calls(call_status);
CREATE INDEX IF NOT EXISTS idx_voice_calls_purpose ON procurement_voice_calls(call_purpose);
CREATE INDEX IF NOT EXISTS idx_voice_calls_created_at ON procurement_voice_calls(created_at);

-- Add comments for table and columns
COMMENT ON TABLE procurement_voice_calls IS 'Table to track voice calls made to suppliers in procurement';
COMMENT ON COLUMN procurement_voice_calls.supplier_id IS 'Reference to the supplier being called';
COMMENT ON COLUMN procurement_voice_calls.supplier_name IS 'Supplier name at time of call';
COMMENT ON COLUMN procurement_voice_calls.contact_person IS 'Contact person at time of call';
COMMENT ON COLUMN procurement_voice_calls.phone IS 'Phone number used for the call';
COMMENT ON COLUMN procurement_voice_calls.user_id IS 'User who initiated the call';
COMMENT ON COLUMN procurement_voice_calls.call_purpose IS 'Purpose of the call (price negotiation, contract discussion, etc.)';
COMMENT ON COLUMN procurement_voice_calls.call_notes IS 'Notes about the call content and outcomes';
COMMENT ON COLUMN procurement_voice_calls.call_status IS 'Current status of the call';
COMMENT ON COLUMN procurement_voice_calls.call_duration IS 'Duration of the call in seconds';
COMMENT ON COLUMN procurement_voice_calls.call_recording_url IS 'URL to call recording (if available)';
COMMENT ON COLUMN procurement_voice_calls.documents IS 'Array of document IDs referenced during the call';
COMMENT ON COLUMN procurement_voice_calls.twilio_call_sid IS 'Twilio Call SID for tracking';

-- Add RLS policies
ALTER TABLE procurement_voice_calls ENABLE ROW LEVEL SECURITY;

-- Policy for user data access
CREATE POLICY "Users can view their own voice calls" ON procurement_voice_calls
    FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view voice calls for their suppliers" ON procurement_voice_calls
    FOR SELECT USING (
        EXISTS (
            SELECT 1 
            FROM suppliers s 
            WHERE s.id = procurement_voice_calls.supplier_id 
            AND EXISTS (
                SELECT 1 
                FROM user_role_assignments ura
                WHERE ura.user_id = auth.uid() 
                AND ura.company_id::text = s.company_id::text
                AND ura.is_active = true
            )
        )
    );

-- Additional policy for admins to view all voice calls
CREATE POLICY "Admins can view all voice calls" ON procurement_voice_calls
    FOR SELECT USING (
        EXISTS (
            SELECT 1 
            FROM user_role_assignments ura
            WHERE ura.user_id = auth.uid() 
            AND ura.role_name = 'admin'
            AND ura.is_active = true
        )
    );

-- Grant permissions
GRANT ALL ON procurement_voice_calls TO authenticated;

-- Add trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_procurement_voice_calls_updated_at ON procurement_voice_calls;
CREATE TRIGGER update_procurement_voice_calls_updated_at 
    BEFORE UPDATE ON procurement_voice_calls 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Verification
SELECT 'Voice calls table created successfully' as status;
