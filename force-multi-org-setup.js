// Force multi-organization setup for EPCM + Shared
console.log('=== FORCING MULTI-ORGANIZATION SETUP ===');

// Clear any existing localStorage
try {
  localStorage.removeItem('lastActiveOrganization');
  console.log('✅ Cleared localStorage');
} catch (error) {
  console.log('⚠️ Could not clear localStorage:', error);
}

// Check current port
console.log('Current port:', window.location.port);
console.log('Is development port:', window.location.port === '3001' || window.location.port === '3060');

// Force reload to trigger organization re-initialization
console.log('🔄 Forcing page reload to re-initialize organizations...');
setTimeout(() => {
  window.location.reload(true);
}, 1000);
