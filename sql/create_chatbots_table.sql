-- Create the chatbots table if it does not exist
CREATE TABLE public.chatbots (
    page VARCHAR(255) NOT NULL,
    state VARCHAR(255) NOT NULL,
    flow_id VARCHAR(255) NOT NULL,
    PRIMARY KEY (page, state)
);

-- Optional: Add a comment to the table
COMMENT ON TABLE public.chatbots IS 'Stores configurations for chatbots, mapping pages and states to Flowise flow IDs.';
