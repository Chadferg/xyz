// Direct test of the accordion API to verify it's working
console.log("Testing accordion API directly...");

async function testAccordionAPI() {
  try {
    console.log("🔍 Fetching from /api/accordion-sections...");
    const response = await fetch('/api/accordion-sections');
    
    console.log("📊 Response status:", response.status, response.statusText);
    
    if (response.ok) {
      const data = await response.json();
      console.log("✅ API Response received:");
      console.log("- Has data:", !!data);
      console.log("- Has sections:", !!data.sections);
      console.log("- Sections count:", data.sections?.length || 0);
      console.log("- Response keys:", Object.keys(data || {}));
      
      if (data.sections && data.sections.length > 0) {
        console.log("📋 First few sections:");
        data.sections.slice(0, 3).forEach((section, index) => {
          console.log(`  ${index + 1}. ${section.title || 'Untitled'} (ID: ${section.id})`);
        });
        
        if (data.sections.length === 53) {
          console.log("🎉 SUCCESS: API returned exactly 53 sections as expected!");
        } else {
          console.log(`⚠️ WARNING: Expected 53 sections, got ${data.sections.length}`);
        }
      } else {
        console.log("❌ ERROR: No sections in API response");
      }
    } else {
      console.log("❌ ERROR: API request failed");
    }
  } catch (error) {
    console.error("💥 ERROR: Exception during API test:", error);
  }
}

// Run the test
testAccordionAPI();
