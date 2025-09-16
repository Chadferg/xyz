/Users/_PropAI/simandou-ai-bundle/sql/match_email_chad_ferguson_constructai_biz_vector.sqlimport fetch from 'node-fetch';

const API_BASE_URL = 'http://localhost:3060/rest/v1'; // Assuming server runs on 3060

async function insertEmailData() {
  const emailData = {
    message_id: `msg_${Date.now()}`,
    thread_id: `thread_${Date.now()}`,
    sender_email: 'sender@example.com',
    sender_name: 'Test Sender',
    to_recipients: 'recipient@example.com',
    subject: 'Updated Test Email Subject',
    body: 'This is the updated body of the test email for email_data.',
    received_at: new Date().toISOString(),
  };

  try {
    console.log('Inserting into email_data...');
    const response = await fetch(`${API_BASE_URL}/email_data`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY, // Use service key to bypass RLS
        'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}` // Use service key for RLS bypass
      },
      body: JSON.stringify(emailData),
    });

    const result = await response.json();
    if (response.ok) {
      console.log('Successfully inserted into email_data:', result);
      return { id: result[0].id, body: emailData.body }; // Return ID and body for vector table
    } else {
      console.error('Error inserting into email_data:', result);
      throw new Error(`Failed to insert email_data: ${JSON.stringify(result)}`);
    }
  } catch (error) {
    console.error('Network or other error during email_data insertion:', error);
    throw error;
  }
}

async function insertEmailVector(emailId, emailBody) {
  const emailVectorData = {
    embedding: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0], // Sample vector data
    metadata: { email_id: emailId, type: 'email_content_embedding' }, // Link to email_data
    content: emailBody, // Store the email body in the content field
    is_read: false,
    is_starred: false,
    is_important: false,
  };

  try {
    console.log('Inserting into email_vector...');
    const response = await fetch(`${API_BASE_URL}/email_vector`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': process.env.SUPABASE_SERVICE_ROLE_KEY, // Use service key to bypass RLS
        'Authorization': `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}` // Use service key for RLS bypass
      },
      body: JSON.stringify(emailVectorData),
    });

    const result = await response.json();
    if (response.ok) {
      console.log('Successfully inserted into email_vector:', result);
    } else {
      console.error('Error inserting into email_vector:', result);
      throw new Error(`Failed to insert email_vector: ${JSON.stringify(result)}`);
    }
  } catch (error) {
    console.error('Network or other error during email_vector insertion:', error);
    throw error;
  }
}

async function main() {
  // Load environment variables from the root .env file
  const dotenv = await import('dotenv');
  const path = await import('path');
  const { fileURLToPath } = await import('url');

  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);
  const envPath = path.resolve(__dirname, '../.env'); // Adjust path to root .env
  dotenv.config({ path: envPath });

  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error('SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is not set in .env. Please ensure your .env file is configured correctly.');
    return;
  }

  try {
    const { id: emailId, body: emailBody } = await insertEmailData();
    if (emailId) {
      console.log('Email data record inserted successfully. Skipping email_vector insertion for testing.');
      // await insertEmailVector(emailId, emailBody); // Temporarily commented out
      // console.log('Both records inserted successfully!');
    }
  } catch (error) {
    console.error('Failed to insert records:', error);
  }
}

main();
