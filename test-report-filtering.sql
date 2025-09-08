-- GOVERNANCE TEMPLATE LIBRARY SQL INSERTION SCRIPT
-- Use this clean SQL to populate your PostgreSQL database

-- Ensure the table exists first
CREATE TABLE IF NOT EXISTS governance_document_templates (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL DEFAULT 'general',
    template_type VARCHAR(50) DEFAULT 'document',
    fields JSONB DEFAULT '[]'::jsonb,
    settings JSONB DEFAULT '{}'::jsonb,
    content TEXT,
    status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'inactive', 'archived')),
    version INTEGER DEFAULT 1,
    usage_count INTEGER DEFAULT 0,
    created_by UUID,
    updated_by UUID,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    organizations JSONB DEFAULT '[]'::jsonb,
    disciplines JSONB DEFAULT '[]'::jsonb,
    sectors JSONB DEFAULT '[]'::jsonb,
    metadata JSONB DEFAULT '{}'::jsonb
);

-- Insert 45 comprehensive governance templates
INSERT INTO governance_document_templates (
  name,
  description,
  category,
  disciplines,
  template_type,
  status,
  usage_count,
  organizations,
  sectors,
  fields,
  created_at,
  updated_at
) VALUES
(
  'Safety Inspection Checklist',
  'Comprehensive checklist for conducting workplace safety inspections before, during and after construction activities',
  'forms',
  '["safety", "compliance", "construction"]'::jsonb,
  'form',
  'active',
  18,
  '["all_sites"]'::jsonb,
  '["operations", "safety"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '15 days',
  NOW()
),
(
  'Incident Investigation Report',
  'Structured report template for investigating workplace accidents and incidents with root cause analysis',
  'reports',
  '["safety", "compliance", "reporting", "investigation"]'::jsonb,
  'report',
  'active',
  12,
  '["all_sites"]'::jsonb,
  '["operations", "safety"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '14 days',
  NOW()
),
(
  'Personal Protective Equipment Assessment',
  'Assessment form for PPE condition, fit, training compliance, and equipment expiration tracking',
  'forms',
  '["safety", "compliance", "training"]'::jsonb,
  'form',
  'active',
  9,
  '["all_sites"]'::jsonb,
  '["operations", "safety"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '13 days',
  NOW()
),

-- HUMAN RESOURCES DISCIPLINE TEMPLATES (3 templates)
(
  'Employee Performance Review Form',
  'Comprehensive annual performance evaluation and goal-setting template with competency assessment',
  'forms',
  '["hr", "human-resources", "performance-management"]'::jsonb,
  'form',
  'active',
  25,
  '["corporate"]'::jsonb,
  '["operations", "hr"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '12 days',
  NOW()
),
(
  'Recruitment Status Report',
  'Monthly report on open positions, applications, candidate pipeline, and hiring performance metrics',
  'reports',
  '["hr", "human-resources", "reporting", "recruitment"]'::jsonb,
  'report',
  'active',
  16,
  '["corporate"]'::jsonb,
  '["operations", "hr"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '11 days',
  NOW()
),
(
  'Employee Handbook Acknowledgment',
  'Legal form for new employees to acknowledge receipt of company handbook, policies, and code of conduct',
  'forms',
  '["hr", "human-resources", "legal", "compliance"]'::jsonb,
  'form',
  'active',
  32,
  '["corporate"]'::jsonb,
  '["operations", "compliance"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '10 days',
  NOW()
),

-- FINANCE DISCIPLINE TEMPLATES (3 templates)
(
  'Expense Reimbursement Request',
  'Standardized form for submitting business expense claims with receipt validation and policy compliance',
  'forms',
  '["finance", "procurement", "accounting"]'::jsonb,
  'form',
  'active',
  28,
  '["corporate"]'::jsonb,
  '["finance", "procurement"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '9 days',
  NOW()
),
(
  'Monthly Budget Variance Report',
  'Executive report showing budget vs actual spending, variance analysis, and forecasting insights',
  'reports',
  '["finance", "reporting", "management-reporting"]'::jsonb,
  'report',
  'active',
  8,
  '["corporate"]'::jsonb,
  '["finance", "management"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '8 days',
  NOW()
),
(
  'Purchase Order Approval Matrix',
  'Structured approval workflow for procurement purchases based on value thresholds and category requirements',
  'approvals',
  '["finance", "procurement", "approvals"]'::jsonb,
  'matrix',
  'active',
  15,
  '["corporate"]'::jsonb,
  '["operations", "finance"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '7 days',
  NOW()
),

