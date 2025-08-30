-- CV Applications Table Schema for 01500 Human Resources
-- This table stores CV/job application data for the HR CV Processing system

-- Create the cv_applications table
CREATE TABLE IF NOT EXISTS cv_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Basic Application Info
    applicant_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    position VARCHAR(255) NOT NULL,
    department VARCHAR(100) DEFAULT 'Human Resources',
    
    -- Application Status
    status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN (
        'pending', 'under_review', 'interview_scheduled', 
        'approved', 'rejected', 'on_hold'
    )),
    
    -- Experience and Qualifications
    experience_years INTEGER DEFAULT 0,
    education_level VARCHAR(100),
    skills TEXT[],
    certifications TEXT[],
    
    -- Salary and Availability
    salary_expectation DECIMAL(10,2),
    currency VARCHAR(10) DEFAULT 'USD',
    availability_date DATE,
    employment_type VARCHAR(50) DEFAULT 'full_time' CHECK (employment_type IN (
        'full_time', 'part_time', 'contract', 'freelance', 'internship'
    )),
    
    -- Location Information
    location VARCHAR(255),
    remote_work_preference VARCHAR(50) DEFAULT 'hybrid' CHECK (remote_work_preference IN (
        'on_site', 'remote', 'hybrid'
    )),
    
    -- Application Documents
    cv_file_url TEXT,
    cover_letter_url TEXT,
    portfolio_url TEXT,
    additional_documents_urls TEXT[],
    
    -- Interview Process
    interview_stage VARCHAR(100) DEFAULT 'not_started',
    interview_date TIMESTAMP WITH TIME ZONE,
    interview_notes TEXT,
    interviewer_id UUID,
    
    -- Scoring and Evaluation
    technical_score INTEGER DEFAULT 0 CHECK (technical_score >= 0 AND technical_score <= 100),
    communication_score INTEGER DEFAULT 0 CHECK (communication_score >= 0 AND communication_score <= 100),
    culture_fit_score INTEGER DEFAULT 0 CHECK (culture_fit_score >= 0 AND culture_fit_score <= 100),
    overall_rating DECIMAL(3,2) DEFAULT 0.00 CHECK (overall_rating >= 0.00 AND overall_rating <= 5.00),
    
    -- HR Processing
    hr_notes TEXT,
    feedback TEXT,
    rejection_reason TEXT,
    
    -- Application Source and Tracking
    application_source VARCHAR(100) DEFAULT 'website',
    referral_source VARCHAR(255),
    priority_level VARCHAR(20) DEFAULT 'normal' CHECK (priority_level IN (
        'low', 'normal', 'high', 'urgent'
    )),
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    applied_date DATE DEFAULT CURRENT_DATE,
    last_contact_date DATE,
    
    -- Metadata
    created_by UUID,
    updated_by UUID,
    organization_id UUID,
    
    -- Additional JSON fields for flexibility
    additional_info JSONB DEFAULT '{}',
    custom_fields JSONB DEFAULT '{}'
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_cv_applications_status ON cv_applications(status);
CREATE INDEX IF NOT EXISTS idx_cv_applications_position ON cv_applications(position);
CREATE INDEX IF NOT EXISTS idx_cv_applications_department ON cv_applications(department);
CREATE INDEX IF NOT EXISTS idx_cv_applications_created_at ON cv_applications(created_at);
CREATE INDEX IF NOT EXISTS idx_cv_applications_applied_date ON cv_applications(applied_date);
CREATE INDEX IF NOT EXISTS idx_cv_applications_email ON cv_applications(email);
CREATE INDEX IF NOT EXISTS idx_cv_applications_organization_id ON cv_applications(organization_id);
CREATE INDEX IF NOT EXISTS idx_cv_applications_priority_level ON cv_applications(priority_level);

-- Create composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_cv_applications_status_department ON cv_applications(status, department);
CREATE INDEX IF NOT EXISTS idx_cv_applications_position_status ON cv_applications(position, status);

