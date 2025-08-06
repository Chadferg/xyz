// Script to check current logged-in user ID
// Run this in browser console on your email management page

console.log('🔍 Checking current user ID...');

// Method 1: Check localStorage/sessionStorage
console.log('📱 Checking browser storage:');
console.log('localStorage:', localStorage);
console.log('sessionStorage:', sessionStorage);

// Method 2: Check for Supabase auth
if (window.supabase) {
  window.supabase.auth.getUser().then(({ data: { user } }) => {
    console.log('👤 Supabase user:', user);
    if (user) {
      console.log('✅ Current user ID:', user.id);
      console.log('📧 Email:', user.email);
    } else {
      console.log('❌ No user logged in');
    }
  });
} else {
  console.log('⚠️ Supabase not found in window object');
}

// Method 3: Check common auth patterns
const authKeys = ['auth', 'user', 'currentUser', 'session', 'token'];
authKeys.forEach(key => {
  const value = localStorage.getItem(key) || sessionStorage.getItem(key);
  if (value) {
    console.log(`🔑 Found ${key}:`, value);
    try {
      const parsed = JSON.parse(value);
      console.log(`📋 Parsed ${key}:`, parsed);
    } catch (e) {
      // Not JSON, that's fine
    }
  }
});

// Method 4: Check for React context or global state
console.log('🌐 Window object keys containing "user" or "auth":');
Object.keys(window).filter(key => 
  key.toLowerCase().includes('user') || 
  key.toLowerCase().includes('auth')
).forEach(key => {
  console.log(`🔍 ${key}:`, window[key]);
});

console.log('✅ Check complete! Look for user ID above.');
console.log('💡 The test emails use user ID: 22564dd8-9bcb-41c3-acc5-569e87551fd1');
