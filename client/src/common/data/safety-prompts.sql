-- Safety Analysis Prompts SQL Import
-- Generated on 2025-08-29T17:52:43.000Z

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
