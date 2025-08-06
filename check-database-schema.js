import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase configuration');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function checkSchema() {
  console.log('Checking database schema...');

  try {
    // Check flowise_documents table structure
    console.log('\n=== Checking flowise_documents table ===');
    const { data: flowiseData, error: flowiseError } = await supabase
      .from('flowise_documents')
      .select('*')
      .limit(1);

    if (flowiseError) {
      console.error('Error querying flowise_documents:', flowiseError);
    } else {
      console.log('flowise_documents sample data:', flowiseData);
      if (flowiseData.length > 0) {
        console.log('flowise_documents columns:', Object.keys(flowiseData[0]));
      } else {
        console.log('flowise_documents table is empty');
      }
    }

    // Check a_00900_doccontrol_documents table structure
    console.log('\n=== Checking a_00900_doccontrol_documents table ===');
    const { data: doccontrolData, error: doccontrolError } = await supabase
      .from('a_00900_doccontrol_documents')
      .select('*')
      .limit(1);

    if (doccontrolError) {
      console.error('Error querying a_00900_doccontrol_documents:', doccontrolError);
    } else {
      console.log('a_00900_doccontrol_documents sample data:', doccontrolData);
      if (doccontrolData.length > 0) {
        console.log('a_00900_doccontrol_documents columns:', Object.keys(doccontrolData[0]));
      } else {
        console.log('a_00900_doccontrol_documents table is empty');
      }
    }

    // Check flowise_documents_with_stores view
    console.log('\n=== Checking flowise_documents_with_stores view ===');
    const { data: viewData, error: viewError } = await supabase
      .from('flowise_documents_with_stores')
      .select('*')
      .limit(1);

    if (viewError) {
      console.error('Error querying flowise_documents_with_stores:', viewError);
    } else {
      console.log('flowise_documents_with_stores sample data:', viewData);
      if (viewData.length > 0) {
        console.log('flowise_documents_with_stores columns:', Object.keys(viewData[0]));
      } else {
        console.log('flowise_documents_with_stores view is empty');
      }
    }

    // Check document_stores table
    console.log('\n=== Checking document_stores table ===');
    const { data: storesData, error: storesError } = await supabase
      .from('document_stores')
      .select('*')
      .limit(3);

    if (storesError) {
      console.error('Error querying document_stores:', storesError);
    } else {
      console.log('document_stores sample data:', storesData);
      if (storesData.length > 0) {
        console.log('document_stores columns:', Object.keys(storesData[0]));
      }
    }

  } catch (error) {
    console.error('Error checking schema:', error);
  }
}

// Run the script
checkSchema();