-- Create IMMUTABLE wrapper function for complete text search vectorization
CREATE OR REPLACE FUNCTION cv_applications_search_vector(
    applicant_name TEXT,
    job_position TEXT,
    skills TEXT[]
)
RETURNS tsvector AS $$
BEGIN
    RETURN to_tsvector('english', 
        applicant_name || ' ' || job_position || ' ' || COALESCE(skills::text, '')
    );
END;
$$ LANGUAGE plpgsql IMMUTABLE STRICT;

-- Create full-text search index using the IMMUTABLE wrapper function
CREATE INDEX IF NOT EXISTS idx_cv_applications_search ON cv_applications USING gin(
    cv_applications_search_vector(applicant_name, position, skills)
);

-- Create trigger to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_cv_applications_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER trigger_cv_applications_updated_at
    BEFORE UPDATE ON cv_applications
    FOR EACH ROW
    EXECUTE FUNCTION update_cv_applications_updated_at();

-- Row Level Security (RLS) policies
ALTER TABLE cv_applications ENABLE ROW LEVEL SECURITY;

-- Policy for authenticated users to view applications from their organization
CREATE POLICY "Users can view cv_applications from their organization" ON cv_applications
    FOR SELECT USING (
        auth.role() = 'authenticated' AND 
        (organization_id IS NULL OR organization_id IN (
            SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()
        ))
    );

-- Policy for authenticated users to insert applications
CREATE POLICY "Users can insert cv_applications" ON cv_applications
    FOR INSERT WITH CHECK (
        auth.role() = 'authenticated'
    );

-- Policy for authenticated users to update applications from their organization
CREATE POLICY "Users can update cv_applications from their organization" ON cv_applications
    FOR UPDATE USING (
        auth.role() = 'authenticated' AND 
        (organization_id IS NULL OR organization_id IN (
            SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()
        ))
    );

-- Policy for authenticated users to delete applications from their organization
CREATE POLICY "Users can delete cv_applications from their organization" ON cv_applications
    FOR DELETE USING (
        auth.role() = 'authenticated' AND 
        (organization_id IS NULL OR organization_id IN (
            SELECT organization_id FROM user_organizations WHERE user_id = auth.uid()
        ))
    );

-- Insert sample data for development
INSERT INTO cv_applications (
    applicant_name, email, phone, position, status, experience_years,
    education_level, skills, salary_expectation, location, cv_file_url,
    interview_stage, technical_score, communication_score, culture_fit_score,
    overall_rating, hr_notes, priority_level
) VALUES 
(
    'Sarah Johnson', 'sarah.johnson@email.com', '+1-555-0123', 
    'Senior Software Engineer', 'under_review', 5,
    'Bachelor''s Degree', ARRAY['JavaScript', 'React', 'Node.js', 'Python'], 
    85000.00, 'New York, NY', '/uploads/cv/sarah_johnson_cv.pdf',
    'technical_interview', 92, 88, 90, 4.5,
    'Excellent technical skills, strong communication', 'high'
),
(
    'Michael Chen', 'michael.chen@email.com', '+1-555-0124', 
    'UX/UI Designer', 'interview_scheduled', 3,
    'Master''s Degree', ARRAY['Figma', 'Adobe XD', 'Sketch', 'Prototyping'], 
    65000.00, 'San Francisco, CA', '/uploads/cv/michael_chen_cv.pdf',
    'first_interview', 85, 92, 88, 4.2,
    'Creative portfolio, good design sense', 'normal'
),
(
    'Emily Rodriguez', 'emily.rodriguez@email.com', '+1-555-0125', 
    'Project Manager', 'pending', 7,
    'Master''s Degree', ARRAY['Agile', 'Scrum', 'JIRA', 'Risk Management'], 
    75000.00, 'Austin, TX', '/uploads/cv/emily_rodriguez_cv.pdf',
    'not_started', 0, 0, 0, 0.0,
    'Application received, initial review pending', 'normal'
),
(
    'David Kim', 'david.kim@email.com', '+1-555-0126', 
    'DevOps Engineer', 'approved', 4,
    'Bachelor''s Degree', ARRAY['Docker', 'Kubernetes', 'AWS', 'CI/CD'], 
    80000.00, 'Seattle, WA', '/uploads/cv/david_kim_cv.pdf',
    'final_interview', 90, 85, 92, 4.7,
    'Strong technical background, excellent problem-solving skills', 'high'
),
(
    'Lisa Thompson', 'lisa.thompson@email.com', '+1-555-0127', 
    'Data Analyst', 'on_hold', 2,
    'Bachelor''s Degree', ARRAY['Python', 'SQL', 'Tableau', 'Statistics'], 
    55000.00, 'Chicago, IL', '/uploads/cv/lisa_thompson_cv.pdf',
    'technical_interview', 78, 82, 85, 3.8,
    'Good analytical skills, needs more experience', 'low'
),
(
    'James Wilson', 'james.wilson@email.com', '+1-555-0128', 
    'Marketing Specialist', 'rejected', 6,
    'Bachelor''s Degree', ARRAY['Digital Marketing', 'SEO', 'Content Creation', 'Analytics'], 
    60000.00, 'Miami, FL', '/uploads/cv/james_wilson_cv.pdf',
    'first_interview', 70, 75, 68, 2.5,
    'Skills don''t align with current requirements', 'normal'
)
ON CONFLICT (id) DO NOTHING;

