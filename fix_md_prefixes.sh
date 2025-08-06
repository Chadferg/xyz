#!/bin/bash

echo "🔧 Markdown File Prefix Standardization Script"
echo "============================================="
echo "Fixing 4-digit prefixes for documentation files"
echo ""

# Navigate to docs directory
cd docs

# Define prefix ranges
CORE_DOCS="0000"         # Core documentation
GETTING_STARTED="0100"   # Getting started guides
ARCHITECTURE="0200"      # System architecture
DATABASE="0300"          # Database related
SECURITY="0400"          # Security
SERVICES="0500"          # External services
COMPANY_MGMT="0600"      # Company management
UI="0700"                # UI components
I18N="0800"              # Internationalization
CHATBOT="0900"           # Chatbot related
COMPONENTS="1000"        # Core components
DEPLOYMENT="1100"        # Deployment
MULTI_TENANT="1200"      # Multi-tenant
PAGES="1300"             # Page implementations
VECTOR_SEARCH="1350"     # Vector search
CSS="1400"               # CSS architecture
WEBPACK="1500"           # Webpack
DOC_NUMBERING="1600"     # Document numbering
MIGRATION="9999"         # Migration files

# Function to rename file with proper prefix
rename_with_prefix() {
  local file="$1"
  local prefix="$2"
  local category="$3"
  
  # Get filename without path
  local filename=$(basename "$file")
  
  # Remove existing prefix if any
  local new_name=$(echo "$filename" | sed -E 's/^[0-9]{4,5}_?//')
  
  # Add new prefix
  new_name="${prefix}_${new_name}"
  
  if [ "$filename" != "$new_name" ]; then
    echo "📄 Renaming: $filename → $new_name (Category: $category)"
    mv "$file" "$new_name"
  fi
}

# Process files and assign prefixes
for file in *.md; do
  if [[ ! "$file" =~ ^[0-9]{4}_ ]]; then
    # Determine category based on content
    if [[ "$file" == *"CHATBOT"* ]]; then
      rename_with_prefix "$file" "$CHATBOT" "Chatbot"
    elif [[ "$file" == *"DOCUMENTATION"* ]]; then
      rename_with_prefix "$file" "$CORE_DOCS" "Core Docs" 
    elif [[ "$file" == *"ARCHITECTURE"* ]]; then
      rename_with_prefix "$file" "$ARCHITECTURE" "Architecture"
    elif [[ "$file" == *"DATABASE"* ]]; then
      rename_with_prefix "$file" "$DATABASE" "Database"
    elif [[ "$file" == *"SECURITY"* ]]; then
      rename_with_prefix "$file" "$SECURITY" "Security"
    elif [[ "$file" == *"COMPANY"* ]]; then
      rename_with_prefix "$file" "$COMPANY_MGMT" "Company Management"
    elif [[ "$file" == *"UI_"* ]]; then
      rename_with_prefix "$file" "$UI" "UI"
    elif [[ "$file" == *"I18N"* ]]; then
      rename_with_prefix "$file" "$I18N" "Internationalization"
    elif [[ "$file" == *"COMPONENT"* ]]; then
      rename_with_prefix "$file" "$COMPONENTS" "Components"
    elif [[ "$file" == *"DEPLOYMENT"* ]]; then
      rename_with_prefix "$file" "$DEPLOYMENT" "Deployment"
    elif [[ "$file" == *"VECTOR"* ]]; then
      rename_with_prefix "$file" "$VECTOR_SEARCH" "Vector Search"
    elif [[ "$file" == *"CSS"* ]]; then
      rename_with_prefix "$file" "$CSS" "CSS"
    elif [[ "$file" == *"WEBPACK"* ]]; then
      rename_with_prefix "$file" "$WEBPACK" "Webpack"
    elif [[ "$file" == *"DOCUMENT_NUMBERING"* ]]; then
      rename_with_prefix "$file" "$DOC_NUMBERING" "Document Numbering"
    elif [[ "$file" == *"MIGRATION"* ]]; then
      rename_with_prefix "$file" "$MIGRATION" "Migration"
    else
      # Default to core docs prefix
      rename_with_prefix "$file" "$CORE_DOCS" "Core Docs"
    fi
  fi
done

# Handle files with 5-digit prefixes (convert to 4-digit)
for file in [0-9][0-9][0-9][0-9][0-9]_*.md; do
  if [ -f "$file" ]; then
    # Extract first 4 digits
    new_prefix=$(echo "$file" | cut -c1-4)
    new_name=$(echo "$file" | sed "s/^[0-9]\{5\}_/${new_prefix}_/")
    echo "📄 Converting 5-digit prefix: $file → $new_name"
    mv "$file" "$new_name"
  fi
done

echo ""
echo "✅ Markdown file prefix standardization complete!"
echo "Next steps:"
echo "1. Review the changes"
echo "2. Update any references to renamed files"
echo "3. Commit the changes to version control"
