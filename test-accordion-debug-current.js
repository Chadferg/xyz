// Test current accordion debugging state
console.log("🔍 Testing current accordion state...");

// Test if we can access the settings manager
try {
  // Try to access the settings manager from the window
  if (window.uiDisplaySettingsManager) {
    console.log("✅ Found uiDisplaySettingsManager on window");
    console.log("📋 Settings manager methods:", Object.getOwnPropertyNames(window.uiDisplaySettingsManager));
    
    // Test the getAccordionSections method
    if (typeof window.uiDisplaySettingsManager.getAccordionSections === 'function') {
      console.log("✅ getAccordionSections method exists");
      
      // Call it and see what happens
      console.log("🚀 Calling getAccordionSections...");
      const result = window.uiDisplaySettingsManager.getAccordionSections();
      console.log("📊 Result type:", typeof result);
      console.log("📊 Result:", result);
      
      if (result && typeof result.then === 'function') {
        console.log("⏳ Result is a Promise, awaiting...");
        result.then(sections => {
          console.log("✅ Promise resolved with sections:", sections);
          console.log("📊 Sections count:", sections?.length || 0);
        }).catch(error => {
          console.error("❌ Promise rejected:", error);
        });
      }
    } else {
      console.error("❌ getAccordionSections method not found");
    }
  } else {
    console.error("❌ uiDisplaySettingsManager not found on window");
  }
} catch (error) {
  console.error("❌ Error testing settings manager:", error);
}

// Test organization config
try {
  if (window.organizationConfig) {
    console.log("✅ Found organizationConfig on window");
    const activeOrg = window.organizationConfig.getActiveOrganization();
    console.log("📋 Active organization:", activeOrg);
  } else {
    console.error("❌ organizationConfig not found on window");
  }
} catch (error) {
  console.error("❌ Error testing organization config:", error);
}

console.log("🔍 Test complete");
