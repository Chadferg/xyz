-- Contracts Analysis Prompts SQL Import
-- Generated on 2025-08-29T17:53:45.000Z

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
  '["contracts", "drawings", "comparison", "changes", "cost_analysis"]',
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
  '["contracts", "variation", "assessment", "approval", "scope"]',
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
  '["contracts", "payment", "claims", "review", "verification"]',
  '{"temperature": 0.2, "max_tokens": 1800, "focus_areas": ["work_completed", "quantities", "rates", "compliance", "documentation"]}'
);
