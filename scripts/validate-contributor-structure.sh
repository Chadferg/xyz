#!/bin/bash

# Contributor Structure Validator for 00435 Contracts Post-Award
# Usage: ./scripts/validate-contributor-structure.sh [contributor-name] [agent-type]

set -e

CONTRIBUTOR_NAME=$1
AGENT_TYPE=$2
PAGE_PREFIX="00435"

if [ -z "$CONTRIBUTOR_NAME" ] || [ -z "$AGENT_TYPE" ]; then
    echo "❌ Usage: ./scripts/validate-contributor-structure.sh [contributor-name] [agent-type]"
    echo "Example: ./scripts/validate-contributor-structure.sh chad legal"
    exit 1
fi

echo "🔍 Validating structure for $CONTRIBUTOR_NAME-$AGENT_TYPE..."

# Base directory
BASE_DIR="client/src/pages/${PAGE_PREFIX}-contracts-post-award"

# Check required directories
check_directory() {
    if [ ! -d "$1" ]; then
        echo "❌ Missing directory: $1"
        exit 1
    fi
}

# Check required files
check_file() {
    if [ ! -f "$1" ]; then
        echo "❌ Missing file: $1"
        exit 1
    fi
}

# Validate naming convention
validate_naming() {
    local file=$1
    local pattern="^00435-[0-9]+-[a-z-]+\.js$"
    
    if [[ ! $(basename "$file") =~ $pattern ]]; then
        echo "❌ Invalid naming: $(basename "$file")"
        echo "Expected: [page-prefix]-[state-prefix]-[agent-name].js"
        exit 1
    fi
}

# Check directories
check_directory "$BASE_DIR/components/agents"
check_directory "$BASE_DIR/components/modals"

# Check required files
REQUIRED_FILES=(
    "$BASE_DIR/components/agents/00435-03-${AGENT_TYPE}.js"
    "$BASE_DIR/components/agents/00435-03-${AGENT_TYPE}-modal.js"
    "$BASE_DIR/components/modals/00435-03-${AGENT_TYPE}-trigger.js"
    "$BASE_DIR/${CONTRIBUTOR_NAME^^}_AGENT_SETUP.md"
    "$BASE_DIR/${CONTRIBUTOR_NAME^^}_AGENT_GUIDE.md"
)

for file in "${REQUIRED_FILES[@]}"; do
    check_file "$file"
    validate_naming "$file"
done

# Validate 00435 prefix usage
echo "🔍 Checking 00435 prefix usage..."
grep -r "00435" "$BASE_DIR" | grep -v "node_modules" | grep -v ".git" || echo "⚠️ No 00435 prefix found"

# Validate modal key format
echo "🔍 Checking modal key format..."
grep -r "A-00435-03-" "$BASE_DIR" || echo "⚠️ No modal keys found"

# Check file contents for required patterns
echo "🔍 Validating file contents..."

# Check agent file
AGENT_FILE="$BASE_DIR/components/agents/00435-03-${AGENT_TYPE}.js"
if ! grep -q "contractId" "$AGENT_FILE"; then
    echo "❌ Agent file missing contractId prop"
    exit 1
fi

if ! grep -q "documentContext" "$AGENT_FILE"; then
    echo "❌ Agent file missing documentContext prop"
    exit 1
fi

# Check trigger file
TRIGGER_FILE="$BASE_DIR/components/modals/00435-03-${AGENT_TYPE}-trigger.js"
if ! grep -q "A-00435-03-" "$TRIGGER_FILE"; then
    echo "❌ Trigger file missing correct modal key format"
    exit 1
fi

# Check documentation
SETUP_FILE="$BASE_DIR/${CONTRIBUTOR_NAME^^}_AGENT_SETUP.md"
if ! grep -q "00435-03-${AGENT_TYPE}" "$SETUP_FILE"; then
    echo "❌ Setup documentation missing correct agent ID"
    exit 1
fi

echo "✅ All validations passed!"
echo "✅ Structure is compliant with 00435 standards"
echo "✅ Ready for integration testing"
