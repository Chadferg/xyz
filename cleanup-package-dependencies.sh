#!/bin/bash

# Package Dependencies Cleanup Script
# Remove unused Flowise dependencies and update project metadata

echo "🧹 Starting Package Dependencies Cleanup..."

# Step 1: Update root package.json
echo "📦 Updating root package.json..."
if [ -f "package.json" ]; then
    # Update project name and description
    sed -i '' 's/"flowise-integration-test"/"simandou-ai-bundle"/' package.json
    sed -i '' 's/"Comprehensive test suite for Flowise Document Store integration"/"Simandou AI Bundle - Unified LangChain Architecture"/' package.json
    
    # Remove Flowise test script
    sed -i '' '/"test:complete": "node test-complete-flowise-integration.js",/d' package.json
    
    # Remove flowise keyword
    sed -i '' '/^[[:space:]]*"flowise",$/d' package.json
    
    echo "✅ Root package.json updated"
else
    echo "⚠️  Root package.json not found"
fi

# Step 2: Update client package.json
echo "📦 Updating client package.json..."
if [ -f "client/package.json" ]; then
    # Remove flowise-embed dependency
    sed -i '' '/"flowise-embed": "[^"]*",/d' client/package.json
    
    echo "✅ Client package.json updated"
else
    echo "⚠️  Client package.json not found"
fi

# Step 3: Remove unused Flowise test files
echo "🗑️  Removing unused Flowise test files..."
FLOWISE_TEST_FILES=(
    "test-complete-flowise-integration.js"
    "flowise_documents_rows.csv"
    "flowise_response.html"
)

for file in "${FLOWISE_TEST_FILES[@]}"; do
    if [ -f "$file" ]; then
        rm "$file"
        echo "🗑️  Removed: $file"
    fi
done

# Step 4: Clean npm cache and reinstall
echo "🔄 Cleaning npm cache and reinstalling dependencies..."
cd client
npm cache clean --force
npm install
cd ..

echo ""
echo "✅ Package dependencies cleanup complete!"
echo ""
echo "📊 Summary:"
echo "- Updated project name: flowise-integration-test → simandou-ai-bundle"
echo "- Updated description to reflect unified LangChain architecture"
echo "- Removed flowise-embed dependency from client"
echo "- Removed Flowise test scripts and files"
echo "- Cleaned npm cache and reinstalled dependencies"
echo ""
echo "🎉 Your project is now fully modernized with clean dependencies!"
