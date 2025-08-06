// Accordion Diagnosis Script
console.log("🔍 ACCORDION DIAGNOSIS STARTING...");

// Check if the updated component is loaded
const checkComponentVersion = () => {
  console.log("📋 Component Version Check:");
  
  // Look for the cache buster in the source code
  const scripts = document.querySelectorAll('script');
  let foundCacheBuster = false;
  
  scripts.forEach((script, index) => {
    if (script.src && script.src.includes('main.js')) {
      console.log(`Script ${index}: ${script.src}`);
      
      // Try to fetch and check the content
      fetch(script.src)
        .then(response => response.text())
        .then(content => {
          if (content.includes('CACHE BUSTER')) {
            console.log("✅ FOUND: Cache buster in compiled JavaScript");
            foundCacheBuster = true;
          } else {
            console.log("❌ NOT FOUND: Cache buster missing from compiled JavaScript");
          }
          
          if (content.includes('[ACCORDION_API]')) {
            console.log("✅ FOUND: Accordion API logging in compiled JavaScript");
          } else {
            console.log("❌ NOT FOUND: Accordion API logging missing from compiled JavaScript");
          }
        })
        .catch(err => console.log("Error checking script content:", err));
    }
  });
  
  setTimeout(() => {
    if (!foundCacheBuster) {
      console.log("🚨 DIAGNOSIS: Browser is using cached JavaScript without the updates");
      console.log("💡 SOLUTION: Force refresh with Ctrl+F5 (Windows) or Cmd+Shift+R (Mac)");
    }
  }, 2000);
};

// Check current accordion state
const checkAccordionState = () => {
  console.log("📋 Current Accordion State:");
  
  // Look for accordion elements
  const accordionButton = document.querySelector('#toggle-accordion');
  const accordionContainer = document.querySelector('.menu-container');
  const accordionSections = document.querySelectorAll('.accordion-section');
  
  console.log("Accordion button found:", !!accordionButton);
  console.log("Accordion container found:", !!accordionContainer);
  console.log("Accordion sections count:", accordionSections.length);
  
  if (accordionSections.length === 4) {
    console.log("🚨 ISSUE CONFIRMED: Only 4 sections found (fallback data)");
    console.log("💡 This means the API data is not being used");
  } else if (accordionSections.length === 53) {
    console.log("✅ SUCCESS: 53 sections found (API data working)");
  } else {
    console.log(`⚠️ UNEXPECTED: ${accordionSections.length} sections found`);
  }
};

// Test API directly
const testAPI = async () => {
  console.log("📋 Direct API Test:");
  try {
    const response = await fetch('/api/accordion-sections');
    if (response.ok) {
      const data = await response.json();
      console.log("✅ API Response:", {
        success: data.success,
        sectionsCount: data.sections?.length || 0,
        firstSection: data.sections?.[0]?.title || 'N/A'
      });
    } else {
      console.log("❌ API Failed:", response.status, response.statusText);
    }
  } catch (error) {
    console.log("💥 API Error:", error.message);
  }
};

// Run all checks
const runDiagnosis = async () => {
  console.log("🔍 RUNNING COMPLETE ACCORDION DIAGNOSIS...");
  console.log("=====================================");
  
  await testAPI();
  checkComponentVersion();
  checkAccordionState();
  
  console.log("=====================================");
  console.log("🔍 DIAGNOSIS COMPLETE");
  
  // Provide final recommendation
  setTimeout(() => {
    console.log("📋 FINAL RECOMMENDATION:");
    console.log("1. If API returns 53 sections but accordion shows 4:");
    console.log("   → Browser cache issue - Hard refresh needed");
    console.log("2. If cache buster not found in compiled JS:");
    console.log("   → Webpack hasn't rebuilt - Check build process");
    console.log("3. If accordion sections count ≠ 53:");
    console.log("   → Component not using API data - Check logs");
  }, 3000);
};

// Auto-run diagnosis
runDiagnosis();

// Make functions available globally
window.runAccordionDiagnosis = runDiagnosis;
window.testAccordionAPI = testAPI;
window.checkAccordionVersion = checkComponentVersion;

console.log("🛠️ Diagnosis functions available:");
console.log("- runAccordionDiagnosis()");
console.log("- testAccordionAPI()");
console.log("- checkAccordionVersion()");
