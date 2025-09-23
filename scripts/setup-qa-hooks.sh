#!/bin/bash
# Setup Quality Assurance Git Hooks
# Automates pre-commit checks for ES module validation

set -e

HOOKS_DIR=".git/hooks"
PRE_COMMIT="$HOOKS_DIR/pre-commit"

echo "⚙️ Setting up Git QA Hooks..."

# Ensure Git repository and hooks directory
if [ ! -d ".git" ]; then
    echo "❌ Not a Git repository!"
    exit 1
fi

if [ ! -d "$HOOKS_DIR" ]; then
    mkdir -p "$HOOKS_DIR"
fi

# Install pre-commit hook
echo "📋 Installing pre-commit QA hook..."
cp scripts/pre-commit-hook "$PRE_COMMIT"
chmod +x "$PRE_COMMIT"

echo "✅ Pre-commit hook installed!"
echo ""
echo "🎯 Quality Assurance Hooks Active:"
echo "  • Automatic syntax validation"
echo "  • Import path checking"
echo "  • ES module export validation"
echo ""
echo "🚀 The hooks will run automatically on each commit!"
echo "Manual testing: Run 'npm run test:qa' anytime"
