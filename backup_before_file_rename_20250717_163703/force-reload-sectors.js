// Force reload sectors and accordion menu
console.log("🔄 Force reloading sector configuration and accordion menu...");

// Step 1: Clear all related localStorage
const clearCache = () => {
    console.log("1️⃣ Clearing localStorage cache...");
    localStorage.removeItem('uiDisplaySettings');
    localStorage.removeItem('activeSector');
    localStorage.removeItem('sectorConfig');
    
    // Clear any other related cache items
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.includes('sector') || key.includes('ui') || key.includes('accordion'))) {
            keysToRemove.push(key);
        }
    }
    
    keysToRemove.forEach(key => {
        console.log(`   Removing: ${key}`);
        localStorage.removeItem(key);
    });
    console.log("   ✅ Cache cleared");
};

// Step 2: Force reinitialize sector config
const reinitializeSectorConfig = async () => {
    console.log("2️⃣ Reinitializing sector configuration...");
    
    try {
        // Import the sector config module
        const { default: sectorConfig } = await import('./client/src/common/js/config/0200-sector-config.js');
        
        // Force reset the initialization flag
        sectorConfig.isInitialized = false;
        sectorConfig.activeSector = null;
        sectorConfig.sectors = [];
        
        // Reinitialize
        await sectorConfig.initialize();
        console.log("   ✅ Sector config reinitialized");
        console.log("   📊 Active sector:", sectorConfig.getActiveSector());
        console.log("   📋 All sectors:", sectorConfig.getAllSectors());
        
        return sectorConfig;
    } catch (error) {
        console.error("   ❌ Error reinitializing sector config:", error);
        return null;
    }
};

// Step 3: Force reinitialize UI settings
const reinitializeUISettings = async () => {
    console.log("3️⃣ Reinitializing UI settings...");
    
    try {
        // Import the UI settings manager
        const { default: UIDisplaySettingsManager } = await import('./client/src/common/js/ui/0200-ui-display-settings.js');
        
        // Force reset the initialization flags
        UIDisplaySettingsManager.initialized = false;
        UIDisplaySettingsManager.settingsApplied = false;
        UIDisplaySettingsManager.settings.clear();
        
        // Reinitialize
        await UIDisplaySettingsManager.initialize();
        console.log("   ✅ UI settings reinitialized");
        
        // Get accordion sections to verify
        const sections = UIDisplaySettingsManager.getAccordionSections();
        console.log("   📋 Accordion sections:", sections.length);
        sections.forEach(section => {
            console.log(`      - ${section.title} (ID: ${section.id})`);
        });
        
        return UIDisplaySettingsManager;
    } catch (error) {
        console.error("   ❌ Error reinitializing UI settings:", error);
        return null;
    }
};

// Step 4: Trigger accordion refresh
const refreshAccordion = () => {
    console.log("4️⃣ Triggering accordion refresh...");
    
    // Dispatch a custom event to trigger accordion refresh
    const event = new CustomEvent('sectorConfigUpdated', {
        detail: { timestamp: Date.now() }
    });
    window.dispatchEvent(event);
    
    // Also try to trigger a React state update if possible
    if (window.React && window.ReactDOM) {
        console.log("   🔄 Triggering React refresh...");
        // Force a re-render by dispatching a storage event
        window.dispatchEvent(new StorageEvent('storage', {
            key: 'sectorConfigUpdate',
            newValue: Date.now().toString()
        }));
    }
    
    console.log("   ✅ Accordion refresh triggered");
};

// Main execution
const main = async () => {
    console.log("🚀 Starting complete sector and accordion reload...");
    
    clearCache();
    
    const sectorConfig = await reinitializeSectorConfig();
    if (!sectorConfig) {
        console.error("❌ Failed to reinitialize sector config, aborting");
        return;
    }
    
    const uiSettings = await reinitializeUISettings();
    if (!uiSettings) {
        console.error("❌ Failed to reinitialize UI settings, aborting");
        return;
    }
    
    refreshAccordion();
    
    console.log("✨ Complete reload finished!");
    console.log("🔄 Refreshing page in 3 seconds to apply changes...");
    
    setTimeout(() => {
        window.location.reload();
    }, 3000);
};

// Execute the main function
main().catch(error => {
    console.error("❌ Error during reload:", error);
    console.log("🔄 Falling back to simple page refresh...");
    setTimeout(() => {
        window.location.reload();
    }, 2000);
});
