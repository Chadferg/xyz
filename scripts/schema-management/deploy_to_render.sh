#!/bin/bash
# Render deployment script for schema management
# Copy scripts to Render accessible location

set -e

echo "[$(date)] Deploying schema management to Render..."

# Render working directories
RENDER_ROOT="$HOME"
PROJECT_ROOT="$HOME/project"
RENDER_SCRIPTS="$RENDER_ROOT/scripts"
TARGET_DIR="$RENDER_SCRIPTS/schema-management"

# Create directory structure
echo "[$(date)] Creating script directories..."
mkdir -p "$RENDER_SCRIPTS"
mkdir -p "$TARGET_DIR"
mkdir -p "$RENDER_ROOT/schemas"
mkdir -p "$RENDER_ROOT/approved-schemas"

# Copy scripts to Render accessible location
echo "[$(date)] Copying schema management scripts..."
cp "scripts/schema-management/save_schema_snapshot.sh" "$TARGET_DIR/"
cp "scripts/schema-management/check_schema_changes.sh" "$TARGET_DIR/"
cp "scripts/schema-management/approve_schema.sh" "$TARGET_DIR/"

# Copy documentation
echo "[$(date)] Copying documentation..."
cp "docs/1300_SUPABASE_SCHEMA_MANAGEMENT.md" "$RENDER_ROOT/"
cp "docs/1300_DOCUMENT_MANAGEMENT_DATABASE_SCHEMA.md" "$RENDER_ROOT/"

# Set executable permissions
echo "[$(date)] Setting permissions..."
chmod +x "$TARGET_DIR/save_schema_snapshot.sh"
chmod +x "$TARGET_DIR/check_schema_changes.sh"
chmod +x "$TARGET_DIR/approve_schema.sh"

# Create convenience symlinks in PATH
echo "[$(date)] Creating command shortcuts..."
ln -sf "$TARGET_DIR/save_schema_snapshot.sh" "$RENDER_ROOT/ss.sh"
ln -sf "$TARGET_DIR/check_schema_changes.sh" "$RENDER_ROOT/check-schema.sh"
ln -sf "$TARGET_DIR/approve_schema.sh" "$RENDER_ROOT/approve-schema.sh"

# Create environment detection script
cat > "$RENDER Root/save_schema_snapshot.sh" << 'EOF'
#!/bin/bash
# Quick access script for schema snapshots in Render

# Detect if we're in Render
if [ -n "$DATABASE_URL" ]; then
    echo "[$(date)] Running in Render environment"
    
    # Ensure scripts are available
    if [ ! -f "scripts/schema-management/save_schema_snapshot.sh" ]; then
        echo "[$(date)] Scripts not found in standard location, checking local copy..."
        # We'll have this available after this script runs
    fi
else
    echo "[$(date)] Not running in Render environment - DATABASE_URL missing"
    exit 1
fi

# Execute the actual script
"scripts/schema-management/save_schema_snapshot.sh"
EOF

chmod +x "$RENDER_ROOT/save_schema_snapshot.sh"

echo "[$(date)] ✅ Schema management deployed successfully!"
echo ""
echo "=============================================================================="
echo "SCHEMA MANAGEMENT READY IN RENDER"
echo "=============================================================================="
echo ""
echo "📊 COMMANDS AVAILABLE:"
echo "  save_schema_snapshot.sh    → Take schema snapshot"
echo "  check_schema_changes.sh    → Check for schema changes"
echo "  approve_schema.sh         → Approve schema changes"
echo ""
echo "📝 SHORTCUTS:"
echo "  ./ss.sh                    → Quick schema snapshot"
echo "  ./check-schema.sh          → Quick schema check"
echo "  ./approve-schema.sh        → Quick schema approval"
echo ""
echo "📁 FILES LOCATION:"
echo "  Scripts: $RENDER_SCRIPTS/"
echo "  Snapshots: $HOME/schemas/"
echo "  Approved: $HOME/approved-schemas/"
echo ""
echo "🚀 READY TO USE:"
echo "  ./save_schema_snapshot.sh"
echo ""
echo "=============================================================================="
echo ""

exit 0
