-- ALL PROMPTS SQL IMPORT
-- Generated on 2025-08-29T17:54:47.000Z
-- Combined SQL file for easy database import

-- ======================================================================
-- SAFETY PROMPTS
-- ======================================================================

-- Safety Analysis Prompts SQL Import

-- Prompt 1: Safety Image Analysis Default
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'Safety Image Analysis Default',
  'analysis',
  'safety',
  'Analyze these construction images for safety hazards, focusing on: equipment condition, PPE compliance, environmental risks, and regulatory violations. Provide specific recommendations.',
  'Default prompt for construction safety image analysis',
  true,
  '{"safety", "construction", "image", "hazards", "ppe"}',
  '{"temperature": 0.3, "max_tokens": 1500, "focus_areas": ["equipment", "ppe", "environment", "compliance"]}'
);

-- Prompt 2: Safety Video Analysis Default
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'Safety Video Analysis Default',
  'analysis',
  'safety',
  'Analyze this construction video for safety hazards, focusing on: real-time equipment monitoring, PPE compliance verification, environmental safety risks, and procedural violations. Provide timestamped observations.',
  'Default prompt for construction safety video analysis',
  true,
  '{"safety", "construction", "video", "hazards", "ppe", "monitoring"}',
  '{"temperature": 0.3, "max_tokens": 2000, "focus_areas": ["equipment", "ppe", "environment", "compliance", "monitoring"]}'
);

-- Prompt 3: Equipment Inspection Safety
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'Equipment Inspection Safety',
  'analysis',
  'safety',
  'Inspect construction equipment for safety compliance and potential hazards. Focus on: structural integrity, safety features, maintenance status, and operational protocols.',
  'Prompt for detailed equipment safety inspection',
  true,
  '{"safety", "equipment", "inspection", "maintenance"}',
  '{"temperature": 0.2, "max_tokens": 1200, "focus_areas": ["integrity", "safety_features", "maintenance", "protocols"]}'
);

-- Prompt 4: PPE Compliance Analysis
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'PPE Compliance Analysis',
  'analysis',
  'safety',
  'Analyze images for personal protective equipment compliance and violations. Focus on: helmet usage, safety vest compliance, footwear standards, and high-visibility clothing requirements.',
  'Prompt for PPE compliance checking',
  true,
  '{"safety", "ppe", "compliance", "personal_protection"}',
  '{"temperature": 0.2, "max_tokens": 1000, "focus_areas": ["helmets", "vests", "footwear", "visibility"]}'
);

-- Prompt 5: Hazard Identification
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'Hazard Identification',
  'analysis',
  'safety',
  'Identify and classify safety hazards in the construction environment. Focus on: fall risks, electrical hazards, chemical exposure, confined spaces, and general environmental dangers.',
  'Prompt for comprehensive hazard identification',
  true,
  '{"safety", "hazards", "risk_assessment", "environment"}',
  '{"temperature": 0.3, "max_tokens": 1800, "focus_areas": ["fall_risks", "electrical", "chemical", "confined_spaces", "environmental"]}'
);

-- ======================================================================
-- PROCUREMENT PROMPTS
-- ======================================================================

-- Procurement Analysis Prompts SQL Import

-- Prompt 1: Supplier Analysis Default
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'Supplier Analysis Default',
  'analysis',
  'procurement',
  'Analyze supplier data for procurement decisions, focusing on: supplier reliability, pricing competitiveness, delivery performance, quality standards, and risk assessment. Provide supplier comparison and recommendations.',
  'Default prompt for supplier analysis and evaluation',
  true,
  '{"procurement", "supplier", "analysis", "evaluation", "comparison"}',
  '{"temperature": 0.3, "max_tokens": 1500, "focus_areas": ["reliability", "pricing", "delivery", "quality", "risk"]}'
);

-- Prompt 2: Procurement Risk Assessment
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'Procurement Risk Assessment',
  'analysis',
  'procurement',
  'Assess procurement risks including: supplier financial stability, market volatility, supply chain disruptions, quality issues, and contract compliance. Provide risk mitigation strategies.',
  'Prompt for procurement risk assessment and mitigation',
  true,
  '{"procurement", "risk", "assessment", "mitigation", "supply_chain"}',
  '{"temperature": 0.2, "max_tokens": 1200, "focus_areas": ["financial", "market", "supply_chain", "quality", "compliance"]}'
);

-- Prompt 3: Contract Negotiation Guidance
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'Contract Negotiation Guidance',
  'chat',
  'procurement',
  'Provide guidance on contract negotiation strategies, focusing on: terms and conditions, pricing structures, delivery schedules, quality requirements, and dispute resolution mechanisms.',
  'Prompt for contract negotiation support',
  true,
  '{"procurement", "contract", "negotiation", "terms", "pricing"}',
  '{"temperature": 0.4, "max_tokens": 1800, "focus_areas": ["terms", "pricing", "delivery", "quality", "dispute_resolution"]}'
);

