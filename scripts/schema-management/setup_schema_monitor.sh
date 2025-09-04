#!/bin/bash
# Schema Monitor Setup Script
# Sets up regular schema extraction and monitoring

set -e

echo "=================================================="
echo "🔧 CONSTRUCT AI - SCHEMA MONITOR SETUP"
echo "=================================================="
echo ""

# Configuration
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
SCRIPT_DIR="$PROJECT_ROOT/scripts/schema-management"
SCHEMA_DIR="$PROJECT_ROOT/docs/schema"

echo "📁 Project Root: $PROJECT_ROOT"
echo "🔧 Scripts: $SCRIPT_DIR"
echo "📄 Schema Directory: $SCHEMA_DIR"
echo ""

# Check if .env file exists
if [ ! -f "$PROJECT_ROOT/.env" ]; then
    echo "❌ ERROR: .env file not found in $PROJECT_ROOT"
    echo "Please ensure your .env file exists with SUPABASE_SERVICE_KEY"
    exit 1
fi

# Load environment variables
echo "🔐 Loading environment variables..."
set -a
. "$PROJECT_ROOT/.env"
set +a

# Test connection methods
echo "🔍 Testing database connection methods..."
echo ""

# Method 1: Standard Supabase Database URL
echo "🔧 Method 1: Direct Supabase Database Connection"
export DATABASE_URL_METHOD_1="postgresql://postgres:$SUPABASE_SERVICE_KEY@db.mseizswoiwyewsidknta.supabase.co:5432/postgres"
echo "Connection URL: ${DATABASE_URL_METHOD_1:0:50}..."
psql "$DATABASE_URL_METHOD_1" -c "SELECT 1" 2>/dev/null && echo "✅ Method 1: SUCCESS" || echo "❌ Method 1: FAILED"

echo ""

# Method 2: Alternative Supabase URL Format
echo "🔧 Method 2: Alternative Supabase Connection"
# Try common Supabase patterns
SUPABASE_HOSTS=("aws-0-eu-central-1.pooler.supabase.com" "db.mseizswoiwyewsidknta.supabase.co")
SUPABASE_PORTS=("5432" "6543")

BEST_CONNECTION=""
for host in "${SUPABASE_HOSTS[@]}"; do
    for port in "${SUPABASE_PORTS[@]}"; do
        TEST_URL="postgresql://postgres:$SUPABASE_SERVICE_KEY@$host:$port/postgres"
        echo "Testing: $host:$port..."
        if psql "$TEST_URL" -c "SELECT 1" 2>/dev/null; then
            BEST_CONNECTION="$TEST_URL"
            echo "✅ Method 2: SUCCESS ($host:$port)"
            break 2
        fi
    done
done

if [ -z "$BEST_CONNECTION" ]; then
    echo "❌ Method 2: All alternatives FAILED"
fi

echo ""

# Method 3: API-based extraction
echo "🔧 Method 3: Rest API Extract"
REST_URL="$SUPABASE_URL/rest/v1"
API_TEST=$(curl -s -H "apikey: $SUPABASE_SERVICE_KEY" -H "Authorization: Bearer $SUPABASE_SERVICE_KEY" "$REST_URL" 2>/dev/null | head -1)
if [ $? -eq 0 ]; then
    echo "✅ Method 3: API Available"
    echo "Can extract table metadata via REST API"
else
    echo "❌ Method 3: API Unavailable"
fi

echo ""

# Determine best working method
if [ -n "$BEST_CONNECTION" ]; then
    SELECTED_CONNECTION="$BEST_CONNECTION"
    echo "🎯 Best Connection Method: $SELECTED_CONNECTION"
elif psql "$DATABASE_URL_METHOD_1" -c "SELECT 1" 2>/dev/null; then
    SELECTED_CONNECTION="$DATABASE_URL_METHOD_1"
    echo "🎯 Best Connection Method: Direct Supabase Connection"
else
    echo "⚠️  WARNING: No direct database connection working"
    echo "📡 Will use API-based extraction as fallback"
    SELECTED_CONNECTION="API"
fi

echo ""

# Create configuration file
CONF_FILE="$SCRIPT_DIR/schema_monitor.conf"
cat > "$CONF_FILE" << EOF
# Construct AI Schema Monitor Configuration
# Generated on $(date)

# Project Settings
PROJECT_ROOT="$PROJECT_ROOT"
SCHEMA_DIR="$SCHEMA_DIR"
SCRIPT_DIR="$SCRIPT_DIR"

# Database Connection
SELECTED_CONNECTION="$SELECTED_CONNECTION"
SUPABASE_URL="$SUPABASE_URL"
SUPABASE_SERVICE_KEY_ENCRYPTED="[HIDDEN]"

