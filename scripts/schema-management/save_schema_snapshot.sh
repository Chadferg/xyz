#!/bin/bash
# Render-compatible schema snapshot script
# Uses Render environment variables for database connection

set -e

# Render environment variables (these contain the database URL)
# The $DATABASE_URL is provided by Render and contains all connection details
# Format: postgresql://user:pass@host:port/database

echo "[$(date)] Starting schema snapshot..."

# Set defaults if not provided by Render
TIMESTAMP=$(date +%Y%m%d%H%M%S)
ENVIRONMENT=${RENDER_ENVIRONMENT:-${ENVIRONMENT:-"development"}}
DIR="${HOME}/schemas"

mkdir -p "$DIR"

echo "[$(date)] Environment: $ENVIRONMENT"
echo "[$(date)] Saving to: $DIR"

# Use Render's PGPASSWORD if available, otherwise extract from DATABASE_URL
if [ -z "$PGPASSWORD" ] && [ -n "$DATABASE_URL" ]; then
    # Extract password from DATABASE_URL
    export PGPASSWORD=$(echo "$DATABASE_URL" | sed -E 's/postgresql:\/\/[^:]*:(.*)@.*/\1/')
    export PGUSER=$(echo "$DATABASE_URL" | sed -E 's/postgresql:\/\/([^:]*):.*/\1/')
    export PGHOST=$(echo "$DATABASE_URL" | sed -E 's/postgresql:\/\/[^:]*:[^@]*@([^:]*).*/\1/')
    export PGPORT=$(echo "$DATABASE_URL" | sed -E 's/postgresql:\/\/[^:]*:[^@]*@.*:([^\/]*).*/\1/')
    export PGDATABASE=$(echo "$DATABASE_URL" | sed -E 's/.*\/([^?]*).*/\1/')
fi

# Fallback to standard PG environment variables
export PGUSER=${PGUSER:-$(echo "$DATABASE_URL" | sed -E 's/postgresql:\/\/([^:]*):.*/\1/')}
export PGHOST=${PGHOST:-$(echo "$DATABASE_URL" | sed -E 's/postgresql:\/\/[^:]*:[^@]*@([^:]*).*/\1/')}
export PGPORT=${PGPORT:-$(echo "$DATABASE_URL" | sed -E 's/postgresql:\/\/[^:]*:[^@]*@.*:([^\/]*).*/\1/')}
export PGDATABASE=${PGDATABASE:-$(echo "$DATABASE_URL" | sed -E 's/.*\/([^?]*).*/\1/')}

echo "[$(date)] Connecting to: $PGHOST:$PGPORT/$PGDATABASE as $PGUSER"

# Create schema snapshot
SNAPSHOT_FILE="$DIR/snapshot_${ENVIRONMENT}_${TIMESTAMP}.sql"
CSV_SNAPSHOT_FILE="$DIR/snapshot_${ENVIRONMENT}_${TIMESTAMP}.csv"

# Take schema-only dump
echo "[$(date)] Creating schema-only dump..."
pg_dump --schema-only --no-owner --no-comments \
  --verbose \
  --dbname="$PGDATABASE" \
  --host="$PGHOST" \
  --port="$PGPORT" \
  --username="$PGUSER" \
  --cleanup \
  --if-exists \
  --format=p \
  --file="$SNAPSHOT_FILE" \
  2>&1 | tee -a "$DIR/dump_${TIMESTAMP}.log"

# Also create CSV format for easier diffs
psql --host="$PGHOST" --port="$PGPORT" --dbname="$PGDATABASE" --username="$PGUSER" --command="
  \COPY (
    SELECT table_schema, table_name, column_name, data_type, is_nullable, column_default
    FROM information_schema.columns
    WHERE table_schema = 'public'
    ORDER BY table_name, ordinal_position
  ) TO '$CSV_SNAPSHOT_FILE' WITH CSV HEADER;
" 2>&1 | tee -a "$DIR/csv_export_${TIMESTAMP}.log"

# Calculate file size and checksum
SNAPSHOT_SIZE=$(stat -f%z "$SNAPSHOT_FILE" 2>/dev/null || stat -c%s "$SNAPSHOT_FILE" 2>/dev/null || wc -c < "$SNAPSHOT_FILE")
SNAPSHOT_MD5=$(md5sum "$SNAPSHOT_FILE" 2>/dev/null || md5 "$SNAPSHOT_FILE" 2>/dev/null | cut -d' ' -f1)

# Create metadata file
cat > "$DIR/snapshot_${ENVIRONMENT}_${TIMESTAMP}.meta" << EOF
snapshot_id: ${TIMESTAMP}
environment: ${ENVIRONMENT}
created_at: $(date -u +%Y-%m-%dT%H:%M:%SZ)
database: ${PGDATABASE}
host: ${PGHOST}
port: ${PGPORT}
schema_file: snapshot_${ENVIRONMENT}_${TIMESTAMP}.sql
csv_file: snapshot_${ENVIRONMENT}_${TIMESTAMP}.csv
file_size: ${SNAPSHOT_SIZE}
md5_checksum: ${SNAPSHOT_MD5}
render_environment: ${RENDER_ENVIRONMENT:-unknown}
render_service_id: ${RENDER_SERVICE_ID:-unknown}
render_commit: ${RENDER_GIT_COMMIT:-unknown}
EOF

# Clean up old snapshots (keep last 30)
find "$DIR" -name "snapshot_${ENVIRONMENT}_*.sql" -type f | sort | head -n -30 | xargs -r rm
find "$DIR" -name "snapshot_${ENVIRONMENT}_*.csv" -type f | sort | head -n -30 | xargs -r rm
find "$DIR" -name "snapshot_${ENVIRONMENT}_*.meta" -type f | sort | head -n -30 | xargs -r rm
find "$DIR" -name "dump_${TIMESTAMP}*.log" -type f | sort | head -n -30 | xargs -r rm
find "$DIR" -name "csv_export_${TIMESTAMP}*.log" -type f | sort | head -n -30 | xargs -r rm

echo "[$(date)] Schema snapshot completed successfully!"
echo "[$(date)] Files created:"
echo "  SQL: $SNAPSHOT_FILE ($SNAPSHOT_SIZE bytes)"
echo "  CSV: $CSV_SNAPSHOT_FILE"
echo "  META: $DIR/snapshot_${ENVIRONMENT}_${TIMESTAMP}.meta"
echo "[$(date)] MD5: $SNAPSHOT_MD5"

# Exit successfully
exit 0
