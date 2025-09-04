#!/bin/bash
# Render-compatible schema change checker
# Uses Render environment variables and sends alerts

set -e

echo "[$(date)] Checking for schema changes..."

# Render environment variables
TIMESTAMP=$(date +%Y%m%d%H%M%S)
ENVIRONMENT=${RENDER_ENVIRONMENT:-${ENVIRONMENT:-"development"}}
DIR="${HOME}/schemas"
APPROVED_SCHEMAS="${HOME}/approved-schemas"
CURRENT="$DIR/current_${ENVIRONMENT}.sql"
APPROVED="$APPROVED_SCHEMAS/latest_approved.sql"

mkdir -p "$DIR"
mkdir -p "$APPROVED_SCHEMAS"

# Setup database connection from Render DATABASE_URL or individual variables
if [ -n "$DATABASE_URL" ]; then
    export PGUSER=$(echo "$DATABASE_URL" | sed -E 's/postgresql:\/\/([^:]*):.*/\1/')
    export PGPASSWORD=$(echo "$DATABASE_URL" | sed -E 's/postgresql:\/\/[^:]*:(.*)@.*/\1/')
    export PGHOST=$(echo "$DATABASE_URL" | sed -E 's/postgresql:\/\/[^:]*:[^@]*@([^:]*).*/\1/')
    export PGPORT=$(echo "$DATABASE_URL" | sed -E 's/postgresql:\/\/[^:]*:[^@]*@.*:([^\/]*).*/\1/')
    export PGDATABASE=$(echo "$DATABASE_URL" | sed -E 's/.*\/([^?]*).*/\1/')
    export PGSSLMODE=require
fi

# Fallback to standard PG environment variables
export PGUSER=${PGUSER:-$(echo "$DATABASE_URL" | sed -E 's/postgresql:\/\/([^:]*):.*/\1/')}
export PGHOST=${PGHOST:-$(echo "$DATABASE_URL" | sed -E 's/postgresql:\/\/[^:]*:[^@]*@([^:]*).*/\1/')}
export PGPORT=${PGPORT:-$(echo "$DATABASE_URL" | sed -E 's/postgresql:\/\/[^:]*:[^@]*@.*:([^\/]*).*/\1/')}
export PGDATABASE=${PGDATABASE:-$(echo "$DATABASE_URL" | sed -E 's/.*\/([^?]*).*/\1/')}

echo "[$(date)] Environment: $ENVIRONMENT"
echo "[$(date)] Connecting to: $PGHOST:$PGPORT/$PGDATABASE as $PGUSER"

# Dump current schema
echo "[$(date)] Dumping current schema..."
pg_dump --schema-only --no-owner --no-comments \
  --dbname="$PGDATABASE" \
  --host="$PGHOST" \
  --port="$PGPORT" \
  --username="$PGUSER" \
  --file="$CURRENT" \
  2>&1 | tee -a "$DIR/schema_check_${TIMESTAMP}.log"

# Check if we have an approved schema to compare against
if [ ! -f "$APPROVED" ]; then
    echo "[$(date)] No approved schema found. Taking this as baseline."
    cp "$CURRENT" "$APPROVED"
    echo "[$(date)] Current schema set as approved baseline."
    exit 0
fi

# Compare schemas
echo "[$(date)] Comparing schemas..."
if diff -q "$CURRENT" "$APPROVED" > /dev/null; then
    echo "[$(date)] ✅ No schema changes detected."
    exit 0
else
    echo "[$(date)] 🚨 SCHEMA CHANGES DETECTED! 🚨"
    TIMESTAMP=$(date +%Y%m%d%H%M%S)

    # Generate diff report
    DIFF_FILE="$DIR/schema_diff_${ENVIRONMENT}_${TIMESTAMP}.txt"
    CHANGE_REPORT="$DIR/schema_changes_${ENVIRONMENT}_${TIMESTAMP}.txt"

    diff -u "$APPROVED" "$CURRENT" > "$DIFF_FILE" || true

    # Create human-readable summary
    cat > "$CHANGE_REPORT" << EOF
================================================================================
SCHEMA CHANGE REPORT - $ENVIRONMENT - $TIMESTAMP
================================================================================
Environment: $ENVIRONMENT
Render Environment: ${RENDER_ENVIRONMENT:-unknown}
Service ID: ${RENDER_SERVICE_ID:-unknown}
Git Commit: ${RENDER_GIT_COMMIT:-unknown}
Timestamp: $(date -u +%Y-%m-%dT%H:%MZ)

DATABASE:
Host: $PGHOST:$PGPORT
Database: $PGDATABASE
User: $PGUSER

================================================================================
CHANGES DETECTED:
EOF

    # Analyze the diff and summarize
    if command -v grep &> /dev/null; then
        echo "Tables Added:" >> "$CHANGE_REPORT"
        grep "^+CREATE TABLE" "$DIFF_FILE" | sed 's/+CREATE TABLE/- /' | sed 's/ (//g' >> "$CHANGE_REPORT" || echo "  None" >> "$CHANGE_REPORT"

        echo "Tables Removed:" >> "$CHANGE_REPORT"
        grep "^-CREATE TABLE" "$DIFF_FILE" | sed 's/-CREATE TABLE/+/ /' | sed 's/ (//g' >> "$CHANGE_REPORT" || echo "  None" >> "$CHANGE_REPORT"

        echo "Columns Added:" >> "$CHANGE_REPORT"
        grep "^+.*ALTER TABLE" "$DIFF_FILE" | sed 's/+ALTER TABLE/- /' >> "$CHANGE_REPORT" || echo "  None" >> "$CHANGE_REPORT"

        echo "Columns Removed:" >> "$CHANGE_REPORT"
        grep "^-.*ALTER TABLE" "$DIFF_FILE" | sed 's/-ALTER TABLE/+/ /' >> "$CHANGE_REPORT" || echo "  None" >> "$CHANGE_REPORT"

        echo "Indexes Changed:" >> "$CHANGE_REPORT"
        grep -E "^(+|-).*CREATE INDEX" "$DIFF_FILE" | sed 's/+CREATE INDEX/- /' | sed 's/-CREATE INDEX/+/ /' >> "$CHANGE_REPORT" || echo "  None" >> "$CHANGE_REPORT"
    fi

    cat >> "$CHANGE_REPORT" << EOF

================================================================================
FULL DIFF OUTPUT:
EOF
    cat "$DIFF_FILE" >> "$CHANGE_REPORT"

    # Send alerts via webhooks (configurable)
    if [ -n "$SLACK_WEBHOOK_URL" ]; then
        echo "[$(date)] Sending Slack alert..."
        curl -X POST -H 'Content-type: application/json' \
          --data "{\"text\":\"🚨 Schema changes detected in $ENVIRONMENT! Check $CHANGE_REPORT\"}" \
          "$SLACK_WEBHOOK_URL" 2>/dev/null
    fi

    # Log change for monitoring
    cat >> "$DIR/schema_changes_log.txt" << EOF
$TIMESTAMP|$ENVIRONMENT|$PGDATABASE|$PGHOST|$PGPORT|CHANGES_DETECTED
EOF

    echo "[$(date)] Change reports created:"
    echo "  Diff: $DIFF_FILE"
    echo "  Report: $CHANGE_REPORT"
    echo "[$(date)] Schema changes detected and reported. Review required before proceeding."

    # Exit with code 1 to indicate changes were found
    exit 1
fi