# Extraction Settings
EXTRACTION_METHOD="${SELECTED_CONNECTION:-"API"}"
ENVIRONMENT="${ENVIRONMENT:-"development"}"
RETENTION_DAYS="30"

# Scheduled Settings
SCHEDULE_ENABLED="${SCHEDULE_ENABLED:-"false"}"
SCHEDULE_CRON_EXPRESSION="${SCHEDULE_CRON_EXPRESSION:-"0 2 * * *"}"
SCHEDULE_LOG="$SCRIPT_DIR/schema_schedule.log"
EOF

echo "📝 Configuration file created: $CONF_FILE"

# Create schedule script
SCHEDULE_SCRIPT="$SCRIPT_DIR/schedule_schema_extraction.sh"
cat > "$SCHEDULE_SCRIPT" << 'EOF'
#!/bin/bash
# Scheduled Schema Extraction Script
# Add this to cron for regular execution

set -e

# Load configuration
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CONF_FILE="$SCRIPT_DIR/schema_monitor.conf"

if [ ! -f "$CONF_FILE" ]; then
    echo "ERROR: Configuration file not found: $CONF_FILE"
    exit 1
fi

# Load settings
. "$CONF_FILE"

# Log execution
LOG_FILE="${SCHEDULE_LOG:-"$SCRIPT_DIR/schedule.log"}"
echo "[$(date)] Starting scheduled schema extraction" >> "$LOG_FILE"

# Execute extraction
if [ "$EXTRACTION_METHOD" = "API" ]; then
    echo "[$(date)] Using API extraction method" >> "$LOG_FILE"
    bash "$SCRIPT_DIR/extract_supabase_schema.sh" >> "$LOG_FILE" 2>&1
else
    export DATABASE_URL="$SELECTED_CONNECTION"
    echo "[$(date)] Using direct database connection" >> "$LOG_FILE"
    bash "$SCRIPT_DIR/save_schema_snapshot.sh" >> "$LOG_FILE" 2>&1
fi

echo "[$(date)] Scheduled extraction completed" >> "$LOG_FILE"
EOF

chmod +x "$SCHEDULE_SCRIPT"
echo "📅 Schedule script created: $SCHEDULE_SCRIPT"

# Create immediate extraction script
QUICK_EXTRACT_SCRIPT="$SCRIPT_DIR/quick_extract.sh"
cat > "$QUICK_EXTRACT_SCRIPT" << 'EOF'
#!/bin/bash
# Quick Schema Extraction Script
# For immediate execution

cd "$(dirname "${BASH_SOURCE[0]}")"

echo "🚀 Starting quick schema extraction..."
echo "Log will be saved to: $(pwd)/extraction_$(date +%Y%m%d_%H%M%S).log"

# Load configuration
if [ -f "schema_monitor.conf" ]; then
    . "schema_monitor.conf"
fi

# Execute with logging
bash extract_supabase_schema.sh 2>&1 | tee "extraction_$(date +%Y%m%d_%H%M%S).log"

echo ""
echo "✅ Quick extraction completed!"
echo "Check the log file for details."
EOF

chmod +x "$QUICK_EXTRACT_SCRIPT"
echo "⚡ Quick extract script created: $QUICK_EXTRACT_SCRIPT"

echo ""
echo "=================================================="
echo "🎉 SCHEMA MONITOR SETUP COMPLETED!"
echo "=================================================="
echo ""
echo "📂 Files created:"
echo "  - Configuration: scripts/schema-management/schema_monitor.conf"
echo "  - Schedule script: scripts/schema-management/schedule_schema_extraction.sh"
echo "  - Quick extract: scripts/schema-management/quick_extract.sh"
echo ""
echo "🚀 Ready to extract schema:"
echo "  Quick extraction:"
echo "    cd scripts/schema-management && ./quick_extract.sh"
echo ""
echo "  Manual extraction:"
echo "    cd scripts/schema-management && ./extract_supabase_schema.sh"
echo ""
echo "⚙️  Configure scheduling:"
echo ""
echo "  Option A - Unix/Linux (add to crontab):"
echo "    crontab -e"
echo "    Add line: 0 2 * * * ~/project/scripts/schema-management/schedule_schema_extraction.sh"
echo ""
echo "  Option B - macOS LaunchDaemon:"
echo "    Create: ~/Library/LaunchAgents/com.constructai.schema-monitor.plist"
echo ""
echo "✅ Best connection method: $SELECTED_CONNECTION"
echo ""
echo "=================================================="
