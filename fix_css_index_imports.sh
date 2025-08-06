#!/bin/bash

echo "Fixing CSS import paths in index files to use 5-digit prefixes..."

# Find all index files that import CSS and fix the import paths
find client/src/pages -name "*-index.js" | while read file; do
    if grep -q "@common-css/pages/" "$file"; then
        echo "Fixing CSS imports in: $file"
        
        # Fix all 4-digit CSS imports to 5-digit
        # Pattern: @common-css/pages/XXXX- → @common-css/pages/0XXXX-
        sed -i '' 's|@common-css/pages/\([0-9]\{4\}\)-|@common-css/pages/0\1-|g' "$file"
        
        echo "  Updated CSS imports in $file"
    fi
done

echo "✅ CSS index import fixes completed!"
echo ""
echo "Fixed pattern: '@common-css/pages/XXXX-' → '@common-css/pages/0XXXX-'"
echo "This aligns import statements with actual 5-digit CSS folder names."
