#!/bin/bash

echo "Fixing CSS import paths - changing 5-digit prefixes to 4-digit prefixes to match actual files..."

# Function to fix CSS imports in a file
fix_css_imports() {
    local file="$1"
    echo "Processing: $file"
    
    # Fix imports that have 5-digit prefixes but should have 4-digit prefixes
    # Pattern: 00XXX-pages-style.css should be XXXX-pages-style.css
    
    # Administration (00102 -> 0102)
    sed -i '' 's|00102-pages-style.css|0102-pages-style.css|g' "$file"
    
    # Commercial (00200 -> 0200)
    sed -i '' 's|00200-pages-style.css|0200-pages-style.css|g' "$file"
    
    # Construction (00300 -> 0300)
    sed -i '' 's|00300-pages-style.css|0300-pages-style.css|g' "$file"
    
    # Contracts Pre Award (00425 -> 0425)
    sed -i '' 's|00425-pages-style.css|0425-pages-style.css|g' "$file"
    
    # Contracts Post Award (00435 -> 0435)
    sed -i '' 's|00435-pages-style.css|0435-pages-style.css|g' "$file"
    
    # Architectural (00825 -> 0825)
    sed -i '' 's|00825-pages-style.css|0825-pages-style.css|g' "$file"
    
    # Chemical Engineering (00835 -> 0835)
    sed -i '' 's|00835-pages-style.css|0835-pages-style.css|g' "$file"
    
    # Civil Engineering (00850 -> 0850)
    sed -i '' 's|00850-pages-style.css|0850-pages-style.css|g' "$file"
    
    # Electrical Engineering (00860 -> 0860)
    sed -i '' 's|00860-pages-style.css|0860-pages-style.css|g' "$file"
    
    # Mechanical Engineering (00870 -> 0870)
    sed -i '' 's|00870-pages-style.css|0870-pages-style.css|g' "$file"
    
    # Developer (00872 -> 0872)
    sed -i '' 's|00872-pages-style.css|0872-pages-style.css|g' "$file"
    
    # Sales (00875 -> 0875)
    sed -i '' 's|00875-pages-style.css|0875-pages-style.css|g' "$file"
    
    # Sundry (00877 -> 0877)
    sed -i '' 's|00877-pages-style.css|0877-pages-style.css|g' "$file"
    
    # Board of Directors (00880 -> 0880)
    sed -i '' 's|00880-pages-style.css|0880-pages-style.css|g' "$file"
    
    # Director Construction (00882 -> 0882)
    sed -i '' 's|00882-pages-style.css|0882-pages-style.css|g' "$file"
    
    # Director Contracts (00883 -> 0883)
    sed -i '' 's|00883-pages-style.css|0883-pages-style.css|g' "$file"
    
    # Director Engineering (00884 -> 0884)
    sed -i '' 's|00884-pages-style.css|0884-pages-style.css|g' "$file"
    
    # Director Finance (00884-1 -> 0884-1)
    sed -i '' 's|00884-1-pages-style.css|0884-1-pages-style.css|g' "$file"
    
    # Director HSE (00885 -> 0885)
    sed -i '' 's|00885-pages-style.css|0885-pages-style.css|g' "$file"
    
    # Director Logistics (00886 -> 0886)
    sed -i '' 's|00886-pages-style.css|0886-pages-style.css|g' "$file"
    
    # Director Procurement (00888 -> 0888)
    sed -i '' 's|00888-pages-style.css|0888-pages-style.css|g' "$file"
    
    # Director Project (00890 -> 0890)
    sed -i '' 's|00890-pages-style.css|0890-pages-style.css|g' "$file"
    
    # Director Project (00895 -> 0895)
    sed -i '' 's|00895-pages-style.css|0895-pages-style.css|g' "$file"
    
    # Document Control (00900 -> 0900)
    sed -i '' 's|00900-pages-style.css|0900-pages-style.css|g' "$file"
    
    # Environmental (01000 -> 1000)
    sed -i '' 's|01000-pages-style.css|1000-pages-style.css|g' "$file"
    
    # Ethics (01100 -> 1100)
    sed -i '' 's|01100-pages-style.css|1100-pages-style.css|g' "$file"
    
    # Finance (01200 -> 1200)
    sed -i '' 's|01200-pages-style.css|1200-pages-style.css|g' "$file"
    
    # Governance (01300 -> 1300)
    sed -i '' 's|01300-pages-style.css|1300-pages-style.css|g' "$file"
    
    # Health (01400 -> 1400)
    sed -i '' 's|01400-pages-style.css|1400-pages-style.css|g' "$file"
    
    # Human Resources (01500 -> 1500)
    sed -i '' 's|01500-pages-style.css|1500-pages-style.css|g' "$file"
    
    # Local Content (01600 -> 1600)
    sed -i '' 's|01600-pages-style.css|1600-pages-style.css|g' "$file"
    
    # Logistics (01700 -> 1700)
    sed -i '' 's|01700-pages-style.css|1700-pages-style.css|g' "$file"
    
    # Legal (01750 -> 1750)
    sed -i '' 's|01750-pages-style.css|1750-pages-style.css|g' "$file"
    
    # Operations (01800 -> 1800)
    sed -i '' 's|01800-pages-style.css|1800-pages-style.css|g' "$file"
    
    # Other Parties (01850 -> 1850)
    sed -i '' 's|01850-pages-style.css|1850-pages-style.css|g' "$file"
    
    # Procurement (01900 -> 1900)
    sed -i '' 's|01900-pages-style.css|1900-pages-style.css|g' "$file"
    
    # Quantity Surveying (02025 -> 2025)
    sed -i '' 's|02025-pages-style.css|2025-pages-style.css|g' "$file"
    
    # Scheduling (02035 -> 2035)
    sed -i '' 's|02035-pages-style.css|2035-pages-style.css|g' "$file"
    
    # Information Technology (02050 -> 2050)
    sed -i '' 's|02050-pages-style.css|2050-pages-style.css|g' "$file"
    
    # Inspection (02075 -> 2075)
    sed -i '' 's|02075-pages-style.css|2075-pages-style.css|g' "$file"
    
    # Public Relations (02100 -> 2100)
    sed -i '' 's|02100-pages-style.css|2100-pages-style.css|g' "$file"
    
    # Quality Assurance (02200 -> 2200)
    sed -i '' 's|02200-pages-style.css|2200-pages-style.css|g' "$file"
    
    # Quality Control (02250 -> 2250)
    sed -i '' 's|02250-pages-style.css|2250-pages-style.css|g' "$file"
    
    # Safety (02400 -> 2400)
    sed -i '' 's|02400-pages-style.css|2400-pages-style.css|g' "$file"
    
    # Security (02500 -> 2500)
    sed -i '' 's|02500-pages-style.css|2500-pages-style.css|g' "$file"
    
    # Landscaping (03000 -> 3000)
    sed -i '' 's|03000-pages-style.css|3000-pages-style.css|g' "$file"
    
    # Email Management (03010 -> 3010)
    sed -i '' 's|03010-pages-style.css|3010-pages-style.css|g' "$file"
}

# Find all JS files in pages directory and fix their CSS imports
find client/src/pages -name "*.js" -type f | while read -r file; do
    fix_css_imports "$file"
done

echo "CSS import path fixes completed!"
echo "Now CSS imports should match the actual 4-digit prefixed filenames."
