const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkUserRole(email) {
  try {
    const { data, error } = await supabase
      .from('user_management')
      .select('role')
      .eq('email', email)
      .single();

    if (error) throw error;

    if (data) {
      console.log(`User ${email} has the role: ${data.role}`);
    } else {
      console.log(`No user found with email: ${email}`);
    }
  } catch (error) {
    console.error('Error checking user role:', error.message);
  }
}

// Usage
const userEmail = 'tennantalistair@gmail.com';
checkUserRole(userEmail);