-- CONSTRUCTION DISCIPLINE TEMPLATES (3 templates)
(
  'Construction Quality Checklist',
  'Comprehensive inspection checklist for construction quality standards, completion milestones, and defect tracking',
  'forms',
  '["construction", "quality-assurance", "inspecting"]'::jsonb,
  'form',
  'active',
  42,
  '["construction"]'::jsonb,
  '["operations", "quality"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '6 days',
  NOW()
),
(
  'Site Progress Report',
  'Daily/weekly construction progress tracking with milestones, delays, and resource utilization metrics',
  'reports',
  '["construction", "reporting", "progress-tracking"]'::jsonb,
  'report',
  'active',
  33,
  '["construction"]'::jsonb,
  '["operations", "reporting"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '5 days',
  NOW()
),
(
  'Material Procurement Approval',
  'Approval matrix for construction material orders based on specifications, quality, and budget compliance',
  'approvals',
  '["construction", "procurement", "finance"]'::jsonb,
  'matrix',
  'active',
  27,
  '["construction"]'::jsonb,
  '["operations", "finance"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '4 days',
  NOW()
),

-- CONTRACTS DISCIPLINE TEMPLATES (3 templates)
(
  'Contract Approval Matrix',
  'Comprehensive decision matrix for contract approvals based on contract value, risk level, and stakeholder requirements',
  'approvals',
  '["contracts", "procurement", "finance", "legal"]'::jsonb,
  'matrix',
  'active',
  29,
  '["construction", "engineering"]'::jsonb,
  '["operations", "commercial"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '3 days',
  NOW()
),
(
  'Vendor Performance Review',
  'Quarterly assessment of vendor quality standards, delivery performance, on-time completion, and relationship management',
  'forms',
  '["contracts", "procurement", "performance-management"]'::jsonb,
  'form',
  'active',
  17,
  '["construction", "engineering"]'::jsonb,
  '["operations", "commercial"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '2 days',
  NOW()
),
(
  'Contract Status Report',
  'Executive dashboard showing active contracts, milestones, value tracking, and compliance monitoring',
  'reports',
  '["contracts", "reporting", "management-reporting"]'::jsonb,
  'report',
  'active',
  21,
  '["construction", "engineering"]'::jsonb,
  '["operations", "commercial"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '1 day',
  NOW()
),

-- DESIGN DISCIPLINE TEMPLATES (3 templates)
(
  'Design Change Request',
  'Standardized process for requesting modifications to approved design specifications and drawings',
  'forms',
  '["design", "engineering", "change-management"]'::jsonb,
  'form',
  'active',
  19,
  '["construction"]'::jsonb,
  '["operations", "engineering"]'::jsonb,
  '[]'::jsonb,
  NOW(),
  NOW()
),
(
  'Technical Drawing Review Checklist',
  'Systematic review process for architectural and engineering drawings covering compliance, quality, and constructability',
  'forms',
  '["design", "quality-assurance", "technical-review"]'::jsonb,
  'form',
  'active',
  14,
  '["construction"]'::jsonb,
  '["operations", "engineering"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '16 days',
  NOW()
),
(
  'Design Phase Status Report',
  'Weekly progress report for design team deliverables, coordination status, and upcoming milestones',
  'reports',
  '["design", "reporting", "project-management"]'::jsonb,
  'report',
  'active',
  11,
  '["construction"]'::jsonb,
  '["operations", "engineering"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '17 days',
  NOW()
),

