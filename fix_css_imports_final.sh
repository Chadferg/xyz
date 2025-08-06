#!/bin/bash

# Fix CSS import statements to use 5-digit prefixes
echo "🔧 Fixing remaining CSS import statements..."

# List of files that still have 4-digit prefix imports
files_to_fix=(
    "client/src/common/css/pages/1600-local-content/1600-pages-style.css"
    "client/src/common/css/pages/0880-board-of-directors/0880-pages-style.css"
    "client/src/common/css/pages/0850-civil-engineering/0850-pages-style.css"
    "client/src/common/css/pages/0882-director-construction/0882-pages-style.css"
    "client/src/common/css/pages/0890-director-projects/0890-pages-style.css"
    "client/src/common/css/pages/0885-director-hse/0885-pages-style.css"
    "client/src/common/css/pages/3000-landscaping/3000-pages-style.css"
    "client/src/common/css/pages/0875-sales/0875-pages-style.css"
    "client/src/common/css/pages/1200-finance/1200-pages-style.css"
    "client/src/common/css/pages/0860-electrical-engineering/0860-pages-style.css"
    "client/src/common/css/pages/0425-contracts-pre-award/0425-pages-style.css"
    "client/src/common/css/pages/1900-procurement/1900-pages-style.css"
    "client/src/common/css/pages/2035-scheduling/2035-pages-style.css"
    "client/src/common/css/pages/1000-environmental/1000-pages-style.css"
    "client/src/common/css/pages/0886-director-logistics/0886-pages-style.css"
    "client/src/common/css/pages/0884-director-engineering/0884-pages-style.css"
    "client/src/common/css/pages/0835-chemical-engineering/0835-pages-style.css"
    "client/src/common/css/pages/2100-public-relations/2100-pages-style.css"
    "client/src/common/css/pages/1500-human-resources/1500-pages-style.css"
    "client/src/common/css/pages/0884-1-director-finance/0884-1-pages-style.css"
    "client/src/common/css/pages/1850-other-parties/1850-pages-style.css"
    "client/src/common/css/pages/2075-inspection/2075-pages-style.css"
    "client/src/common/css/pages/2050-information-technology/2050-pages-style.css"
    "client/src/common/css/pages/0200-commercial/0200-pages-style.css"
    "client/src/common/css/pages/0102-administration/0102-pages-style.css"
    "client/src/common/css/pages/1300-governance/1300-pages-style.css"
    "client/src/common/css/pages/2025-quantity-surveying/2025-pages-style.css"
    "client/src/common/css/pages/0900-document-control/0900-pages-style.css"
    "client/src/common/css/pages/0883-director-contracts/0883-pages-style.css"
    "client/src/common/css/pages/0300-construction/0300-pages-style.css"
    "client/src/common/css/pages/0870-mechanical-engineering/0870-pages-style.css"
    "client/src/common/css/pages/1400-health/1400-pages-style.css"
    "client/src/common/css/pages/0872-developer/0872-pages-style.css"
    "client/src/common/css/pages/2400-safety/2400-pages-style.css"
    "client/src/common/css/pages/00200-all-pages-style.css"
    "client/src/common/css/pages/1100-ethics/1100-pages-style.css"
    "client/src/common/css/pages/0877-sundry/0877-pages-style.css"
    "client/src/common/css/pages/1700-logistics/1700-pages-style.css"
    "client/src/common/css/pages/0435-contracts-post-award/0435-pages-style.css"
    "client/src/common/css/pages/2250-quality-control/2250-pages-style.css"
    "client/src/common/css/pages/1800-operations/1800-pages-style.css"
    "client/src/common/css/pages/2200-quality-assurance/2200-pages-style.css"
    "client/src/common/css/pages/2500-security/2500-pages-style.css"
    "client/src/common/css/pages/0888-director-procurement/0888-pages-style.css"
)

# Fix each file
for file in "${files_to_fix[@]}"; do
    if [ -f "$file" ]; then
        echo "Fixing: $file"
        # Use perl for cross-platform compatibility
        perl -i -pe 's/0200-all-components\.css/00200-all-components.css/g' "$file"
        perl -i -pe 's/0200-all-base\.css/00200-all-base.css/g' "$file"
    else
        echo "File not found: $file"
    fi
done

echo "✅ All CSS import fixes completed!"

# Verify the fixes
echo ""
echo "🔍 Verification:"
remaining=$(find client/src/common/css -name "*.css" -type f -exec grep -l "0200-all-components\.css" {} \; | wc -l)
echo "Files still importing 4-digit prefixes: $remaining"

if [ "$remaining" -eq 0 ]; then
    echo "🎉 All CSS import issues resolved!"
else
    echo "⚠️  Some files still need fixing:"
    find client/src/common/css -name "*.css" -type f -exec grep -l "0200-all-components\.css" {} \;
fi
