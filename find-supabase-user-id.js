// Script to find your actual Supabase user ID
// Run this in browser console on your email management page

console.log('🔍 Finding your Supabase user ID...');

// Check for Supabase auth token in localStorage
const supabaseKeys = Object.keys(localStorage).filter(key => 
  key.includes('supabase') || 
  key.includes('auth') || 
  key.includes('session')
);

console.log('🔑 Found potential auth keys:', supabaseKeys);

supabaseKeys.forEach(key => {
  const value = localStorage.getItem(key);
  console.log(`📋 ${key}:`, value);
  
  try {
    const parsed = JSON.parse(value);
    console.log(`📊 Parsed ${key}:`, parsed);
    
    // Look for user object
    if (parsed.user) {
      console.log('👤 Found user in', key, ':', parsed.user);
      console.log('✅ USER ID:', parsed.user.id);
    }
    
    // Look for access_token
    if (parsed.access_token) {
      console.log('🎫 Found access token in', key);
      // Decode JWT to get user info
      try {
        const payload = JSON.parse(atob(parsed.access_token.split('.')[1]));
        console.log('🔓 Token payload:', payload);
        if (payload.sub) {
          console.log('✅ USER ID from token:', payload.sub);
        }
      } catch (e) {
        console.log('❌ Could not decode token');
      }
    }
  } catch (e) {
    console.log(`⚠️ Could not parse ${key} as JSON`);
  }
});

// Also check sessionStorage
console.log('\n📱 Checking sessionStorage...');
const sessionKeys = Object.keys(sessionStorage).filter(key => 
  key.includes('supabase') || 
  key.includes('auth') || 
  key.includes('session')
);

sessionKeys.forEach(key => {
  const value = sessionStorage.getItem(key);
  try {
    const parsed = JSON.parse(value);
    if (parsed.user && parsed.user.id) {
      console.log('✅ USER ID from sessionStorage:', parsed.user.id);
    }
  } catch (e) {
    // Not JSON
  }
});

// Check if Supabase is available globally
if (window.supabase) {
  console.log('\n🌐 Supabase found globally, checking auth...');
  window.supabase.auth.getUser().then(({ data: { user }, error }) => {
    if (error) {
      console.log('❌ Auth error:', error);
    } else if (user) {
      console.log('✅ CURRENT USER ID:', user.id);
      console.log('📧 Email:', user.email);
      console.log('👤 Full user object:', user);
    } else {
      console.log('❌ No user logged in');
    }
  });
} else {
  console.log('⚠️ Supabase not found in window object');
}

console.log('\n💡 Test emails use user ID: 22564dd8-9bcb-41c3-acc5-569e87551fd1');
console.log('🎯 Compare your actual user ID with the test user ID above');
