#!/bin/bash

# Fix CSS import statements to use 5-digit prefixes
# This script updates all CSS files that import components with 4-digit prefixes to use 5-digit prefixes

echo "🔧 Fixing CSS import statements to use 5-digit prefixes..."

# Find all CSS files that contain imports with 4-digit prefixes and fix them
find client/src/common/css -name "*.css" -type f -exec grep -l "0200-all-components\.css" {} \; | while read file; do
    echo "Fixing imports in: $file"
    
    # Replace 4-digit prefix imports with 5-digit prefix imports
    sed -i '' 's/0200-all-components\.css/00200-all-components.css/g' "$file"
    sed -i '' 's/0200-all-base\.css/00200-all-base.css/g' "$file"
done

# Also check for any other 4-digit prefix imports in CSS files
find client/src/common/css -name "*.css" -type f -exec grep -l "import.*\/0[0-9][0-9][0-9]-" {} \; | while read file; do
    echo "Checking for other 4-digit imports in: $file"
    
    # Show what needs to be fixed
    grep "import.*\/0[0-9][0-9][0-9]-" "$file" || true
done

echo "✅ CSS import fixes completed!"

# Verify the fixes
echo ""
echo "🔍 Verifying fixes..."
echo "Files still importing 4-digit prefixes:"
find client/src/common/css -name "*.css" -type f -exec grep -l "0200-all-components\.css" {} \; || echo "None found - all fixed!"

echo ""
echo "Files now importing 5-digit prefixes:"
find client/src/common/css -name "*.css" -type f -exec grep -l "00200-all-components\.css" {} \; | wc -l | xargs echo "Count:"
