-- Procurement Analysis Prompts SQL Import
-- Generated on 2025-08-29T17:53:20.000Z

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
  '["procurement", "supplier", "analysis", "evaluation", "comparison"]',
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
  '["procurement", "risk", "assessment", "mitigation", "supply_chain"]',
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
  '["procurement", "contract", "negotiation", "terms", "pricing"]',
  '{"temperature": 0.4, "max_tokens": 1800, "focus_areas": ["terms", "pricing", "delivery", "quality", "dispute_resolution"]}'
);
