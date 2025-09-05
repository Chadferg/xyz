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

# Install server dependencies - CRITICAL FIX FOR DEPLOYMENT
echo "Installing server dependencies..."
npm --prefix server ci

# Build client
echo "Building client application..."
npm --prefix client run build

# Verify server dependencies are installed
echo "Verifying server dependencies..."
if ! npm --prefix server list express-validator > /dev/null 2>&1; then
    echo "ERROR: express-validator not found in server dependencies"
    echo "Running server dependency installation..."

    # Try installing one more time if verification fails
    npm --prefix server ci

    # Verify again
    if ! npm --prefix server list express-validator > /dev/null 2>&1; then
        echo "ERROR: express-validator still not found after installation"
        exit 1
    fi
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
echo "✅ Server dependencies installed (including express-validator)"
echo "✅ Client built successfully"
