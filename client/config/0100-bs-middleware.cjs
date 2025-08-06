/**
 * BrowserSync Middleware Configuration
 *
 * This file configures middleware for BrowserSync, specifically for handling
 * SPA (Single Page Application) routing during development.
 */

module.exports = {
  // Serve index.html for root requests
  server: {
    baseDir: './dist2', // Serve files from the distribution directory
    index: "0100-home.html", // Serve home page as default for root
    middleware: [
      // Add middleware for SPA routing if needed
      // Example: historyApiFallback()
    ]
  },
  // Add other BrowserSync options here if necessary
  // files: ['./dist2/**/*'], // Example: Watch files for changes
  // port: 3000, // Example: Specify a port
};
