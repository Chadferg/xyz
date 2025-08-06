#!/bin/bash

echo "Fixing CSS import paths in page components to use 5-digit prefixes throughout..."

# Find all page component files that import CSS and fix the CSS filename prefixes
find client/src/pages -name "*-page.js" | while read file; do
    if grep -q "@common-css/pages/" "$file"; then
        echo "Fixing CSS filename prefixes in: $file"
        
        # Fix CSS filename prefixes from 4-digit to 5-digit within the import paths
        # Pattern: @common-css/pages/XXXXX-*/XXXX-pages-style.css → @common-css/pages/XXXXX-*/0XXXX-pages-style.css
        
        # Fix 4-digit CSS filenames to 5-digit (for pages starting with 0)
        sed -i '' 's|@common-css/pages/\([0-9]\{5\}-[^/]*\)/\([0-9]\{4\}\)-pages-style\.css|@common-css/pages/\1/0\2-pages-style.css|g' "$file"
        
        # Fix 4-digit CSS filenames to 5-digit (for pages starting with 1, 2, 3)
        sed -i '' 's|@common-css/pages/\([0-9]\{5\}-[^/]*\)/\([1-9][0-9]\{3\}\)-pages-style\.css|@common-css/pages/\1/0\2-pages-style.css|g' "$file"
        
        echo "  Updated CSS filename prefixes in $file"
    fi
done

echo ""
echo "Also fixing relative CSS import paths in page components..."

# Find all page component files that use relative CSS imports and fix them
find client/src/pages -name "*-page.js" | while read file; do
    if grep -q "\.\./\.\./\.\./common/css/pages/" "$file"; then
        echo "Fixing relative CSS paths in: $file"
        
        # Fix relative CSS filename prefixes from 4-digit to 5-digit
        sed -i '' 's|\.\./\.\./\.\./common/css/pages/\([0-9]\{5\}-[^/]*\)/\([0-9]\{4\}\)-pages-style\.css|../../../common/css/pages/\1/0\2-pages-style.css|g' "$file"
        sed -i '' 's|\.\./\.\./\.\./common/css/pages/\([0-9]\{5\}-[^/]*\)/\([1-9][0-9]\{3\}\)-pages-style\.css|../../../common/css/pages/\1/0\2-pages-style.css|g' "$file"
        
        echo "  Updated relative CSS paths in $file"
    fi
done

echo "✅ CSS page component import fixes completed!"
echo ""
echo "Fixed patterns:"
echo "- '@common-css/pages/XXXXX-*/XXXX-pages-style.css' → '@common-css/pages/XXXXX-*/0XXXX-pages-style.css'"
echo "- '../../../common/css/pages/XXXXX-*/XXXX-pages-style.css' → '../../../common/css/pages/XXXXX-*/0XXXX-pages-style.css'"
echo ""
echo "This ensures 5-digit prefixes are used throughout all CSS import statements."
