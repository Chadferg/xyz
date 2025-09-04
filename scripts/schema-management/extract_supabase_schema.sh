#!/bin/bash
# Extract Supabase Schema - Local Development Script
# Sets up DATABASE_URL for Supabase and runs schema extraction

set -e

echo "[$(date)] Setting up Supabase schema extraction..."
echo "[$(date)] Project: mseizswoiwyewsidknta.supabase.co"

# Load environment variables from project .env file
if [ -f "../../.env" ]; then
    echo "[$(date)] Loading environment variables..."
    # Source the .env file to get SUPABASE_SERVICE_KEY
    set -a
    . "../../.env"
    set +a
else
    echo "[$(date)] ERROR: .env file not found in project root"
    echo "[$(date)] Please ensure .env file exists with SUPABASE_SERVICE_KEY"
    exit 1
fi

# Construct DATABASE_URL for Supabase (using service role key)
# Format: postgresql://postgres:[service_key]@db.[project-ref].supabase.co:5432/postgres
export DATABASE_URL="postgresql://postgres:$(echo "$SUPABASE_SERVICE_KEY" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')@db.mseizswoiwyewsidknta.supabase.co:5432/postgres"

# Export environment to distinguish this from production
export ENVIRONMENT="${ENVIRONMENT:-"development"}"
export RENDER_ENVIRONMENT="${ENVIRONMENT}"

echo "[$(date)] Database connection configured..."
echo "[$(date)] Environment: $ENVIRONMENT"
echo "[$(date)] Database: Supabase (mseizswoiwyewsidknta)"

# Run the schema snapshot script
echo "[$(date)] Executing schema extraction..."
./save_schema_snapshot.sh

# Also update the current reference file
if [ -d "../../docs/schema" ]; then
    echo "[$(date)] Updating current schema reference file..."

    # Find the latest snapshot
    LATEST_SNAPSHOT=$(find ./docs/schema -name "snapshot_${ENVIRONMENT}_*.sql" | sort | tail -1)

    if [ -n "$LATEST_SNAPSHOT" ]; then
        cp "$LATEST_SNAPSHOT" ../../docs/schema/current-full-schema.sql
        LATEST_SIZE=$(stat -f%z $LATEST_SNAPSHOT 2>/dev/null || stat -c%s $LATEST_SNAPSHOT 2>/dev/null || wc -c < $LATEST_SNAPSHOT)
        echo "[$(date)] ✅ Updated current-full-schema.sql ($LATEST_SIZE bytes)"
        echo "[$(date)] Source: $LATEST_SNAPSHOT"
    else
        echo "[$(date)] ⚠️  No new schema snapshots found"
    fi
else
    echo "[$(date)] ⚠️  docs/schema directory not found in project root"
fi

echo "[$(date)] Schema extraction completed successfully!"
echo "[$(date)] You now have:"
echo "  - Timestamped schema snapshot in docs/schema/"
echo "  - Updated current-full-schema.sql reference file"
echo "  - CSV file for easy schema comparisons"
echo "  - Metadata file with snapshot information"
