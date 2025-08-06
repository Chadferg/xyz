-- Create enum type for function categories
CREATE TYPE llm_function_type AS ENUM (
  'text',
  'image', 
  'voice',
  'coding',
  'multimodal'
);

-- Main LLM functions table
CREATE TABLE llm_functions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  function_type llm_function_type NOT NULL,
  model_name TEXT NOT NULL,
  api_config JSONB NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id)
);

-- Enable Row Level Security
ALTER TABLE llm_functions ENABLE ROW LEVEL SECURITY;

-- Create indexes for performance
CREATE INDEX idx_llm_functions_type ON llm_functions(function_type);
CREATE INDEX idx_llm_functions_active ON llm_functions(is_active);
