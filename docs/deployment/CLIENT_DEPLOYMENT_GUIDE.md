# Client Deployment Guide

## Overview

This guide explains the client deployment process and clarifies common misconceptions about how the frontend application is built and served.

## Client Architecture

The client is a frontend React application that:
- Gets built using webpack with hashed filenames for cache busting
- Is served statically by the main Node.js server
- Does NOT run as a separate Node.js server

## Build Process

### Production Build
```bash
# From root directory
npm --prefix client run build

# This generates hashed files in client/dist2/ such as:
# - main.f13322d9072287c4368a.js (hashed JavaScript)
# - main.91447902ab20b20afe43.css (hashed CSS)
# - index.html (references the correct hashed files)
```

### Development Build
```bash
# For local development only
npm --prefix client run start:client
```

## Deployment Process

### How Deployment Works
1. **Build Phase**: `npm run build` runs both server and client builds
2. **Serve Phase**: The main server (`npm start`) serves the built client files from `client/dist2/`
3. **No Separate Client Server**: The client doesn't need to run as a Node.js server

### Client Start Script
The client's `start` script now explains the correct usage:
```json
"start": "echo 'Client is built and served by the main server - use npm start from root directory'"
```

This replaces the previous problematic script that tried to run `node dist2/main.js` (which failed because there's no static `main.js` file).

## Common Issues and Solutions

### Issue: "Cannot find module dist2/main.js"
**Cause**: Trying to run the client as a Node.js server
**Solution**: Use `npm start` from the root directory to run the main server

### Issue: Hashed Filenames in Production
**Cause**: Webpack generates hashed filenames for cache busting (normal behavior)
**Solution**: The HtmlWebpackPlugin generates `index.html` with correct references

## Best Practices

1. **Always use root `npm start`** to run the complete application
2. **Use `npm --prefix client run start:client`** for local development only
3. **Never try to run client/dist2 files directly** as Node.js scripts
4. **Let the main server handle static file serving** of built client files

## Related Documentation
- [Customer Deployment Guide](1100_CUSTOMER_DEPLOYMENT.md)
- [Render Deployment Fix](../render/1500_RENDER_DEPLOYMENT_FIX.md)
- [Webpack Configuration](../webpack/1500_WEBPACK_ARCHITECTURE.md)
