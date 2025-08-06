-- Add the input_placeholder column to the chatbots table

ALTER TABLE chatbots
ADD COLUMN input_placeholder TEXT;

-- Optional: Add a comment to the column
COMMENT ON COLUMN chatbots.input_placeholder IS 'Optional placeholder text for the chat input field.';
