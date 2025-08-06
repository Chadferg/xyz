#!/bin/bash

# Manual Syntax Fix Script
# Fix specific syntax errors identified in build output

echo "🔧 Manual Syntax Fix - Targeted approach..."

# Restore all files from backup first
echo "📦 Restoring files from backup..."
find client/src -name "*.js.backup" | while read backup_file; do
    original_file=${backup_file%.backup}
    if [ -f "$backup_file" ]; then
        echo "   Restoring: $original_file"
        cp "$backup_file" "$original_file"
    fi
done

echo ""
echo "🔍 Testing build to identify remaining issues..."
cd client
npm run build > /tmp/manual_build_test.log 2>&1
BUILD_STATUS=$?

if [ $BUILD_STATUS -eq 0 ]; then
    echo "✅ Build successful! All files restored and working."
else
    echo "📋 Build errors found. Analyzing..."
    
    # Get specific error details
    echo ""
    echo "🔍 Specific syntax errors:"
    grep -A 1 -B 1 "SyntaxError.*Missing semicolon\|SyntaxError.*Unexpected token" /tmp/manual_build_test.log | head -10
    
    echo ""
    echo "📊 Error summary:"
    echo "   Total errors: $(grep -c "ERROR" /tmp/manual_build_test.log)"
    echo "   Syntax errors: $(grep -c "SyntaxError" /tmp/manual_build_test.log)"
    echo "   Missing semicolon: $(grep -c "Missing semicolon" /tmp/manual_build_test.log)"
    echo "   Unexpected token: $(grep -c "Unexpected token" /tmp/manual_build_test.log)"
fi

cd ..

echo ""
echo "🎯 Next steps:"
echo "   1. Files have been restored from backup"
echo "   2. Manual fixes needed for specific syntax issues"
echo "   3. Focus on the files with actual syntax problems"

echo ""
echo "🎉 Manual restore complete!"
