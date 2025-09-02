#!/bin/bash
set -e
echo "[$(date)] Step 1: Setting up directories..."
RENDER_ROOT="$HOME"
mkdir -p "$RENDER_ROOT/scripts/schema-management"
mkdir -p "$RENDER_ROOT/schemas"
mkdir -p "$RENDER_ROOT/approved-schemas"
echo "[$(date)] ✅ Directories created"
echo "Run: bash ~/project/scripts/render-schema-deploy-step2.sh"
