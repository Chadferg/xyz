-- Copy data from page_chatbot_integrations to chatbots table
INSERT INTO public.chatbots (page, state, flow_id)
SELECT page_name, flow_type, chatbot_id
FROM public.page_chatbot_integrations
ON CONFLICT (page, state) DO UPDATE
SET flow_id = EXCLUDED.flow_id;
