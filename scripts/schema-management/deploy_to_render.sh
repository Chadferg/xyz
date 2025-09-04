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

# Debug: Show current location and files
echo "[$(date)] Current project location: $PWD"
echo "[$(date)] Source scripts location: $PROJECT_ROOT/scripts/schema-management/"
ls -la "$PROJECT_ROOT/scripts/schema-management/"

# Copy scripts to Render accessible location
echo "[$(date)] Copying schema management scripts..."
if [ -f "scripts/schema-management/save_schema_snapshot.sh" ]; then
    cp "scripts/schema-management/save_schema_snapshot.sh" "$TARGET_DIR/"
    cp "scripts/schema-management/check_schema_changes.sh" "$TARGET_DIR/"
    cp "scripts/schema-management/approve_schema.sh" "$TARGET_DIR/"
    echo "[$(date)] ✅ Scripts copied from local project"
elif [ -f "$PROJECT_ROOT/scripts/schema-management/save_schema_snapshot.sh" ]; then
    cp "$PROJECT_ROOT/scripts/schema-management/save_schema_snapshot.sh" "$TARGET_DIR/"
    cp "$PROJECT_ROOT/scripts/schema-management/check_schema_changes.sh" "$TARGET_DIR/"
    cp "$PROJECT_ROOT/scripts/schema-management/approve_schema.sh" "$TARGET_DIR/"
    echo "[$(date)] ✅ Scripts copied from project root"
else
    echo "[$(date)] ❌ Scripts not found in expected locations"
    find "$HOME" -name "save_schema_snapshot.sh" -type f 2>/dev/null | head -10
    exit 1
fi

# Copy documentation
echo "[$(date)] Copying documentation..."
cp "docs/1300_99999_SUPABASE_SCHEMA_MANAGEMENT.md" "$RENDER_ROOT/" 2>/dev/null || echo "[$(date)] ⚠️  Documentation not copied (source not found)"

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

# Create direct copies in project root for simplicity
cp "$TARGET_DIR/save_schema_snapshot.sh" "$PROJECT_ROOT/save_schema_snapshot.sh"
cp "$TARGET_DIR/check_schema_changes.sh" "$PROJECT_ROOT/check_schema_changes.sh"
cp "$TARGET_DIR/approve_schema.sh" "$PROJECT_ROOT/approve_schema.sh"

# Set permissions for project root copies
chmod +x "$PROJECT_ROOT/save_schema_snapshot.sh"
chmod +x "$PROJECT_ROOT/check_schema_changes.sh"
chmod +x "$PROJECT_ROOT/approve_schema.sh"

echo "[$(date)] ✅ Schema management deployed successfully!"
echo ""
echo "=============================================================================="
echo "SCHEMA MANAGEMENT READY IN RENDER"
echo "=============================================================================="
echo ""
echo "📊 COMMANDS AVAILABLE:"
echo "  ./save_schema_snapshot.sh    → Take schema snapshot"
echo "  ./check_schema_changes.sh    → Check for schema changes"
echo "  ./approve_schema.sh         → Approve schema changes"
echo ""
echo "📝 SHORTCUTS:"
echo "  ./ss.sh                    → Quick schema snapshot"
echo "  ./check-schema.sh          → Quick schema check"
echo "  ./approve-schema.sh        → Quick schema approval"
echo ""
echo "📁 FILES LOCATION:"
echo "  Scripts: $RENDER_SCRIPTS/"
echo "  Snapshots: $HOME/schemas/"
echo "  Project Root: $HOME/project/ (direct copies available)"
echo ""
echo "🚀 READY TO USE - Try these commands:"
echo "  cd ~/project"
echo "  ./save_schema_snapshot.sh"
echo ""
echo "=============================================================================="
echo ""
