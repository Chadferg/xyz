can // Force accordion refresh and test script
console.log("🔄 Force Accordion Refresh Script");
console.log("================================");

// Step 1: Test the API directly
async function testAPI() {
  console.log("\n📡 Step 1: Testing API directly...");
  try {
    const response = await fetch('/api/accordion-sections');
    console.log("API Status:", response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log("✅ API Working - Sections count:", data.sections?.length || 0);
      return data.sections?.length || 0;
    } else {
      console.log("❌ API Failed");
      return 0;
    }
  } catch (error) {
    console.error("💥 API Error:", error);
    return 0;
  }
}

// Step 2: Force browser cache clear
function forceCacheClear() {
  console.log("\n🧹 Step 2: Forcing cache clear...");
  
  // Clear various caches
  if ('caches' in window) {
    caches.keys().then(names => {
      names.forEach(name => {
        caches.delete(name);
        console.log("Cleared cache:", name);
      });
    });
  }
  
  // Force reload with cache bypass
  console.log("🔄 Forcing hard refresh...");
  setTimeout(() => {
    window.location.reload(true);
  }, 1000);
}

// Step 3: Check if new accordion code is loaded
function checkAccordionCode() {
  console.log("\n🔍 Step 3: Checking if new accordion code is loaded...");
  
  // Look for the cache buster log that should appear
  const originalLog = console.log;
  let cacheBusterFound = false;
  
  console.log = function(...args) {
    const message = args.join(' ');
    if (message.includes('🚀 CACHE BUSTER')) {
      cacheBusterFound = true;
      console.log("✅ NEW CODE DETECTED: Cache buster found!");
    }
    originalLog.apply(console, args);
  };
  
  // Check after 3 seconds
  setTimeout(() => {
    if (!cacheBusterFound) {
      console.log("⚠️ NEW CODE NOT DETECTED: Still using old cached version");
      console.log("💡 Try: Ctrl+F5 (Windows) or Cmd+Shift+R (Mac) for hard refresh");
    }
    console.log = originalLog; // Restore original console.log
  }, 3000);
}

// Run the tests
async function runTests() {
  const apiSectionCount = await testAPI();
  
  if (apiSectionCount === 53) {
    console.log("🎉 API is working correctly with 53 sections!");
    console.log("🔍 If accordion still shows 4 sections, it's a caching issue.");
    checkAccordionCode();
  } else if (apiSectionCount > 0) {
    console.log(`⚠️ API returned ${apiSectionCount} sections (expected 53)`);
  } else {
    console.log("❌ API is not working - check server logs");
  }
  
  console.log("\n📋 Next Steps:");
  console.log("1. Check browser console for '[ACCORDION_API] 🚀 CACHE BUSTER' message");
  console.log("2. If not found, try hard refresh: Ctrl+F5 or Cmd+Shift+R");
  console.log("3. Look for '[ACCORDION_API] ========== ATTEMPTING API FETCH ==========' logs");
  console.log("4. If API logs appear but still get 4 sections, check API response");
}

// Auto-run the tests
runTests();

// Also provide manual functions
window.testAccordionAPI = testAPI;
window.forceCacheClear = forceCacheClear;
window.checkAccordionCode = checkAccordionCode;

console.log("\n🛠️ Manual functions available:");
console.log("- testAccordionAPI() - Test API directly");
console.log("- forceCacheClear() - Force cache clear and reload");
console.log("- checkAccordionCode() - Check if new code is loaded");
