#!/bin/bash

# Hybrid Architecture Fix Script
# Fix broken imports while preserving working Flowise chatbots

echo "🔧 Starting Hybrid Architecture Fix..."
echo "📋 Current working chatbots:"
echo "   LangChain: 13 chatbots (analyze, compare, compliance, qa, summarize, translate, upsert, etc.)"
echo "   Flowise: 3 chatbots (modal-corresp-reply-upsert, agent_minutes_compilation, agent_risk_assessment)"
echo ""

# Step 1: Audit broken imports
echo "🔍 Step 1: Auditing broken Flowise imports..."

# Find all files with flowise imports
echo "📁 Files with Flowise imports:"
find client/src/pages -name "*.js" -exec grep -l "flowise" {} \; 2>/dev/null | head -10

echo ""
echo "🔍 Checking specific import patterns..."

# Check for specific broken import patterns
echo "❌ Files with broken workspace-flowise imports:"
find client/src/pages -name "*.js" -exec grep -l "workspace-flowise" {} \; 2>/dev/null | wc -l

echo "❌ Files with broken upsert-flowise imports:"
find client/src/pages -name "*.js" -exec grep -l "upsert-flowise" {} \; 2>/dev/null | wc -l

echo "❌ Files with broken agent-flowise imports:"
find client/src/pages -name "*.js" -exec grep -l "agent-flowise" {} \; 2>/dev/null | wc -l

echo ""
echo "✅ Files with working Flowise chatbots (should be preserved):"
echo "   - modal-corresp-reply-upsert"
echo "   - agent_minutes_compilation" 
echo "   - agent_risk_assessment"

echo ""
echo "🔨 Step 2: Testing current build status..."
cd client
npm run build > /tmp/build_output.log 2>&1
BUILD_STATUS=$?

if [ $BUILD_STATUS -eq 0 ]; then
    echo "✅ Build is currently working!"
else
    echo "❌ Build has errors. Error count:"
    grep -c "ERROR" /tmp/build_output.log
    echo ""
    echo "📋 Sample errors:"
    grep "Module not found" /tmp/build_output.log | head -5
fi

cd ..

echo ""
echo "🎯 Step 3: Ready to fix broken imports..."
echo "   - Will preserve 3 working Flowise chatbots"
echo "   - Will remove imports to deleted files"
echo "   - Will maintain hybrid architecture"

echo ""
echo "📊 Architecture Summary:"
echo "   Total Chatbots: 16 (optimized from 148)"
echo "   LangChain: ~13 chatbots"
echo "   Flowise: 3 chatbots (working)"
echo "   Future: n8n + other integrations"

echo ""
echo "🎉 Audit complete! Ready for surgical import cleanup."
