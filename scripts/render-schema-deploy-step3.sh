#!/bin/bash
set -e
echo "[$(date)] Step 3: Setting permissions and creating shortcuts..."
TARGET_DIR="$HOME/scripts/schema-management"

chmod +x "$TARGET_DIR/save_schema_snapshot.sh"
chmod +x "$TARGET_DIR/check_schema_changes.sh"

echo "[$(date)] Creating shortcuts in home directory..."
ln -sf "$TARGET_DIR/save_schema_snapshot.sh" "$HOME/ss.sh"
ln -sf "$TARGET_DIR/check_schema_changes.sh" "$HOME/check-schema.sh"

echo "[$(date)] Creating project root copies..."
cp "$TARGET_DIR/save_schema_snapshot.sh" "$HOME/project/save_schema_snapshot.sh" 2>/dev/null
cp "$TARGET_DIR/check_schema_changes.sh" "$HOME/project/check_schema_changes.sh" 2>/dev/null
chmod +x "$HOME/project/save_schema_snapshot.sh" 2>/dev/null
chmod +x "$HOME/project/check_schema_changes.sh" 2>/dev/null

echo "[$(date)] ✅ Schema management deployment complete!"
echo ""
echo "🚀 TEST COMMANDS:"
echo "  cd ~/project"
echo "  ./save_schema_snapshot.sh"
echo "  ./check_schema_changes.sh"
echo ""
echo "📝 SHORTCUTS:"
echo "  ~/ss.sh        → Quick schema snapshot"
echo "  ~/check-schema.sh → Quick change check"
