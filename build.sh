#!/bin/bash
set -e

echo "=== Construct AI Build Process ==="
echo "Installing dependencies and building application..."

# Install root dependencies (if any)
echo "Installing root dependencies..."
npm ci

# Install client dependencies
echo "Installing client dependencies..."
npm --prefix client ci

# Server dependencies now installed via root package.json
# Build client
echo "Building client application..."
npm --prefix client run build

# Verify root dependencies contain express-validator
echo "Verifying dependencies..."
if ! npm list express-validator > /dev/null 2>&1; then
    echo "ERROR: express-validator not found in root dependencies"
    exit 1
fi
# Final verification - test server can start
echo "Testing server startup..."
cd server
if ! node -c src/index.js; then
    echo "ERROR: Server syntax check failed"
    exit 1
fi
cd ..

echo "Build completed successfully!"
echo "✅ Root dependencies installed"
echo "✅ Client dependencies installed"
echo "✅ Root dependencies include server packages (express-validator)"
echo "✅ Client built successfully"
