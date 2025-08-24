-- Insert sample prompts data into the prompts table
INSERT INTO prompts (
    name, 
    content, 
    description, 
    organization_id, 
    sector_id, 
    type, 
    category, 
    tags, 
    is_active, 
    metadata
) VALUES 
(
    'Code Review Prompt',
    'Please review the following code and provide feedback on best practices, security, and performance:

{{code}}

Focus areas:
1. Code quality and readability
2. Security vulnerabilities
3. Performance optimizations
4. Best practices adherence
5. Error handling',
    'Standard code review template for development team',
    NULL, -- 'org-default-uuid',
    NULL, -- 'epcm-sector-uuid',
    'coding',
    'development',
    '{"code", "review", "best-practices", "security"}',
    true,
    '{"version": "1.0", "author": "Development Team", "review_criteria": ["quality", "security", "performance"], "estimated_time": "15 minutes"}'
),
(
    'Legal Document Analysis',
    'Analyze the following legal document for compliance issues and potential risks:

{{document}}

Please identify:
1. Compliance violations
2. Risk factors
3. Contractual obligations
4. Regulatory requirements
5. Recommendations for mitigation',
    'Legal document analysis template for contract review',
    NULL, -- 'org-epcm-uuid',
    NULL, -- 'legal-sector-uuid',
    'analysis',
    'legal',
    '{"legal", "compliance", "analysis", "contracts"}',
    true,
    '{"version": "1.1", "jurisdiction": "International", "review_type": "contract_analysis", "complexity": "high"}'
),
(
    'Financial Report Summary',
    'Summarize the following financial report in clear, concise language:

{{report}}

Include:
1. Key financial metrics
2. Performance highlights
3. Areas of concern
4. Recommendations
5. Executive summary (2-3 sentences)',
    'Template for summarizing financial reports for management',
    NULL, -- 'org-contractor-uuid',
    NULL, -- 'finance-sector-uuid',
    'summary',
    'finance',
    '{"finance", "summary", "reporting", "executive"}',
    true,
    '{"version": "1.0", "target_audience": "executives", "format": "executive_summary", "length": "short"}'
),
(
    'Project Status Chat Assistant',
    'You are a project management assistant. Help users with project status inquiries using the following context:

Project: {{project_name}}
Status: {{project_status}}
Milestones: {{milestones}}
Issues: {{issues}}

Provide clear, factual responses about project progress and next steps.',
    'Chat assistant for project status inquiries',
    NULL, -- 'org-default-uuid',
    NULL, -- 'epcm-sector-uuid',
    'chat',
    'operations',
    '{"chat", "project-management", "status", "assistant"}',
    true,
    '{"version": "1.2", "assistant_type": "project_management", "response_style": "concise", "tone": "professional"}'
),
(
    'Engineering Design Review',
    'Review the following engineering design for technical feasibility and standards compliance:

{{design_document}}

Evaluate:
1. Technical specifications
2. Safety considerations
3. Standards compliance
4. Cost implications
5. Implementation timeline
6. Risk assessment',
    'Template for engineering design document review',
    NULL, -- 'org-epcm-uuid',
    NULL, -- 'contractor-sector-uuid',
    'review',
    'engineering',
    '{"engineering", "design", "review", "technical"}',
    true,
    '{"version": "1.3", "standards": ["ISO", "ASCE", "local_codes"], "review_checklist": ["safety", "compliance", "feasibility"], "expertise_level": "senior"}'
),
(
    'HR Policy Template Generator',
    'Generate a comprehensive HR policy document based on the following requirements:

Policy Area: {{policy_area}}
Organization Type: {{org_type}}
Jurisdiction: {{jurisdiction}}
Key Requirements: {{requirements}}

Include:
1. Policy statement
2. Scope and applicability
3. Responsibilities
4. Procedures
5. Compliance measures
6. Review schedule',
    'Template for generating HR policy documents',
    NULL, -- 'org-default-uuid',
    NULL, -- 'legal-sector-uuid',
    'template',
    'hr',
    '{"hr", "template", "policy", "compliance"}',
    true,
    '{"version": "1.1", "policy_types": ["employment", "safety", "conduct", "benefits"], "jurisdictions": ["US", "EU", "International"], "compliance_framework": "multi-jurisdictional"}'
),
(
    'Document Processing Assistant',
    'Process the following document and extract key information:

{{document}}

Extract and organize:
1. Key dates and deadlines
2. Important contacts and stakeholders
3. Financial figures and obligations
4. Action items and responsibilities
5. References and related documents

Format the response as structured data.',
    'Assistant for processing and extracting information from documents',
    NULL, -- 'org-contractor-uuid',
    NULL, -- 'epcm-sector-uuid',
    'document',
    'operations',
    '{"document", "processing", "extraction", "automation"}',
    true,
    '{"version": "1.4", "extraction_types": ["dates", "contacts", "financial", "actions"], "output_format": "structured_data", "processing_speed": "fast"}'
),
(
    'General Inquiry Assistant',
    'You are a helpful assistant for general inquiries. Provide accurate, helpful responses to user questions while maintaining a professional tone.

User Question: {{question}}
Context: {{context}}

Guidelines:
1. Be helpful and informative
2. Acknowledge limitations
3. Provide sources when possible
4. Suggest next steps if needed',
    'Default general purpose assistant for various inquiries',
    NULL,
    NULL,
    'general',
    'default',
    '{"general", "assistant", "help", "default"}',
    true,
    '{"version": "1.0", "tone": "professional", "helpfulness": "high", "fallback": true}'
),
(
    'Contract Analysis Template',
    'Analyze the following contract for key terms and obligations:

{{contract_text}}

Identify and summarize:
1. Key parties and their obligations
2. Payment terms and schedules
3. Delivery requirements and timelines
4. Termination clauses
5. Liability and indemnification
6. Dispute resolution mechanisms
7. Force majeure provisions',
    'Comprehensive contract analysis template',
    NULL, -- 'org-epcm-uuid',
    NULL, -- 'legal-sector-uuid',
    'analysis',
    'legal',
    '{"contract", "analysis", "legal", "review"}',
    false,
    '{"version": "2.0", "analysis_depth": "comprehensive", "legal_domains": ["construction", "services", "procurement"], "review_checklist": ["parties", "payments", "delivery", "termination", "liability", "disputes", "force_majeure"]}'
),
(
    'Meeting Minutes Template',
    'Create professional meeting minutes from the following meeting details:

Meeting Topic: {{topic}}
Attendees: {{attendees}}
Date: {{date}}
Discussion Points: {{discussion}}
Decisions Made: {{decisions}}
Action Items: {{actions}}

Format:
- Meeting Header
- Attendees List
- Agenda Items
- Discussion Summary
- Decisions
- Action Items with Owners
- Next Steps',
    'Template for creating structured meeting minutes',
    NULL, -- 'org-default-uuid',
    NULL,
    'template',
    'operations',
    '{"meeting", "minutes", "template", "documentation"}',
    true,
    '{"version": "1.2", "format": "structured", "sections": ["header", "attendees", "agenda", "discussion", "decisions", "actions", "next_steps"], "distribution": ["attendees", "stakeholders", "management"]}'
);

-- Update the updated_at timestamp for all inserted records
UPDATE prompts SET updated_at = NOW() WHERE name IN (
    'Code Review Prompt',
    'Legal Document Analysis',
    'Financial Report Summary',
    'Project Status Chat Assistant',
    'Engineering Design Review',
    'HR Policy Template Generator',
    'Document Processing Assistant',
    'General Inquiry Assistant',
    'Contract Analysis Template',
    'Meeting Minutes Template'
);
