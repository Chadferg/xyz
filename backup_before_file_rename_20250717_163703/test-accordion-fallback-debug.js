/**
 * Debug script to test accordion sections generation with fallback data
 */

// Import the settings manager
import settingsManagerFixed from './client/src/common/js/ui/00200-ui-display-settings-fixed.js';

async function debugAccordionFallback() {
  console.log("🔍 === DEBUGGING ACCORDION FALLBACK SECTIONS ===");
  
  try {
    // Initialize the settings manager
    console.log("1. Initializing settings manager...");
    await settingsManagerFixed.initialize(true); // Force initialization
    
    // Check the fallback pages
    console.log("2. Checking fallback pages in dbPages:");
    console.log("   dbPages length:", settingsManagerFixed.dbPages.length);
    console.log("   dbPages content:", settingsManagerFixed.dbPages.map(p => ({
      name: p.page_name,
      prefix: p.page_prefix,
      sector_id: p.sector_id,
      organization_id: p.organization_id
    })));
    
    // Get accordion sections
    console.log("3. Getting accordion sections...");
    const sections = settingsManagerFixed.getAccordionSections();
    
    console.log("4. Accordion sections result:");
    console.log("   Total sections:", sections.length);
    console.log("   Section titles:", sections.map(s => s.title));
    
    // Detailed section analysis
    console.log("5. Detailed section analysis:");
    sections.forEach((section, index) => {
      console.log(`   Section ${index + 1}:`);
      console.log(`     - ID: ${section.id}`);
      console.log(`     - Title: ${section.title}`);
      console.log(`     - Links count: ${section.links ? section.links.length : 0}`);
      console.log(`     - Links:`, section.links?.map(l => l.title) || []);
      console.log(`     - Visible: ${section.visible}`);
      console.log(`     - Sector: ${section.sector}`);
      console.log(`     - Subsections count: ${section.subsections ? Object.keys(section.subsections).length : 0}`);
    });
    
    // Check if fallback pages are being processed
    console.log("6. Checking for fallback page processing:");
    const fallbackPageNames = ['Home', 'Document Control', 'Email Management'];
    fallbackPageNames.forEach(name => {
      const foundSection = sections.find(s => s.title === name);
      if (foundSection) {
        console.log(`   ✅ Found ${name} section:`, foundSection.id);
      } else {
        console.log(`   ❌ Missing ${name} section`);
      }
    });
    
    // Check settings
    console.log("7. Checking settings state:");
    console.log("   Settings size:", settingsManagerFixed.settings.size);
    console.log("   Initialized:", settingsManagerFixed.initialized);
    
  } catch (error) {
    console.error("❌ Error during debug:", error);
  }
}

// Run the debug
debugAccordionFallback().then(() => {
  console.log("🏁 Debug complete");
}).catch(error => {
  console.error("💥 Debug failed:", error);
});
