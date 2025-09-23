#!/bin/bash
# ES Module Syntax Validation Script
# Run automatically before commits and during CI/CD

set -e

echo "🔍 Validating ES Module Syntax..."
FILES_FAILED=0

# Find all server-side JavaScript files
find server -name "*.js" -type f | while read -r file; do
    if ! node -c "$file" 2>/dev/null; then
        echo "❌ SYNTAX ERROR: $file"
        node -c "$file" 2>&1 || true
        FILES_FAILED=$((FILES_FAILED + 1))
    fi
done

if [ $FILES_FAILED -gt 0 ]; then
    echo "🚫 $FILES_FAILED file(s) failed syntax validation!"
    echo "Fix ES module syntax before proceeding."
    exit 1
else
    echo "✅ All files passed syntax validation!"
fi
