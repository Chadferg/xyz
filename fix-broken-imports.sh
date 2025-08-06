#!/bin/bash

# Fix Broken Imports Script
# Remove all Flowise imports from page components

echo "🔧 Fixing broken Flowise imports..."

# Find all page component files that might have Flowise imports
echo "📋 Scanning for broken imports..."

# Remove Flowise imports from all page files
find client/src/pages -name "*.js" -type f | while read file; do
    if grep -q "flowise" "$file"; then
        echo "🔧 Fixing imports in: $file"
        
        # Remove Flowise import lines
        sed -i '' '/.*flowise.*/d' "$file"
        
        # Remove any empty lines left behind
        sed -i '' '/^$/N;/^\n$/d' "$file"
    fi
done

echo "✅ Import fixes complete!"

# Try to build again to check for remaining issues
echo "🔨 Testing build..."
cd client
npm run build > /dev/null 2>&1
BUILD_STATUS=$?

if [ $BUILD_STATUS -eq 0 ]; then
    echo "✅ Build successful! All imports fixed."
else
    echo "⚠️  Build still has issues. Checking for remaining problems..."
    npm run build 2>&1 | grep "Module not found" | head -5
fi

cd ..
echo "🎉 Import fix script complete!"
