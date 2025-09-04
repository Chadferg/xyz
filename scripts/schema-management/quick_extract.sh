#!/bin/bash
# Quick Schema Extraction Script
# For immediate execution

cd "$(dirname "${BASH_SOURCE[0]}")"

echo "🚀 Starting quick schema extraction..."
echo "Log will be saved to: $(pwd)/extraction_$(date +%Y%m%d_%H%M%S).log"

# Load configuration if it exists
if [ -f "schema_monitor.conf" ]; then
    echo "Loading configuration..."
    . "schema_monitor.conf"
fi

# Source environment variables
if [ -f "../../.env" ]; then
    echo "Loading environment variables..."
    set -a
    . "../../.env"
    set +a
else
    echo "ERROR: .env file not found in project root"
    exit 1
fi

# Execute with logging
bash extract_supabase_schema.sh 2>&1 | tee "extraction_$(date +%Y%m%d_%H%M%S).log"

echo ""
echo "✅ Quick extraction completed!"
echo "Check the log file for details."
echo ""
echo "📄 Latest schema files:"
ls -la ../../docs/schema/ | head -10