-- GOVERNANCE DISCIPLINE TEMPLATES (3 templates)
(
  'Corporate Policy Template',
  'Standard template for creating company-wide policies with approval workflows and review cycles',
  'policies',
  '["governance", "compliance", "organizational"]'::jsonb,
  'policy',
  'active',
  25,
  '["corporate"]'::jsonb,
  '["governance", "compliance"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '18 days',
  NOW()
),
(
  'Board Meeting Approval Matrix',
  'Decision framework for board-level approvals based on strategic impact and risk assessment',
  'approvals',
  '["governance", "board-approval", "strategic"]'::jsonb,
  'matrix',
  'active',
  8,
  '["corporate"]'::jsonb,
  '["governance", "strategy"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '19 days',
  NOW()
),
(
  'Governance Compliance Report',
  'Quarterly audit report on governance framework implementation, risk management, and compliance metrics',
  'reports',
  '["governance", "compliance", "reporting"]'::jsonb,
  'report',
  'active',
  13,
  '["corporate"]'::jsonb,
  '["governance", "compliance"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '20 days',
  NOW()
),

-- LOGISTICS DISCIPLINE TEMPLATES (3 templates)
(
  'Supply Chain Performance Report',
  'Monthly analysis of supplier delivery times, quality metrics, and inventory management efficiency',
  'reports',
  '["logistics", "supply-chain", "reporting"]'::jsonb,
  'report',
  'active',
  18,
  '["operations"]'::jsonb,
  '["logistics", "supply-chain"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '21 days',
  NOW()
),
(
  'Warehouse Inventory Control',
  'Automated form for real-time inventory tracking, reorder point management, and quality inspection',
  'forms',
  '["logistics", "warehouse-management", "inventory"]'::jsonb,
  'form',
  'active',
  26,
  '["operations"]'::jsonb,
  '["logistics", "warehouse"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '22 days',
  NOW()
),
(
  'Transport Safety Compliance',
  'Checklist for vehicle maintenance, driver certification, and load safety compliance monitoring',
  'forms',
  '["logistics", "transport", "safety", "compliance"]'::jsonb,
  'form',
  'active',
  15,
  '["operations"]'::jsonb,
  '["logistics", "safety"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '23 days',
  NOW()
),

-- OPERATIONS DISCIPLINE TEMPLATES (3 templates)
(
  'Operational Efficiency Report'::varchar,
  'Weekly metrics dashboard showing production targets, quality controls, and process optimization opportunities'::text,
  'reports'::varchar,
  '["operations", "reporting", "efficiency"]'::jsonb,
  'report'::varchar,
  'active'::varchar,
  24,
  '["operations"]'::jsonb,
  '["operations", "efficiency"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '24 days'::interval,
  NOW()
),
(
  'Standard Operating Procedure'::varchar,
  'Structured template for documenting operational processes, quality standards, and safety protocols'::text,
  'policies'::varchar,
  '["operations", "process-management", "documentation"]'::jsonb,
  'policy'::varchar,
  'active'::varchar,
  19,
  '["operations"]'::jsonb,
  '["operations", "quality"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '25 days'::interval,
  NOW()
),
(
  'Maintenance Schedule Approval'::varchar,
  'Approval workflow for equipment maintenance schedules, downtime planning, and resource allocation'::text,
  'approvals'::varchar,
  '["operations", "maintenance", "resource-planning"]'::jsonb,
  'matrix'::varchar,
  'active'::varchar,
  12,
  '["operations"]'::jsonb,
  '["operations", "maintenance"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '26 days'::interval,
  NOW()
),

