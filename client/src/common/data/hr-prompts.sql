-- HR Analysis Prompts SQL Import
-- Generated on 2025-08-29T17:54:10.000Z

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
  '["hr", "recruitment", "cv", "screening", "interview"]',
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
  '["hr", "cv", "screening", "analysis", "comparison"]',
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
  '["hr", "interview", "questions", "template", "positions"]',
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
  '["hr", "evaluation", "summary", "recommendations", "rating"]',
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
  '["hr", "hiring", "process", "guidance", "compliance"]',
  '{"temperature": 0.3, "max_tokens": 2000, "focus_areas": ["posting", "communication", "interview", "offer", "onboarding"]}'
);
