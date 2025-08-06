CREATE TABLE IF NOT EXISTS llm_configurations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  provider VARCHAR(50) NOT NULL CHECK (provider IN ('OpenAI', 'Anthropic', 'Mistral')),
  model VARCHAR(100) NOT NULL,
  api_key VARCHAR(255) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'standby', 'disabled')),
  purposes TEXT[] DEFAULT ARRAY[]::TEXT[],
  usage_count INTEGER DEFAULT 0,
  last_used TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  created_by VARCHAR(100),
  updated_by VARCHAR(100)
);

-- Enable RLS for security
ALTER TABLE llm_configurations ENABLE ROW LEVEL SECURITY;

-- Create indexes for performance (if they don't already exist)
CREATE INDEX IF NOT EXISTS idx_llm_configurations_status ON llm_configurations(status);
CREATE INDEX IF NOT EXISTS idx_llm_configurations_provider ON llm_configurations(provider);