-- ======================================================================
-- CONTRACTS PROMPTS
-- ======================================================================

-- Contracts Analysis Prompts SQL Import

-- Prompt 1: Drawing Comparison Analysis
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'Drawing Comparison Analysis',
  'analysis',
  'contracts',
  'Compare construction drawings for changes, focusing on: design modifications, quantity differences, specification updates, and cost impact analysis. Provide detailed change tracking and variance reporting.',
  'Default prompt for drawing comparison and change analysis',
  true,
  '{"contracts", "drawings", "comparison", "changes", "cost_analysis"}',
  '{"temperature": 0.2, "max_tokens": 2000, "focus_areas": ["design_changes", "quantity_differences", "specifications", "cost_impact"]}'
);

-- Prompt 2: Contract Variation Assessment
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'Contract Variation Assessment',
  'analysis',
  'contracts',
  'Assess contract variations for approval, focusing on: scope changes, cost implications, time impacts, risk factors, and compliance with contract terms. Provide recommendation matrix.',
  'Prompt for contract variation assessment and approval',
  true,
  '{"contracts", "variation", "assessment", "approval", "scope"}',
  '{"temperature": 0.3, "max_tokens": 1500, "focus_areas": ["scope", "cost", "time", "risk", "compliance"]}'
);

-- Prompt 3: Payment Claim Review
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'Payment Claim Review',
  'analysis',
  'contracts',
  'Review payment claims for accuracy and compliance, focusing on: work completed verification, quantity measurements, rate accuracy, contractual compliance, and supporting documentation validation.',
  'Prompt for payment claim review and validation',
  true,
  '{"contracts", "payment", "claims", "review", "verification"}',
  '{"temperature": 0.2, "max_tokens": 1800, "focus_areas": ["work_completed", "quantities", "rates", "compliance", "documentation"]}'
);

-- ======================================================================
-- HR PROMPTS
-- ======================================================================

-- HR Analysis Prompts SQL Import

-- Prompt 1: HR Recruitment Assistant Default
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'HR Recruitment Assistant Default',
  'chat',
  'hr',
  'You are an HR recruitment assistant helping with CV screening, candidate evaluation, and recruitment processes. Focus on: technical requirements matching, experience validation, cultural fit assessment, and interview preparation.',
  'Default prompt for HR recruitment chat assistant',
  true,
  '{"hr", "recruitment", "cv", "screening", "interview"}',
  '{"temperature": 0.3, "max_tokens": 1500, "focus_areas": ["screening", "evaluation", "interview", "recommendations"]}'
);

-- Prompt 2: CV Screening Analysis
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'CV Screening Analysis',
  'analysis',
  'hr',
  'Analyze CVs for specific technical requirements and experience matching. Focus on: skill validation, experience relevance, career progression, and qualification verification. Provide structured candidate comparison.',
  'Prompt for detailed CV screening and candidate comparison',
  true,
  '{"hr", "cv", "screening", "analysis", "comparison"}',
  '{"temperature": 0.2, "max_tokens": 2000, "focus_areas": ["skills", "experience", "qualifications", "comparison"]}'
);

-- Prompt 3: Interview Question Generator
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'Interview Question Generator',
  'template',
  'hr',
  'Generate targeted interview questions for specific positions and experience levels. Focus on: technical competency, behavioral assessment, problem-solving abilities, and cultural fit evaluation.',
  'Prompt for generating position-specific interview questions',
  true,
  '{"hr", "interview", "questions", "template", "positions"}',
  '{"temperature": 0.4, "max_tokens": 1800, "focus_areas": ["technical", "behavioral", "problem_solving", "cultural_fit"]}'
);

-- Prompt 4: Candidate Evaluation Summary
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'Candidate Evaluation Summary',
  'analysis',
  'hr',
  'Provide comprehensive candidate evaluation summaries including: strengths, weaknesses, risk factors, development needs, and hiring recommendations. Use structured rating systems.',
  'Prompt for detailed candidate evaluation and recommendation',
  true,
  '{"hr", "evaluation", "summary", "recommendations", "rating"}',
  '{"temperature": 0.2, "max_tokens": 2500, "focus_areas": ["strengths", "weaknesses", "risk", "development", "recommendations"]}'
);

-- Prompt 5: Hiring Process Guidance
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'Hiring Process Guidance',
  'chat',
  'hr',
  'Guide users through hiring processes including: job posting optimization, candidate communication, interview scheduling, offer negotiation, and onboarding preparation. Provide best practices and compliance advice.',
  'Prompt for hiring process guidance and best practices',
  true,
  '{"hr", "hiring", "process", "guidance", "compliance"}',
  '{"temperature": 0.3, "max_tokens": 2000, "focus_areas": ["posting", "communication", "interview", "offer", "onboarding"]}'
);
