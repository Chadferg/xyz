module.exports = {
  server: {
    baseDir: "./client/dist2", // Point base directory to the build output
    // Removed outdated routes configuration
  },
  middleware: [
    function(req, res, next) {
      // Security headers
      res.setHeader("X-Frame-Options", "DENY");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("X-XSS-Protection", "1; mode=block");
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
      res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
      res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
      res.setHeader("Cross-Origin-Embedder-Policy", "unsafe-none");
      next();
    },
    require('./0200-bs-middleware.cjs') // Keep custom middleware if needed
  ],
  port: 3002,
  files: ["./client/dist2/**/*"], // Watch the correct build output directory
  watchOptions: {
    ignoreInitial: true
  },
  open: false,
  notify: false,
  ui: false,
  ghostMode: false,
  logLevel: "debug",
  logPrefix: "BS",
  logConnections: true
};
