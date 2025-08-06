const path = require('path');
const mime = require('mime-types');

module.exports = {
  injectChanges: false,
  files: ['./**/*.{html,htm,css,js}'],
  watchOptions: {
    ignored: 'node_modules'
  },
  server: {
    baseDir: './dist2',
    index: "0100-home.html", // Corrected default index
    middleware: [
      // MIME type middleware
      function(req, res, next) {
        const ext = path.extname(req.url);
        if (ext === '.js') {
          res.setHeader('Content-Type', 'application/javascript');
        } else if (ext === '.css') {
          res.setHeader('Content-Type', 'text/css');
        }
        next();
      },
      // CORS middleware
      function(req, res, next) {
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'X-Requested-With, content-type, Authorization');
        next();
      },
      // CSP middleware
      function(req, res, next) {
        res.setHeader(
          'Content-Security-Policy',
          "default-src 'self' ws: wss:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://flowise-l8hx.onrender.com https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/js/bootstrap.bundle.min.js; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css; img-src 'self' data: http: https:; connect-src 'self' ws: wss: https: https://flowise-l8hx.onrender.com; frame-src 'self' https://cdn.jsdelivr.net https://flowise-l8hx.onrender.com;"
        );
        next();
      }
    ]
  }
};
