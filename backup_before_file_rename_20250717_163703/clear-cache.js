// Clear cache script to reset sector configuration and UI settings
console.log("🧹 Clearing cache and resetting sector configuration...");

// Clear localStorage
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
    console.log(`Removing localStorage key: ${key}`);
    localStorage.removeItem(key);
});

console.log("✅ Cache cleared! Please refresh the page to see the updated accordion menu.");
console.log("🔄 Refreshing page in 2 seconds...");

setTimeout(() => {
    window.location.reload();
}, 2000);
