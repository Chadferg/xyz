#!/bin/bash
set -e

echo "Building client locally..."
cd client

# Install dependencies
npm ci

# Build for production
npm run build

echo "Build complete. Built files are in client/dist2/"
echo ""
echo "To deploy:"
echo "1. git add client/dist2"
echo "2. git commit -m 'Update built client files'"
echo "3. git push"
echo "4. In Render, set Build Command to: echo 'Using pre-built files'"
echo "5. Keep Start Command as: cd server && npm start"
