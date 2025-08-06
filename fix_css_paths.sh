#!/bin/bash

echo "Fixing CSS import paths to match actual folder structure..."

# Function to fix CSS imports in a file
fix_css_imports() {
    local file="$1"
    echo "Processing: $file"
    
    # Fix imports that should point to common/css/pages structure
    # Pattern: @common-css/pages/XXXX-name/XXXXX-pages-style.css
    # Should be: @common-css/pages/XXXX-name/XXXX-pages-style.css
    
    # Administration (0102)
    sed -i '' 's|@common-css/pages/0102-administration/00102-pages-style.css|@common-css/pages/0102-administration/0102-pages-style.css|g' "$file"
    sed -i '' 's|@common/css/pages/0102-administration/00102-pages-style.css|@common/css/pages/0102-administration/0102-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00102-administration/00102-pages-style.css|../../../common/css/pages/0102-administration/0102-pages-style.css|g' "$file"
    
    # Commercial (0200)
    sed -i '' 's|@common-css/pages/0200-commercial/00200-pages-style.css|@common-css/pages/0200-commercial/0200-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00200-commercial/00200-pages-style.css|../../../common/css/pages/0200-commercial/0200-pages-style.css|g' "$file"
    
    # Construction (0300)
    sed -i '' 's|@common-css/pages/0300-construction/00300-pages-style.css|@common-css/pages/0300-construction/0300-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00300-construction/00300-pages-style.css|../../../common/css/pages/0300-construction/0300-pages-style.css|g' "$file"
    
    # Contracts Pre Award (0425)
    sed -i '' 's|@common-css/pages/0425-contracts-pre-award/00425-pages-style.css|@common-css/pages/0425-contracts-pre-award/0425-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00425-contracts-pre-award/00425-pages-style.css|../../../common/css/pages/0425-contracts-pre-award/0425-pages-style.css|g' "$file"
    
    # Contracts Post Award (0435)
    sed -i '' 's|@common-css/pages/0435-contracts-post-award/00435-pages-style.css|@common-css/pages/0435-contracts-post-award/0435-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00435-contracts-post-award/00435-pages-style.css|../../../common/css/pages/0435-contracts-post-award/0435-pages-style.css|g' "$file"
    
    # Architectural (0825)
    sed -i '' 's|@common-css/pages/0825-architectural/00825-pages-style.css|@common-css/pages/0825-architectural/0825-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00825-architectural/00825-pages-style.css|../../../common/css/pages/0825-architectural/0825-pages-style.css|g' "$file"
    
    # Chemical Engineering (0835)
    sed -i '' 's|@common-css/pages/0835-chemical-engineering/00835-pages-style.css|@common-css/pages/0835-chemical-engineering/0835-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00835-chemical-engineering/00835-pages-style.css|../../../common/css/pages/0835-chemical-engineering/0835-pages-style.css|g' "$file"
    
    # Civil Engineering (0850)
    sed -i '' 's|@common-css/pages/0850-civil-engineering/00850-pages-style.css|@common-css/pages/0850-civil-engineering/0850-pages-style.css|g' "$file"
    sed -i '' 's|@common/css/pages/0850-civil-engineering/00850-pages-style.css|@common/css/pages/0850-civil-engineering/0850-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00850-civil-engineering/00850-pages-style.css|../../../common/css/pages/0850-civil-engineering/0850-pages-style.css|g' "$file"
    
    # Electrical Engineering (0860)
    sed -i '' 's|@common-css/pages/0860-electrical-engineering/00860-pages-style.css|@common-css/pages/0860-electrical-engineering/0860-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00860-electrical-engineering/00860-pages-style.css|../../../common/css/pages/0860-electrical-engineering/0860-pages-style.css|g' "$file"
    
    # Mechanical Engineering (0870)
    sed -i '' 's|@common-css/pages/0870-mechanical-engineering/00870-pages-style.css|@common-css/pages/0870-mechanical-engineering/0870-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00870-mechanical-engineering/00870-pages-style.css|../../../common/css/pages/0870-mechanical-engineering/0870-pages-style.css|g' "$file"
    
    # Developer (0872)
    sed -i '' 's|@common-css/pages/0872-developer/00872-pages-style.css|@common-css/pages/0872-developer/0872-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00872-developer/00872-pages-style.css|../../../common/css/pages/0872-developer/0872-pages-style.css|g' "$file"
    
    # Sales (0875)
    sed -i '' 's|@common-css/pages/0875-sales/00875-pages-style.css|@common-css/pages/0875-sales/0875-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00875-sales/00875-pages-style.css|../../../common/css/pages/0875-sales/0875-pages-style.css|g' "$file"
    
    # Sundry (0877)
    sed -i '' 's|@common-css/pages/0877-sundry/00877-pages-style.css|@common-css/pages/0877-sundry/0877-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00877-sundry/00877-pages-style.css|../../../common/css/pages/0877-sundry/0877-pages-style.css|g' "$file"
    
    # Board of Directors (0880)
    sed -i '' 's|@common-css/pages/0880-board-of-directors/00880-pages-style.css|@common-css/pages/0880-board-of-directors/0880-pages-style.css|g' "$file"
    sed -i '' 's|@common/css/pages/0880-board-of-directors/00880-pages-style.css|@common/css/pages/0880-board-of-directors/0880-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00880-board-of-directors/00880-pages-style.css|../../../common/css/pages/0880-board-of-directors/0880-pages-style.css|g' "$file"
    
    # Director Construction (0882)
    sed -i '' 's|@common-css/pages/0882-director-construction/00882-pages-style.css|@common-css/pages/0882-director-construction/0882-pages-style.css|g' "$file"
    sed -i '' 's|@common/css/pages/0882-director-construction/00882-pages-style.css|@common/css/pages/0882-director-construction/0882-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00882-director-construction/00882-pages-style.css|../../../common/css/pages/0882-director-construction/0882-pages-style.css|g' "$file"
    
    # Director Contracts (0883)
    sed -i '' 's|@common-css/pages/0883-director-contracts/00883-pages-style.css|@common-css/pages/0883-director-contracts/0883-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00883-director-contracts/00883-pages-style.css|../../../common/css/pages/0883-director-contracts/0883-pages-style.css|g' "$file"
    
    # Director Engineering (0884)
    sed -i '' 's|@common-css/pages/0884-director-engineering/00884-pages-style.css|@common-css/pages/0884-director-engineering/0884-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00884-director-engineering/00884-pages-style.css|../../../common/css/pages/0884-director-engineering/0884-pages-style.css|g' "$file"
    
    # Director Finance (0884-1)
    sed -i '' 's|@common-css/pages/0884-1-director-finance/00884-1-pages-style.css|@common-css/pages/0884-1-director-finance/0884-1-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00884-1-director-finance/00884-1-pages-style.css|../../../common/css/pages/0884-1-director-finance/0884-1-pages-style.css|g' "$file"
    
    # Director HSE (0885)
    sed -i '' 's|@common-css/pages/0885-director-hse/00885-pages-style.css|@common-css/pages/0885-director-hse/0885-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00885-director-hse/00885-pages-style.css|../../../common/css/pages/0885-director-hse/0885-pages-style.css|g' "$file"
    
    # Director Logistics (0886)
    sed -i '' 's|@common-css/pages/0886-director-logistics/00886-pages-style.css|@common-css/pages/0886-director-logistics/0886-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00886-director-logistics/00886-pages-style.css|../../../common/css/pages/0886-director-logistics/0886-pages-style.css|g' "$file"
    
    # Director Procurement (0888)
    sed -i '' 's|@common-css/pages/0888-director-procurement/00888-pages-style.css|@common-css/pages/0888-director-procurement/0888-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00888-director-procurement/00888-pages-style.css|../../../common/css/pages/0888-director-procurement/0888-pages-style.css|g' "$file"
    
    # Director Project (0890)
    sed -i '' 's|@common-css/pages/0890-director-project/00890-pages-style.css|@common-css/pages/0890-director-project/0890-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00890-director-project/00890-pages-style.css|../../../common/css/pages/0890-director-project/0890-pages-style.css|g' "$file"
    
    # Director Projects (0890)
    sed -i '' 's|@common-css/pages/0890-director-projects/00890-pages-style.css|@common-css/pages/0890-director-projects/0890-pages-style.css|g' "$file"
    sed -i '' 's|@common/css/pages/0890-director-projects/00890-pages-style.css|@common/css/pages/0890-director-projects/0890-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00890-director-projects/00890-pages-style.css|../../../common/css/pages/0890-director-projects/0890-pages-style.css|g' "$file"
    
    # Director Project (0895)
    sed -i '' 's|@common-css/pages/0895-director-project/00895-pages-style.css|@common-css/pages/0895-director-project/0895-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00895-director-project/00895-pages-style.css|../../../common/css/pages/0895-director-project/0895-pages-style.css|g' "$file"
    
    # Document Control (0900)
    sed -i '' 's|@common-css/pages/0900-document-control/00900-pages-style.css|@common-css/pages/0900-document-control/0900-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/00900-document-control/00900-pages-style.css|../../../common/css/pages/0900-document-control/0900-pages-style.css|g' "$file"
    
    # Environmental (1000)
    sed -i '' 's|@common-css/pages/1000-environmental/01000-pages-style.css|@common-css/pages/1000-environmental/1000-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/01000-environmental/01000-pages-style.css|../../../common/css/pages/1000-environmental/1000-pages-style.css|g' "$file"
    
    # Ethics (1100)
    sed -i '' 's|@common-css/pages/1100-ethics/01100-pages-style.css|@common-css/pages/1100-ethics/1100-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/01100-ethics/01100-pages-style.css|../../../common/css/pages/1100-ethics/1100-pages-style.css|g' "$file"
    
    # Finance (1200)
    sed -i '' 's|@common-css/pages/1200-finance/01200-pages-style.css|@common-css/pages/1200-finance/1200-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/01200-finance/01200-pages-style.css|../../../common/css/pages/1200-finance/1200-pages-style.css|g' "$file"
    
    # Governance (1300)
    sed -i '' 's|@common-css/pages/1300-governance/01300-pages-style.css|@common-css/pages/1300-governance/1300-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/01300-governance/01300-pages-style.css|../../../common/css/pages/1300-governance/1300-pages-style.css|g' "$file"
    
    # Health (1400)
    sed -i '' 's|@common-css/pages/1400-health/01400-pages-style.css|@common-css/pages/1400-health/1400-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/01400-health/01400-pages-style.css|../../../common/css/pages/1400-health/1400-pages-style.css|g' "$file"
    
    # Human Resources (1500)
    sed -i '' 's|@common-css/pages/1500-human-resources/01500-pages-style.css|@common-css/pages/1500-human-resources/1500-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/01500-human-resources/01500-pages-style.css|../../../common/css/pages/1500-human-resources/1500-pages-style.css|g' "$file"
    
    # Local Content (1600)
    sed -i '' 's|@common-css/pages/1600-local-content/01600-pages-style.css|@common-css/pages/1600-local-content/1600-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/01600-local-content/01600-pages-style.css|../../../common/css/pages/1600-local-content/1600-pages-style.css|g' "$file"
    
    # Logistics (1700)
    sed -i '' 's|@common-css/pages/1700-logistics/01700-pages-style.css|@common-css/pages/1700-logistics/1700-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/01700-logistics/01700-pages-style.css|../../../common/css/pages/1700-logistics/1700-pages-style.css|g' "$file"
    
    # Legal (1750)
    sed -i '' 's|@common-css/pages/1750-legal/01750-pages-style.css|@common-css/pages/1750-legal/1750-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/01750-legal/01750-pages-style.css|../../../common/css/pages/1750-legal/1750-pages-style.css|g' "$file"
    
    # Operations (1800)
    sed -i '' 's|@common-css/pages/1800-operations/01800-pages-style.css|@common-css/pages/1800-operations/1800-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/01800-operations/01800-pages-style.css|../../../common/css/pages/1800-operations/1800-pages-style.css|g' "$file"
    
    # Other Parties (1850)
    sed -i '' 's|@common-css/pages/1850-other-parties/01850-pages-style.css|@common-css/pages/1850-other-parties/1850-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/01850-other-parties/01850-pages-style.css|../../../common/css/pages/1850-other-parties/1850-pages-style.css|g' "$file"
    
    # Procurement (1900)
    sed -i '' 's|@common-css/pages/1900-procurement/01900-pages-style.css|@common-css/pages/1900-procurement/1900-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/01900-procurement/01900-pages-style.css|../../../common/css/pages/1900-procurement/1900-pages-style.css|g' "$file"
    
    # Quantity Surveying (2025)
    sed -i '' 's|@common-css/pages/2025-quantity-surveying/02025-pages-style.css|@common-css/pages/2025-quantity-surveying/2025-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/02025-quantity-surveying/02025-pages-style.css|../../../common/css/pages/2025-quantity-surveying/2025-pages-style.css|g' "$file"
    
    # Scheduling (2035)
    sed -i '' 's|@common-css/pages/2035-scheduling/02035-pages-style.css|@common-css/pages/2035-scheduling/2035-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/02035-scheduling/02035-pages-style.css|../../../common/css/pages/2035-scheduling/2035-pages-style.css|g' "$file"
    
    # Information Technology (2050)
    sed -i '' 's|@common-css/pages/2050-information-technology/02050-pages-style.css|@common-css/pages/2050-information-technology/2050-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/02050-information-technology/02050-pages-style.css|../../../common/css/pages/2050-information-technology/2050-pages-style.css|g' "$file"
    
    # Inspection (2075)
    sed -i '' 's|@common-css/pages/2075-inspection/02075-pages-style.css|@common-css/pages/2075-inspection/2075-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/02075-inspection/02075-pages-style.css|../../../common/css/pages/2075-inspection/2075-pages-style.css|g' "$file"
    
    # Public Relations (2100)
    sed -i '' 's|@common-css/pages/2100-public-relations/02100-pages-style.css|@common-css/pages/2100-public-relations/2100-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/02100-public-relations/02100-pages-style.css|../../../common/css/pages/2100-public-relations/2100-pages-style.css|g' "$file"
    
    # Quality Assurance (2200)
    sed -i '' 's|@common-css/pages/2200-quality-assurance/02200-pages-style.css|@common-css/pages/2200-quality-assurance/2200-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/02200-quality-assurance/02200-pages-style.css|../../../common/css/pages/2200-quality-assurance/2200-pages-style.css|g' "$file"
    
    # Quality Control (2250)
    sed -i '' 's|@common-css/pages/2250-quality-control/02250-pages-style.css|@common-css/pages/2250-quality-control/2250-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/02250-quality-control/02250-pages-style.css|../../../common/css/pages/2250-quality-control/2250-pages-style.css|g' "$file"
    
    # Safety (2400)
    sed -i '' 's|@common-css/pages/2400-safety/02400-pages-style.css|@common-css/pages/2400-safety/2400-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/02400-safety/02400-pages-style.css|../../../common/css/pages/2400-safety/2400-pages-style.css|g' "$file"
    
    # Security (2500)
    sed -i '' 's|@common-css/pages/2500-security/02500-pages-style.css|@common-css/pages/2500-security/2500-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/02500-security/02500-pages-style.css|../../../common/css/pages/2500-security/2500-pages-style.css|g' "$file"
    
    # Landscaping (3000)
    sed -i '' 's|@common-css/pages/3000-landscaping/03000-pages-style.css|@common-css/pages/3000-landscaping/3000-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/03000-landscaping/03000-pages-style.css|../../../common/css/pages/3000-landscaping/3000-pages-style.css|g' "$file"
    
    # Email Management (3010)
    sed -i '' 's|@common-css/pages/3010-email-management/03010-pages-style.css|@common-css/pages/3010-email-management/3010-pages-style.css|g' "$file"
    sed -i '' 's|../../../common/css/pages/03010-email-management/03010-pages-style.css|../../../common/css/pages/3010-email-management/3010-pages-style.css|g' "$file"
    sed -i '' 's|../../common/css/pages/3010-email-management/03010-pages-style.css|../../common/css/pages/3010-email-management/3010-pages-style.css|g' "$file"
}

# Find all JS files in pages directory and fix their CSS imports
find client/src/pages -name "*.js" -type f | while read -r file; do
    fix_css_imports "$file"
done

echo "CSS import path fixes completed!"
echo "Note: You may need to create missing CSS files for pages that don't have them yet."
