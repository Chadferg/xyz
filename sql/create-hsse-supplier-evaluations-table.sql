-- Create HSSE Supplier/Contractor Evaluation Forms table
CREATE TABLE IF NOT EXISTS public.hsse_supplier_evaluations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    evaluation_id TEXT UNIQUE, -- Auto-generated evaluation ID (e.g., HSSE-EV-2025-001)

    -- General Information Section
    supplier_name TEXT NOT NULL,
    evaluation_date DATE NOT NULL DEFAULT CURRENT_DATE,
    evaluator_name TEXT NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    -- Section 1: HSSE Management and Culture
    q1_involvement_management JSONB DEFAULT '{}', -- Clean organized questions
    q1_treatement_hazards JSONB DEFAULT '{}',
    q1_positive_culture_hse JSONB DEFAULT '{}',

    -- Section 2: HSSE Policy and Strategic Objectives
    q2_has_hse_policy BOOLEAN DEFAULT NULL,
    q2_policy_documents TEXT DEFAULT NULL, -- To store file paths/names
    q2_policy_req_mine_quarry BOOLEAN DEFAULT NULL,
    q2_communicate_policy TEXT DEFAULT NULL,
    q2_methods_communicate_policy TEXT DEFAULT NULL,
    q2_notifications_policy_changes TEXT DEFAULT NULL,

    q2_strategic_hse_objectives BOOLEAN DEFAULT NULL,
    q2_strategic_objectives_documents TEXT DEFAULT NULL,
    q2_communicate_strategic_goals TEXT DEFAULT NULL,

    -- Section 3: Company, Responsibilities, Resources, Standards and Documentation
    q3_organizational_structure_hse TEXT DEFAULT NULL,
    q3_meetings_promote_hse BOOLEAN DEFAULT NULL,
    q3_customers_partners_meeting BOOLEAN DEFAULT NULL,
    q3_hse_communication_meetings TEXT DEFAULT NULL,

    q3_managers_supervisors_training BOOLEAN DEFAULT NULL,
    q3_hse_training_content TEXT DEFAULT NULL,
    q3_higher_risks_activity TEXT DEFAULT NULL,
    q3_specialized_hse_resources TEXT DEFAULT NULL,
    q3_specialized_hse_training TEXT DEFAULT NULL,

    q3_employees_aware_standards TEXT DEFAULT NULL,
    q3_employees_aware_company_practices TEXT DEFAULT NULL,
    q3_training_cover_road_safety BOOLEAN DEFAULT NULL,
    q3_training_cover_firefighting BOOLEAN DEFAULT NULL,
    q3_employees_aware_specific_risks TEXT DEFAULT NULL,

    q3_company_skills_system BOOLEAN DEFAULT NULL,
    q3_current_hse_knowledge TEXT DEFAULT NULL,

    q3_contractor_management_system BOOLEAN DEFAULT NULL,
    q3_contractor_management_process TEXT DEFAULT NULL,
    q3_evaluate_contractors_hse TEXT DEFAULT NULL,
    q3_company_requirements_contractors TEXT DEFAULT NULL,
    q3_verify_requirements TEXT DEFAULT NULL,

    q3_manage_machines_remotely TEXT DEFAULT NULL,
    q3_gps_tracking_system BOOLEAN DEFAULT NULL,
    q3_gps_indicators TEXT DEFAULT NULL,

    -- Section 4: Risk Management
    q4_hazard_identification TEXT DEFAULT NULL,

    q4_specific_health_risks BOOLEAN DEFAULT NULL,
    q4_health_risks_types TEXT DEFAULT NULL,

    q4_control_health_risks TEXT DEFAULT NULL,
    q4_monitor_exposure_workers BOOLEAN DEFAULT NULL,

    q4_safety_risks_types TEXT DEFAULT NULL,
    q4_control_safety_risks TEXT DEFAULT NULL,

    q4_logistical_risks_types TEXT DEFAULT NULL,
    q4_control_logistical_risks TEXT DEFAULT NULL,

    q4_environmental_risks_types TEXT DEFAULT NULL,
    q4_control_environmental_risks TEXT DEFAULT NULL,

    q4_security_risks_types TEXT DEFAULT NULL,
    q4_control_security_risks TEXT DEFAULT NULL,

    q4_community_liability_risks_types TEXT DEFAULT NULL,
    q4_control_community_liability_risks TEXT DEFAULT NULL,

    -- Section 5: Planning and procedures
    q5_hse_operations_manual BOOLEAN DEFAULT NULL,
    q5_hse_operations_manual_files TEXT DEFAULT NULL,

    q5_infrastructure_equipment_integrity TEXT DEFAULT NULL,

    q5_change_management TEXT DEFAULT NULL,

    q5_emergency_planning TEXT DEFAULT NULL,
    q5_emergency_situations TEXT DEFAULT NULL,

    -- Section 6: Implementation and performance monitoring
    q6_hse_ms_implementation TEXT DEFAULT NULL,
    q6_professional_procedures TEXT DEFAULT NULL,
    q6_monitor_employee_performances TEXT DEFAULT NULL,
    q6_active_hse_control TEXT DEFAULT NULL,
    q6_report_correct_deficiencies TEXT DEFAULT NULL,
    q6_communicate_performance TEXT DEFAULT NULL,

    q6_security_performance_indicators TEXT DEFAULT NULL,

    q6_hygiene_performance TEXT DEFAULT NULL,
    q6_environmental_performance TEXT DEFAULT NULL,
    q6_safety_performance TEXT DEFAULT NULL,
    q6_near_miss_reporting TEXT DEFAULT NULL,
    q6_performance_monitoring_frequency TEXT DEFAULT NULL,
    q6_logistics_performance TEXT DEFAULT NULL,
    q6_vehicle_incidents TEXT DEFAULT NULL,

    q6_hse_incidents_investigated TEXT DEFAULT NULL,
    q6_hse_incident_investigation_process TEXT DEFAULT NULL,
    q6_incident_investigation_leader TEXT DEFAULT NULL,
    q6_investigation_findings_followup TEXT DEFAULT NULL,
    q6_lessons_learned_communication TEXT DEFAULT NULL,

    q6_reportable_incidents TEXT DEFAULT NULL,

    -- Section 7: HSE audits and management review
    q7_hse_audit_procedure BOOLEAN DEFAULT NULL,
    q7_hse_audit_procedure_files TEXT DEFAULT NULL,
    q7_audits_involved_persons TEXT DEFAULT NULL,
    q7_hse_audit_planning TEXT DEFAULT NULL,
    q7_management_followup_audit_findings TEXT DEFAULT NULL,

    q7_management_review_procedure BOOLEAN DEFAULT NULL,
    q7_management_review_procedure_files TEXT DEFAULT NULL,
    q7_management_reviews_frequency TEXT DEFAULT NULL,
    q7_measures_improvement_followup TEXT DEFAULT NULL,

    -- Section 8: HSE Management - Additional Functions
    q8_hse_ms_certifications TEXT DEFAULT NULL,
    q8_associations_membership TEXT DEFAULT NULL,
    q8_additional_hse_functions TEXT DEFAULT NULL,

    -- Section 9: Company-specific information
    q9_additional_company_information TEXT DEFAULT NULL,

    -- Approval Section
    prepared_by TEXT DEFAULT NULL,
    prepared_date DATE DEFAULT NULL,
    reviewed_by TEXT DEFAULT NULL,
    reviewed_date DATE DEFAULT NULL,
    approved_by TEXT DEFAULT NULL,
    approved_date DATE DEFAULT NULL,
    distribution_list TEXT DEFAULT NULL,

    -- Metadata
    form_status TEXT DEFAULT 'draft' CHECK (form_status IN ('draft', 'submitted', 'reviewed', 'approved', 'rejected')),
    created_by TEXT DEFAULT NULL,
    submission_date TIMESTAMP WITH TIME ZONE DEFAULT NULL,
    last_modified TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_hsse_evaluations_supplier_name ON hsse_supplier_evaluations(supplier_name);
