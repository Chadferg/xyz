#!/bin/bash

# 🛡️ .ENV FILE PROTECTION SYSTEM
# Comprehensive protection for .env files to prevent overwrites

echo "🛡️ .ENV FILE PROTECTION SYSTEM"
echo "================================"

# Color codes for output
RED='\033[0;31m'
YELLOW='\033[1;33m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to log messages
log() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

info() {
    echo -e "${BLUE}[SYSTEM]${NC} $1"
}

# Check if .env exists
if [ ! -f ".env" ]; then
    warn ".env file not found! Creating backup of .env.example"
    cp .env.example .env
    warn "Created .env from .env.example - REMEMBER TO UPDATE WITH REAL KEYS!"
    exit 1
fi

# Create timestamped backup
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE=".env.backup.$TIMESTAMP"

if cp .env "$BACKUP_FILE"; then
    log "📦 Backup created: $BACKUP_FILE"
else
    error "Failed to create backup!"
    exit 1
fi

# Check for placeholder keys
PLACEHOLDER_FOUND=false

if grep -q "your-" .env; then
    warn "Found 'your-' placeholders in .env"
    PLACEHOLDER_FOUND=true
fi

if grep -q "your-supabase-service-role-key\|your-supabase-anon-key\|your-flowise-api-key" .env; then
    warn "Found Supabase/Flowise placeholder keys!"
    PLACEHOLDER_FOUND=true
fi

if grep -q "your-openai-api-key\|your-anthropic-api-key" .env; then
    warn "Found AI API key placeholders!"
    PLACEHOLDER_FOUND=true
fi

if [ "$PLACEHOLDER_FOUND" = true ]; then
    warn "⚠️ .env contains placeholder keys!"
    warn "👉 Please update with real API keys before proceeding"
fi

# Set read-only permissions (but keep executable for user/group)
chmod 644 .env
log "🔒 File permissions set to 644 (readable, not writable)"

# Count backups and clean up old ones (keep last 10)
BACKUP_COUNT=$(ls -1 .env.backup.* 2>/dev/null | wc -l)
if [ "$BACKUP_COUNT" -gt 20 ]; then
    info "🧹 Cleaning up old backups (keeping last 10)..."
    ls -1 .env.backup.* | head -n -10 | xargs rm -f 2>/dev/null
    log "✅ Old backups cleaned up"
fi

# Show backup info
echo ""
info "📊 BACKUP INFORMATION:"
echo "  Current: $(ls -la .env | awk '{print $5" bytes, "$6" "$7" "$8}')"
echo "  Backup: $(ls -la "$BACKUP_FILE" | awk '{print $5" bytes, "$9}')"
echo "  Total backups: $BACKUP_COUNT"

# Show disk usage
BACKUP_SIZE=$(du -sh .env.backup.* 2>/dev/null | tail -1 | cut -f1)
if [ -n "$BACKUP_SIZE" ]; then
    echo "  Backup disk usage: $BACKUP_SIZE"
fi

echo ""
log "✅ .env protection complete!"
log "💡 TIP: Run this script after updating .env: ./protect_env.sh"

if [ "$PLACEHOLDER_FOUND" != true ]; then
    echo ""
    log "🎉 .env looks good - no placeholder keys detected!"
fi