-- PROCUREMENT DISCIPLINE TEMPLATES (3 templates)
(
  'Supplier Selection Matrix'::varchar,
  'Decision framework for evaluating potential suppliers based on quality, price, delivery, and relationship factors'::text,
  'approvals'::varchar,
  '["procurement", "supplier-management", "decision-making"]'::jsonb,
  'matrix'::varchar,
  'active'::varchar,
  21,
  '["procurement"]'::jsonb,
  '["operations", "procurement"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '27 days'::interval,
  NOW()
),
(
  'Purchase Order Request'::varchar,
  'Standard requisition form for requesting purchasing permissions with budget validation and approval routing'::text,
  'forms'::varchar,
  '["procurement", "finance", "approval-workflow"]'::jsonb,
  'form'::varchar,
  'active'::varchar,
  35,
  '["procurement"]'::jsonb,
  '["operations", "finance"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '28 days'::interval,
  NOW()
),
(
  'Contractor Tender Evaluation'::varchar,
  'Structured form for evaluating contractor bids, comparing pricing, qualifications, and risk factors'::text,
  'forms'::varchar,
  '["procurement", "contracting", "evaluation"]'::jsonb,
  'form'::varchar,
  'active'::varchar,
  16,
  '["procurement"]'::jsonb,
  '["operations", "contracting"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '29 days'::interval,
  NOW()
),

-- INFORMATION TECHNOLOGY DISCIPLINE TEMPLATES (3 templates)
(
  'System Change Request'::varchar,
  'IT change management form for system modifications, deployments, and infrastructure updates'::text,
  'forms'::varchar,
  '["information-technology", "change-management", "systems"]'::jsonb,
  'form'::varchar,
  'active'::varchar,
  23,
  '["it"]'::jsonb,
  '["information-technology", "systems"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '30 days'::interval,
  NOW()
),
(
  'IT Security Incident Report'::varchar,
  'Incident response template documenting cyber incidents, impact assessment, and recovery procedures'::text,
  'reports'::varchar,
  '["information-technology", "security", "incident-management"]'::jsonb,
  'report'::varchar,
  'active'::varchar,
  13,
  '["it"]'::jsonb,
  '["information-technology", "security"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '31 days'::interval,
  NOW()
),
(
  'Software License Approval'::varchar,
  'Approval matrix for software purchases, licensing agreements, and subscription renewals'::text,
  'approvals'::varchar,
  '["information-technology", "procurement", "finance"]'::jsonb,
  'matrix'::varchar,
  'active'::varchar,
  9,
  '["it"]'::jsonb,
  '["information-technology", "finance"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '32 days'::interval,
  NOW()
),

-- QUALITY ASSURANCE DISCIPLINE TEMPLATES (3 templates)
(
  'Quality Inspection Form'::varchar,
  'Standardized inspection checklist covering product quality, specifications compliance, and defect tracking'::text,
  'forms'::varchar,
  '["quality-assurance", "inspection", "compliance"]'::jsonb,
  'form'::varchar,
  'active'::varchar,
  31,
  '["operations"]'::jsonb,
  '["quality-assurance", "compliance"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '33 days'::interval,
  NOW()
),
(
  'Quality Control Audit Report'::varchar,
  'Comprehensive audit report documenting quality system effectiveness, non-conformance trends, and improvement plans'::text,
  'reports'::varchar,
  '["quality-assurance", "auditing", "reporting"]'::jsonb,
  'report'::varchar,
  'active'::varchar,
  17,
  '["operations"]'::jsonb,
  '["quality-assurance", "auditing"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '34 days'::interval,
  NOW()
),
(
  'Process Improvement Request'::varchar,
  'Structured form for submitting quality improvement suggestions, root cause analysis, and implementation planning'::text,
  'forms'::varchar,
  '["quality-assurance", "process-improvement", "continuous-improvement"]'::jsonb,
  'form'::varchar,
  'active'::varchar,
  14,
  '["operations"]'::jsonb,
  '["quality-assurance", "improvement"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '35 days'::interval,
  NOW()
),

