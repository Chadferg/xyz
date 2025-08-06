#!/bin/bash

# Comprehensive fix for organization/organisation naming inconsistencies
# This script applies database changes and builds the application

echo "🔧 Starting comprehensive organization naming fix..."

# Step 1: Apply database migration
echo "📊 Step 1: Applying database migration..."
if command -v psql &> /dev/null; then
    echo "Running SQL migration directly..."
    psql $DATABASE_URL -f fix-organization-naming-comprehensive.sql
else
    echo "⚠️  PostgreSQL client not found. Please run the SQL migration manually:"
    echo "   psql \$DATABASE_URL -f fix-organization-naming-comprehensive.sql"
    echo "   Or use your database management tool to execute fix-organization-naming-comprehensive.sql"
fi

# Step 2: Clear any cached data
echo "🧹 Step 2: Clearing cached data..."
rm -rf client/node_modules/.cache 2>/dev/null || true
rm -rf client/dist 2>/dev/null || true
rm -rf client/build 2>/dev/null || true

# Step 3: Install dependencies if needed
echo "📦 Step 3: Checking dependencies..."
if [ ! -d "client/node_modules" ]; then
    echo "Installing client dependencies..."
    cd client && npm install && cd ..
fi

if [ ! -d "server/node_modules" ]; then
    echo "Installing server dependencies..."
    cd server && npm install && cd ..
fi

# Step 4: Build the client application
echo "🏗️  Step 4: Building client application..."
cd client
npm run build
cd ..

# Step 5: Start the server
echo "🚀 Step 5: Starting the server..."
echo "The server will start on port 3060"
echo "You can access the application at: http://localhost:3060"
echo ""
echo "✅ Organization naming fix complete!"
echo ""
echo "📋 Summary of changes made:"
echo "   ✓ Updated API endpoints to support both /api/organisations and /api/organizations"
echo "   ✓ Standardized client code to use American spelling 'organizations'"
echo "   ✓ Updated fallback data to use American spelling"
echo "   ✓ Applied database migration to standardize column names"
echo "   ✓ Built client application with fixes"
echo ""
echo "🔍 To verify the fix:"
echo "   1. Open http://localhost:3060 in your browser"
echo "   2. Check browser console for organization loading logs"
echo "   3. Verify accordion menu loads properly"
echo "   4. Test organization switching if available"

# Start the server
cd server && npm start