-- Create view for application statistics
CREATE OR REPLACE VIEW cv_application_stats AS
SELECT 
    COUNT(*) as total_applications,
    COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_count,
    COUNT(CASE WHEN status = 'under_review' THEN 1 END) as under_review_count,
    COUNT(CASE WHEN status = 'interview_scheduled' THEN 1 END) as interview_scheduled_count,
    COUNT(CASE WHEN status = 'approved' THEN 1 END) as approved_count,
    COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected_count,
    COUNT(CASE WHEN status = 'on_hold' THEN 1 END) as on_hold_count,
    AVG(overall_rating) as average_rating,
    COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '7 days' THEN 1 END) as applications_this_week,
    COUNT(CASE WHEN created_at >= CURRENT_DATE - INTERVAL '30 days' THEN 1 END) as applications_this_month
FROM cv_applications;

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON cv_applications TO authenticated;
GRANT SELECT ON cv_application_stats TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- Create function to search applications
CREATE OR REPLACE FUNCTION search_cv_applications(search_term TEXT)
RETURNS SETOF cv_applications AS $$
BEGIN
    RETURN QUERY
    SELECT *
    FROM cv_applications
    WHERE 
        cv_applications_search_vector(applicant_name, position, skills) 
        @@ plainto_tsquery('english', search_term)
    ORDER BY 
        ts_rank(cv_applications_search_vector(applicant_name, position, skills), plainto_tsquery('english', search_term)) DESC;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Comments for documentation
COMMENT ON TABLE cv_applications IS 'Stores CV/job application data for HR CV Processing system';
COMMENT ON COLUMN cv_applications.status IS 'Application status: pending, under_review, interview_scheduled, approved, rejected, on_hold';
COMMENT ON COLUMN cv_applications.priority_level IS 'Priority level for processing: low, normal, high, urgent';
COMMENT ON COLUMN cv_applications.employment_type IS 'Type of employment: full_time, part_time, contract, freelance, internship';
COMMENT ON COLUMN cv_applications.remote_work_preference IS 'Remote work preference: on_site, remote, hybrid';
COMMENT ON COLUMN cv_applications.additional_info IS 'Additional flexible information stored as JSON';
COMMENT ON COLUMN cv_applications.custom_fields IS 'Custom fields for organization-specific data';
