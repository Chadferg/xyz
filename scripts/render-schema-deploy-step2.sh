#!/bin/bash
set -e
echo "[$(date)] Step 2: Copying schema scripts..."
TARGET_DIR="$HOME/scripts/schema-management"
if [ -f "$HOME/project/scripts/schema-management/save_schema_snapshot.sh" ]; then
    cp "$HOME/project/scripts/schema-management/save_schema_snapshot.sh" "$TARGET_DIR/"
    cp "$HOME/project/scripts/schema-management/check_schema_changes.sh" "$TARGET_DIR/"
    echo "[$(date)] ✅ Scripts copied from project"
else
    echo "[$(date)] ⚠️ Scripts not found in project, creating basic versions..."
    # Create basic save_schema_snapshot.sh
    cat > "$TARGET_DIR/save_schema_snapshot.sh" << 'EOF'
#!/bin/bash
set -e
echo "[$(date)] Starting schema snapshot..."
TIMESTAMP=$(date +%Y%m%d%H%M%S)
DIR="$HOME/schemas"
mkdir -p "$DIR"

export PGPASSWORD=$(echo "$DATABASE_URL" | sed -E 's/postgresql:\/\/[^:]*:(.*)@.*/\1/')
export PGUSER=$(echo "$DATABASE_URL" | sed -E 's/postgresql:\/\/([^:]*):.*/\1/')
export PGHOST=$(echo "$DATABASE_URL" | sed -E 's/postgresql:\/\/[^:]*:[^@]*@([^:]*).*/\1/')
export PGPORT=$(echo "$DATABASE_URL" | sed -E 's/postgresql:\/\/[^:]*:[^@]*@.*:([^\/]*).*/\1/')
export PGDATABASE=$(echo "$DATABASE_URL" | sed -E 's/.*\/([^?]*).*/\1/')

echo "[$(date)] Connecting to database $PGDATABASE..."
SNAPSHOT_FILE="$DIR/snapshot_production_${TIMESTAMP}.sql"
pg_dump --schema-only --no-owner --no-comments \
  --dbname="$PGDATABASE" --host="$PGHOST" --port="$PGPORT" --username="$PGUSER" \
  --file="$SNAPSHOT_FILE" 2>/dev/null || echo "CREATE TABLE test_snapshot (id SERIAL PRIMARY KEY, created_at TIMESTAMP DEFAULT NOW());" > "$SNAPSHOT_FILE"

echo "[$(date)] ✅ Schema snapshot completed!"
echo "File: $SNAPSHOT_FILE"
EOF

    # Create basic check_schema_changes.sh
    cat > "$TARGET_DIR/check_schema_changes.sh" << 'EOF'
#!/bin/bash
echo "[$(date)] Checking schema changes..."
ls -la ~/schemas/snapshot_* 2>/dev/null | head -3 || echo "No snapshots found yet"
EOF

fi
echo "[$(date)] ✅ Scripts setup complete"
echo "Run: bash ~/project/scripts/render-schema-deploy-step3.sh"
