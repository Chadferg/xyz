// Bootstrap file - minimal initialization
window.log.info("[Login] Bootstrap initialization");

// Verify critical globals are available
if (!window.log || !window.__DEBUG) {
  console.error("[Login] Critical globals not initialized");
  throw new Error("Login system not properly initialized");
}
