#!/bin/bash

echo "Fixing chatbot import statements to use 4-digit prefixes..."

# Find all page component files that import chatbots and fix the import paths
find client/src/pages -name "*-page.js" -o -name "*-index.js" | while read file; do
    if grep -q "chatbots/" "$file"; then
        echo "Fixing chatbot imports in: $file"
        
        # Fix all 5-digit chatbot imports to 4-digit
        sed -i '' 's|chatbots/00\([0-9]\{3\}\)-|chatbots/0\1-|g' "$file"
        
        echo "  Updated chatbot imports in $file"
    fi
done

echo "✅ Chatbot import fixes completed!"
echo ""
echo "Fixed pattern: './chatbots/00XXX-' → './chatbots/0XXX-'"
echo "This aligns import statements with actual 4-digit chatbot file names."
