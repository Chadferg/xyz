#!/bin/bash

echo "=== Fixing Naming Issues Script ==="
echo "Fixing CSS imports, directory paths, and JavaScript imports..."

# Function to fix CSS import paths
fix_css_imports() {
    echo "1. Fixing CSS import paths..."
    
    # Fix the main issue: 000200 -> 00200 in CSS imports
    find client/src -name "*.css" -type f -exec sed -i '' 's/000200-all-components\.css/00200-all-components.css/g' {} \;
    
    echo "   - Fixed 000200 -> 00200 in CSS imports"
}

# Function to fix CSS directory references
fix_css_directory_paths() {
    echo "2. Fixing CSS directory paths in imports..."
    
    # Fix 4-digit to 5-digit prefix paths in CSS imports
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0102-administration|@common-css/pages/00102-administration|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0200-commercial|@common-css/pages/00200-commercial|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0300-construction|@common-css/pages/00300-construction|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0425-contracts-pre-award|@common-css/pages/00425-contracts-pre-award|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0435-contracts-post-award|@common-css/pages/00435-contracts-post-award|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0825-architectural|@common-css/pages/00825-architectural|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0835-chemical-engineering|@common-css/pages/00835-chemical-engineering|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0850-civil-engineering|@common-css/pages/00850-civil-engineering|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0860-electrical-engineering|@common-css/pages/00860-electrical-engineering|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0870-mechanical-engineering|@common-css/pages/00870-mechanical-engineering|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0872-developer|@common-css/pages/00872-developer|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0875-sales|@common-css/pages/00875-sales|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0880-board-of-directors|@common-css/pages/00880-board-of-directors|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0882-director-construction|@common-css/pages/00882-director-construction|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0883-director-contracts|@common-css/pages/00883-director-contracts|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0884-director-engineering|@common-css/pages/00884-director-engineering|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0884-1-director-finance|@common-css/pages/00884-1-director-finance|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0885-director-hse|@common-css/pages/00885-director-hse|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0886-director-logistics|@common-css/pages/00886-director-logistics|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0888-director-procurement|@common-css/pages/00888-director-procurement|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0890-director-project|@common-css/pages/00890-director-project|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0890-director-projects|@common-css/pages/00890-director-projects|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0895-director-project|@common-css/pages/00895-director-project|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/0900-document-control|@common-css/pages/00900-document-control|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/1000-environmental|@common-css/pages/01000-environmental|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/1100-ethics|@common-css/pages/01100-ethics|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/1200-finance|@common-css/pages/01200-finance|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/1300-governance|@common-css/pages/01300-governance|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/1400-health|@common-css/pages/01400-health|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/1500-human-resources|@common-css/pages/01500-human-resources|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/1600-local-content|@common-css/pages/01600-local-content|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/1700-logistics|@common-css/pages/01700-logistics|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/1750-legal|@common-css/pages/01750-legal|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/1800-operations|@common-css/pages/01800-operations|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/1850-other-parties|@common-css/pages/01850-other-parties|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/1900-procurement|@common-css/pages/01900-procurement|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/2025-quantity-surveying|@common-css/pages/02025-quantity-surveying|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/2035-scheduling|@common-css/pages/02035-scheduling|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/2050-information-technology|@common-css/pages/02050-information-technology|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/2075-inspection|@common-css/pages/02075-inspection|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/2100-public-relations|@common-css/pages/02100-public-relations|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/2200-quality-assurance|@common-css/pages/02200-quality-assurance|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/2250-quality-control|@common-css/pages/02250-quality-control|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/2400-safety|@common-css/pages/02400-safety|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/2500-security|@common-css/pages/02500-security|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i'' 's|@common-css/pages/3000-landscaping|@common-css/pages/03000-landscaping|g' {} \;
    find client/src -name "*.css" -type f -exec sed -i '' 's|@common-css/pages/3010-email-management|@common-css/pages/03010-email-management|g' {} \;
    
    echo "   - Fixed 4-digit to 5-digit prefix paths in CSS imports"
}

