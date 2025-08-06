const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseKey);

async function assignAdminRole(email) {
  try {
    // First, get the user's ID from their email
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single();

    if (userError) throw userError;
    if (!userData) throw new Error('User not found');

    // Update the user's role to 'admin' in the user_management table
    const { data, error } = await supabase
      .from('user_management')
      .update({ role: 'admin' })
      .eq('user_id', userData.id);

    if (error) throw error;

    console.log(`Admin role assigned to user with email: ${email}`);
  } catch (error) {
    console.error('Error assigning admin role:', error.message);
  }
}

// Usage
const userEmail = 'tennantalistair@gmail.com';
assignAdminRole(userEmail);