-- LEGAL DISCIPLINE TEMPLATES (3 templates)
(
  'Contract Review Checklist'::varchar,
  'Legal diligence checklist for reviewing contracts, agreements, and legal documents'::text,
  'forms'::varchar,
  '["legal", "contract-management", "compliance"]'::jsonb,
  'form'::varchar,
  'active'::varchar,
  20,
  '["legal"]'::jsonb,
  '["legal", "compliance"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '36 days'::interval,
  NOW()
),
(
  'Regulatory Compliance Report'::varchar,
  'Monthly report on regulatory requirements, compliance status, and mitigation strategies'::text,
  'reports'::varchar,
  '["legal", "compliance", "reporting"]'::jsonb,
  'report'::varchar,
  'active'::varchar,
  22,
  '["legal"]'::jsonb,
  '["legal", "reporting"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '37 days'::interval,
  NOW()
),
(
  'Legal Matter Approval'::varchar,
  'Legal approval matrix for contract terms, legal risks, and settlement authority'::text,
  'approvals'::varchar,
  '["legal", "risk-management", "governance"]'::jsonb,
  'matrix'::varchar,
  'active'::varchar,
  11,
  '["legal"]'::jsonb,
  '["legal", "governance"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '38 days'::interval,
  NOW()
),

-- RISK MANAGEMENT DISCIPLINE TEMPLATES (3 templates)
(
  'Risk Assessment Form'::varchar,
  'Standard methodology for identifying, evaluating, and prioritizing operational and project risks'::text,
  'forms'::varchar,
  '["risk-management", "assessment", "analysis"]'::jsonb,
  'form'::varchar,
  'active'::varchar,
  18,
  '["operations"]'::jsonb,
  '["risk-management", "assessment"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '39 days'::interval,
  NOW()
),
(
  'Risk Register Report'::varchar,
  'Comprehensive register tracking identified risks, mitigation plans, and residual risk levels'::text,
  'reports'::varchar,
  '["risk-management", "reporting", "monitoring"]'::jsonb,
  'report'::varchar,
  'active'::varchar,
  25,
  '["operations"]'::jsonb,
  '["risk-management", "reporting"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '40 days'::interval,
  NOW()
),
(
  'Business Continuity Plan'::varchar,
  'Emergency response template for business continuity planning and disaster recovery procedures'::text,
  'policies'::varchar,
  '["risk-management", "business-continuity", "emergency-planning"]'::jsonb,
  'policy'::varchar,
  'active'::varchar,
  16,
  '["operations"]'::jsonb,
  '["risk-management", "emergency"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '41 days'::interval,
  NOW()
),

-- ENVIRONMENTAL DISCIPLINE TEMPLATES (3 templates)
(
  'Environmental Impact Assessment'::varchar,
  'Structured assessment for analyzing environmental impact of new projects and operations'::text,
  'forms'::varchar,
  '["environmental", "assessment", "sustainability"]'::jsonb,
  'form'::varchar,
  'active'::varchar,
  22,
  '["environmental"]'::jsonb,
  '["environmental", "assessment"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '42 days'::interval,
  NOW()
),
(
  'Environmental Compliance Report'::varchar,
  'Monthly monitoring report on environmental permits, emissions, and regulatory compliance status'::text,
  'reports'::varchar,
  '["environmental", "compliance", "reporting"]'::jsonb,
  'report'::varchar,
  'active'::varchar,
  14,
  '["environmental"]'::jsonb,
  '["environmental", "compliance"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '43 days'::interval,
  NOW()
),
(
  'Sustainability Management Policy'::varchar,
  'Corporate policy framework for environmental stewardship, energy conservation, and sustainable practices'::text,
  'policies'::varchar,
  '["environmental", "sustainability", "governance"]'::jsonb,
  'policy'::varchar,
  'active'::varchar,
  19,
  '["environmental"]'::jsonb,
  '["environmental", "sustainability"]'::jsonb,
  '[]'::jsonb,
  NOW() - INTERVAL '44 days'::interval,
  NOW()
);

-- Verify the data was inserted
SELECT name, category, disciplines, organizations, sectors
FROM governance_document_templates
WHERE name LIKE '%[TEST]%'
ORDER BY category, name;

-- Check category counts (PostgreSQL syntax)
SELECT category,
       COUNT(*) as template_count,
       STRING_AGG(DISTINCT name, ', ') as templates
FROM governance_document_templates
GROUP BY category
ORDER BY template_count DESC;