CREATE INDEX IF NOT EXISTS idx_hsse_evaluations_evaluation_date ON hsse_supplier_evaluations(evaluation_date);
CREATE INDEX IF NOT EXISTS idx_hsse_evaluations_evaluator_name ON hsse_supplier_evaluations(evaluator_name);
CREATE INDEX IF NOT EXISTS idx_hsse_evaluations_evaluation_id ON hsse_supplier_evaluations(evaluation_id);
CREATE INDEX IF NOT EXISTS idx_hsse_evaluations_form_status ON hsse_supplier_evaluations(form_status);
CREATE INDEX IF NOT EXISTS idx_hsse_evaluations_created_at ON hsse_supplier_evaluations(created_at);

-- Add Row Level Security (RLS)
ALTER TABLE hsse_supplier_evaluations ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view all HSSE evaluations
CREATE POLICY "Users can view all HSSE supplier evaluations" ON hsse_supplier_evaluations
    FOR SELECT USING (true);

-- Policy: Users can insert their own evaluations
CREATE POLICY "Users can insert HSSE supplier evaluations" ON hsse_supplier_evaluations
    FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Policy: Users can update their own evaluations (change depending on requirements)
CREATE POLICY "Users can update HSSE supplier evaluations" ON hsse_supplier_evaluations
    FOR UPDATE USING (auth.uid() IS NOT NULL);

-- Define trigger for updating the updated_at column
CREATE OR REPLACE FUNCTION update_hsse_evaluation_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_hsse_evaluation_timestamp
    BEFORE UPDATE ON hsse_supplier_evaluations
    FOR EACH ROW EXECUTE FUNCTION update_hsse_evaluation_updated_at();

-- Grant permissions
GRANT ALL ON hsse_supplier_evaluations TO authenticated;
GRANT USAGE ON SEQUENCE hsse_supplier_evaluations_id_seq TO authenticated;

-- Comments for documentation
COMMENT ON TABLE hsse_supplier_evaluations IS 'HSSE Supplier/Contractor Evaluation Forms - Complete compliance evaluation dataset';
COMMENT ON COLUMN hsse_supplier_evaluations.evaluation_id IS 'Unique evaluation identifier (auto-generated as HSSE-EV-YYYY-NNN)';
COMMENT ON COLUMN hsse_supplier_evaluations.form_status IS 'Status of the evaluation form: draft, submitted, reviewed, approved, rejected';

-- Insert sample data for development/testing
INSERT INTO hsse_supplier_evaluations (
    evaluation_id,
    supplier_name,
    evaluation_date,
    evaluator_name,
    notes,
    q3_organizational_structure_hse,
    q4_hazard_identification,
    form_status,
    prepared_by
) VALUES (
    'HSSE-EV-2025-001',
    'ABC Construction Ltd',
    CURRENT_DATE,
    'Safety Officer Johnson',
    'Initial HSSE evaluation for major construction contractor',
    'Safety Department with dedicated HSE Manager and team',
    'Comprehensive hazard identification through JSA and risk assessments',
    'draft',
    'Safety Officer Johnson'
) ON CONFLICT (evaluation_id) DO NOTHING;
