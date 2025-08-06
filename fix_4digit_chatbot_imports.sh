#!/bin/bash

echo "Fixing chatbot import paths for 4-digit prefix pages to use correct 4-digit chatbot filenames..."

# Find all page component files that import chatbots with 5-digit prefixes but should use 4-digit
find client/src/pages -name "*-page.js" | while read file; do
    if grep -q "chatbots/0[1-9][0-9]\{3\}-" "$file"; then
        echo "Fixing 4-digit chatbot imports in: $file"
        
        # Fix chatbot imports from 5-digit to 4-digit for pages starting with 01, 02, 03
        # Pattern: ./chatbots/0XXXX-XX-*-flowise.js → ./chatbots/XXXX-XX-*-flowise.js
        sed -i '' 's|chatbots/0\([1-9][0-9]\{3\}\)-\([0-9]\{2\}\)-\([^/]*\)\.js|chatbots/\1-\2-\3.js|g' "$file"
        
        echo "  Updated 4-digit chatbot imports in $file"
    fi
done

echo ""
echo "Also checking index files for 4-digit chatbot imports..."

# Find all index files that might import chatbots with incorrect prefixes
find client/src/pages -name "*-index.js" | while read file; do
    if grep -q "chatbots/0[1-9][0-9]\{3\}-" "$file"; then
        echo "Fixing 4-digit chatbot imports in index: $file"
        
        # Fix chatbot imports from 5-digit to 4-digit
        sed -i '' 's|chatbots/0\([1-9][0-9]\{3\}\)-\([0-9]\{2\}\)-\([^/]*\)\.js|chatbots/\1-\2-\3.js|g' "$file"
        
        echo "  Updated 4-digit chatbot imports in $file"
    fi
done

echo "✅ 4-digit chatbot import fixes completed!"
echo ""
echo "Fixed pattern: './chatbots/0XXXX-XX-*-flowise.js' → './chatbots/XXXX-XX-*-flowise.js'"
echo "This aligns import statements with actual 4-digit chatbot file names for pages 1000+."