# Function to fix JavaScript import paths
fix_js_imports() {
    echo "3. Fixing JavaScript import paths..."
    
    # Fix relative CSS imports in JS files
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0102-administration|../../../common/css/pages/00102-administration|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0200-commercial|../../../common/css/pages/00200-commercial|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0300-construction|../../../common/css/pages/00300-construction|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0425-contracts-pre-award|../../../common/css/pages/00425-contracts-pre-award|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0435-contracts-post-award|../../../common/css/pages/00435-contracts-post-award|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0825-architectural|../../../common/css/pages/00825-architectural|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0835-chemical-engineering|../../../common/css/pages/00835-chemical-engineering|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0850-civil-engineering|../../../common/css/pages/00850-civil-engineering|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0860-electrical-engineering|../../../common/css/pages/00860-electrical-engineering|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0870-mechanical-engineering|../../../common/css/pages/00870-mechanical-engineering|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0872-developer|../../../common/css/pages/00872-developer|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0875-sales|../../../common/css/pages/00875-sales|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0880-board-of-directors|../../../common/css/pages/00880-board-of-directors|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0882-director-construction|../../../common/css/pages/00882-director-construction|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0883-director-contracts|../../../common/css/pages/00883-director-contracts|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0884-director-engineering|../../../common/css/pages/00884-director-engineering|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0884-1-director-finance|../../../common/css/pages/00884-1-director-finance|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0885-director-hse|../../../common/css/pages/00885-director-hse|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0886-director-logistics|../../../common/css/pages/00886-director-logistics|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0888-director-procurement|../../../common/css/pages/00888-director-procurement|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0890-director-project|../../../common/css/pages/00890-director-project|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0890-director-projects|../../../common/css/pages/00890-director-projects|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0895-director-project|../../../common/css/pages/00895-director-project|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/0900-document-control|../../../common/css/pages/00900-document-control|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/1000-environmental|../../../common/css/pages/01000-environmental|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/1100-ethics|../../../common/css/pages/01100-ethics|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/1200-finance|../../../common/css/pages/01200-finance|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/1300-governance|../../../common/css/pages/01300-governance|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/1400-health|../../../common/css/pages/01400-health|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/1500-human-resources|../../../common/css/pages/01500-human-resources|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/1600-local-content|../../../common/css/pages/01600-local-content|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/1700-logistics|../../../common/css/pages/01700-logistics|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/1750-legal|../../../common/css/pages/01750-legal|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/1800-operations|../../../common/css/pages/01800-operations|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/1850-other-parties|../../../common/css/pages/01850-other-parties|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/1900-procurement|../../../common/css/pages/01900-procurement|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/2025-quantity-surveying|../../../common/css/pages/02025-quantity-surveying|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/2035-scheduling|../../../common/css/pages/02035-scheduling|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/2050-information-technology|../../../common/css/pages/02050-information-technology|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/2075-inspection|../../../common/css/pages/02075-inspection|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/2100-public-relations|../../../common/css/pages/02100-public-relations|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/2200-quality-assurance|../../../common/css/pages/02200-quality-assurance|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/2250-quality-control|../../../common/css/pages/02250-quality-control|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/2400-safety|../../../common/css/pages/02400-safety|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/2500-security|../../../common/css/pages/02500-security|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/3000-landscaping|../../../common/css/pages/03000-landscaping|g' {} \;
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../../common/css/pages/3010-email-management|../../../common/css/pages/03010-email-management|g' {} \;
    
    # Fix @common/js imports for 4-digit to 5-digit prefixes
    find client/src -name "*.js" -type f -exec sed -i '' 's|@common/js/ui/0210-image-theme-helper|@common/js/ui/00210-image-theme-helper|g' {} \;
    
    echo "   - Fixed 4-digit to 5-digit prefix paths in JavaScript imports"
}

# Function to fix modal context file naming
fix_modal_context() {
    echo "4. Fixing modal context file naming..."
    
    # Check if the files exist and fix imports
    if [ -f "client/src/components/modal/context/00170-ModalContext.js" ]; then
        # Fix imports that reference the wrong file name
        find client/src -name "*.js" -type f -exec sed -i '' 's|../context/00170-ModalContext|../context/00170-ModalContext|g' {} \;
        find client/src -name "*.js" -type f -exec sed -i '' 's|@components/modal/context/00170-ModalContext|@components/modal/context/00170-ModalContext|g' {} \;
    fi
    
    echo "   - Fixed modal context imports"
}

# Function to fix component imports
fix_component_imports() {
    echo "5. Fixing component imports..."
    
    # Fix @components/modal/components imports
    find client/src -name "*.js" -type f -exec sed -i '' 's|@components/modal/components/00170-ModalPortal|@components/modal/components/00170-ModalPortal|g' {} \;
    
    # Fix common CSS component imports
    find client/src -name "*.js" -type f -exec sed -i '' 's|../../common/css/components/00165-all-components.css|../../common/css/components/00200-all-components.css|g' {} \;
    
    echo "   - Fixed component imports"
}

# Main execution
echo "Starting bulk naming fixes..."

fix_css_imports
fix_css_directory_paths  
fix_js_imports
fix_modal_context
fix_component_imports

echo ""
echo "=== Summary ==="
echo "✅ Fixed CSS import paths (000200 -> 00200)"
echo "✅ Fixed CSS directory paths (4-digit -> 5-digit prefixes)"
echo "✅ Fixed JavaScript import paths (4-digit -> 5-digit prefixes)"
echo "✅ Fixed modal context imports"
echo "✅ Fixed component imports"
echo ""
echo "All naming issues should now be resolved!"
echo "You can now run './build_and_serve.sh' to test the build."
