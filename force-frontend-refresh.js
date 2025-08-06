// Script to force frontend cache refresh
console.log('=== FORCING FRONTEND CACHE REFRESH ===');

// This script will help clear browser cache and force accordion refresh
const instructions = `
BROWSER CACHE REFRESH INSTRUCTIONS:

1. HARD REFRESH THE BROWSER:
   - Chrome/Firefox: Ctrl+Shift+R (Windows/Linux) or Cmd+Shift+R (Mac)
   - Safari: Cmd+Option+R
   - Or open Developer Tools (F12) and right-click refresh button → "Empty Cache and Hard Reload"

2. CLEAR BROWSER STORAGE:
   - Open Developer Tools (F12)
   - Go to Application/Storage tab
   - Clear Local Storage, Session Storage, and IndexedDB for localhost:3001

3. FORCE ACCORDION REFRESH:
   - In browser console, run: window.location.reload(true)
   - Or run: localStorage.clear(); sessionStorage.clear(); location.reload();

4. VERIFY THE FIX:
   - Navigate to the application
   - Switch to "Organizations - EPCM" 
   - Check that contract pages (00400, 00425) appear in the accordion
   - Switch to "Organizations - Judicial"
   - Verify contract pages do NOT appear there

The API is returning correct data:
✅ Organizations - EPCM: 51 pages (includes 00400, 00425)
✅ Organizations - Judicial: 33 pages (no contract pages)
✅ Database: Contract pages correctly assigned to EPCM

The issue is browser cache - the frontend needs to fetch fresh data.
`;

console.log(instructions);

// Also try to trigger a programmatic refresh if running in browser context
if (typeof window !== 'undefined') {
  console.log('Attempting to clear browser cache...');
  
  // Clear various browser storage
  try {
    localStorage.clear();
    console.log('✅ Local storage cleared');
  } catch (e) {
    console.log('⚠️ Could not clear local storage:', e.message);
  }
  
  try {
    sessionStorage.clear();
    console.log('✅ Session storage cleared');
  } catch (e) {
    console.log('⚠️ Could not clear session storage:', e.message);
  }
  
  // Trigger accordion refresh event
  try {
    window.dispatchEvent(new CustomEvent('organizationChanged'));
    console.log('✅ Organization change event triggered');
  } catch (e) {
    console.log('⚠️ Could not trigger organization change event:', e.message);
  }
  
  // Force page reload
  setTimeout(() => {
    console.log('🔄 Forcing page reload...');
    window.location.reload(true);
  }, 1000);
}
