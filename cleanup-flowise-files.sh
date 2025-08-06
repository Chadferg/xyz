#!/bin/bash

# Flowise Code Cleanup Script
# This will remove 150+ legacy Flowise chatbot files and switching logic

echo "🧹 Starting Flowise Code Cleanup..."

# Step 1: Create backup of all Flowise files
echo "📦 Creating backup of Flowise files..."
mkdir -p backup/flowise-files
find client/src -name "*flowise*" -type f -exec cp --parents {} backup/flowise-files/ \;

# Step 2: Count files before cleanup
FLOWISE_COUNT=$(find client/src -name "*flowise*" -type f | wc -l)
echo "📊 Found $FLOWISE_COUNT Flowise files to remove"

# Step 3: List files that will be removed (for verification)
echo "📋 Files that will be removed:"
find client/src -name "*flowise*" -type f | head -20
echo "... and $(($FLOWISE_COUNT - 20)) more files"

# Step 4: Remove all Flowise chatbot files
echo "🗑️  Removing Flowise chatbot files..."
find client/src -name "*flowise*" -type f -delete

# Step 5: Remove empty chatbot directories
echo "📁 Removing empty chatbot directories..."
find client/src -type d -name "chatbots" -empty -delete

# Step 6: Verify cleanup
REMAINING_COUNT=$(find client/src -name "*flowise*" -type f | wc -l)
echo "✅ Cleanup complete!"
echo "📊 Files removed: $(($FLOWISE_COUNT - $REMAINING_COUNT))"
echo "📊 Remaining Flowise files: $REMAINING_COUNT"

# Step 7: Show what's left (should be minimal)
if [ $REMAINING_COUNT -gt 0 ]; then
    echo "📋 Remaining Flowise files:"
    find client/src -name "*flowise*" -type f
fi

echo ""
echo "🎉 Flowise code cleanup complete!"
echo "💾 Backup available in: backup/flowise-files/"
echo ""
echo "Next steps:"
echo "1. Remove chatbot switching logic from page components"
echo "2. Update imports to use only LangChain unified architecture"
echo "3. Test the application to ensure no broken imports"
