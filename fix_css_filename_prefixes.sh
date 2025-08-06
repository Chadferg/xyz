#!/bin/bash

echo "Fixing CSS filename prefixes in index files to use 5-digit prefixes..."

# List of files that need CSS filename prefix fixes
files=(
    "client/src/pages/00888-director-procurement/00888-index.js"
    "client/src/pages/00860-electrical-engineering/00860-index.js"
    "client/src/pages/01800-operations/01800-index.js"
    "client/src/pages/01600-local-content/01600-index.js"
    "client/src/pages/00435-contracts-post-award/00435-index.js"
    "client/src/pages/02100-public-relations/02100-index.js"
    "client/src/pages/00895-director-project/00895-index.js"
    "client/src/pages/00825-architectural/00825-index.js"
    "client/src/pages/02500-security/02500-index.js"
    "client/src/pages/00890-director-project/00890-index.js"
    "client/src/pages/02050-information-technology/02050-index.js"
    "client/src/pages/02050-information-technology/02050-image-theme-settings-index.js"
    "client/src/pages/02025-quantity-surveying/02025-index.js"
    "client/src/pages/01000-environmental/01000-index.js"
    "client/src/pages/00102-administration/00102-index.js"
    "client/src/pages/00885-director-hse/00885-index.js"
    "client/src/pages/01500-human-resources/01500-index.js"
    "client/src/pages/01200-finance/01200-index.js"
    "client/src/pages/01850-other-parties/01850-index.js"
    "client/src/pages/00883-director-contracts/00883-index.js"
    "client/src/pages/02400-safety/02400-index.js"
    "client/src/pages/01300-governance/01300-index.js"
    "client/src/pages/00872-developer/00872-index.js"
    "client/src/pages/03000-landscaping/03000-index.js"
    "client/src/pages/01100-ethics/01100-index.js"
    "client/src/pages/00870-mechanical-engineering/00870-index.js"
    "client/src/pages/02075-inspection/02075-index.js"
    "client/src/pages/00886-director-logistics/00886-index.js"
    "client/src/pages/01900-procurement/01900-index.js"
    "client/src/pages/01400-health/01400-index.js"
    "client/src/pages/00425-contracts-pre-award/00425-index.js"
    "client/src/pages/00884-director-engineering/00884-index.js"
    "client/src/pages/00835-chemical-engineering/00835-index.js"
    "client/src/pages/02035-scheduling/02035-index.js"
    "client/src/pages/01750-legal/01750-index.js"
    "client/src/pages/00875-sales/00875-index.js"
    "client/src/pages/02250-quality-control/02250-index.js"
    "client/src/pages/00300-construction/00300-index.js"
    "client/src/pages/00900-document-control/00900-index.js"
    "client/src/pages/01700-logistics/01700-index.js"
)

for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo "Fixing CSS filename prefixes in: $file"
        
        # Fix CSS filename prefixes from 4-digit to 5-digit
        # Pattern: /XXXX-pages-style.css → /0XXXX-pages-style.css
        sed -i '' 's|/\([0-9]\{4\}\)-pages-style\.css|/0\1-pages-style.css|g' "$file"
        
        echo "  Updated CSS filename prefixes in $file"
    else
        echo "  File not found: $file"
    fi
done

echo "✅ CSS filename prefix fixes completed!"
echo ""
echo "Fixed pattern: '/XXXX-pages-style.css' → '/0XXXX-pages-style.css'"
echo "This ensures 5-digit prefixes are used in CSS filenames throughout all index files."
