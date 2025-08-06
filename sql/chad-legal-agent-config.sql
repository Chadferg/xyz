-- Chad's Legal Agent Configuration - 5-Digit Prefix Standard
-- This configuration adds Chad's legal agent to the modal_configurations table

INSERT INTO public.modal_configurations (
  id, modal_key, display_name, component_path, target_page_prefix, 
  target_state, chatbot_id, integration_type, interaction_style, is_legacy
) VALUES (
  gen_random_uuid(), 'A-00435-03-001-legal-analysis', 'Legal Analysis',
  '@pages/00435-contracts-post-award/components/agents/00435-03-legal-agent-modal.js',
  '00435', 'Agent', '00435-legal-agent', 'LangChain', 'Input Form', false
) ON CONFLICT (modal_key) DO NOTHING;

-- Verify the configuration was added
SELECT * FROM public.modal_configurations 
WHERE target_page_prefix = '00435' 
AND target_state = 'Agent' 
AND modal_key = 'A-00435-03-001-legal-analysis';
