#!/bin/bash

echo "Renaming CSS folders and files from 4-digit to 5-digit prefixes..."

cd client/src/common/css/pages

# Function to rename folder and its CSS file
rename_folder_and_file() {
    local old_folder="$1"
    local new_folder="$2"
    local old_prefix="$3"
    local new_prefix="$4"
    
    if [ -d "$old_folder" ]; then
        echo "Renaming folder: $old_folder -> $new_folder"
        
        # Rename the CSS file inside first
        if [ -f "$old_folder/${old_prefix}-pages-style.css" ]; then
            echo "  Renaming file: ${old_prefix}-pages-style.css -> ${new_prefix}-pages-style.css"
            mv "$old_folder/${old_prefix}-pages-style.css" "$old_folder/${new_prefix}-pages-style.css"
        fi
        
        # Then rename the folder
        mv "$old_folder" "$new_folder"
        echo "  ✓ Completed: $old_folder -> $new_folder"
    else
        echo "  ⚠ Folder not found: $old_folder"
    fi
}

# Rename folders from 4-digit to 5-digit prefixes
rename_folder_and_file "0102-administration" "00102-administration" "0102" "00102"
rename_folder_and_file "0200-commercial" "00200-commercial" "0200" "00200"
rename_folder_and_file "0300-construction" "00300-construction" "0300" "00300"
rename_folder_and_file "0425-contracts-pre-award" "00425-contracts-pre-award" "0425" "00425"
rename_folder_and_file "0435-contracts-post-award" "00435-contracts-post-award" "0435" "00435"
rename_folder_and_file "0825-architectural" "00825-architectural" "0825" "00825"
rename_folder_and_file "0835-chemical-engineering" "00835-chemical-engineering" "0835" "00835"
rename_folder_and_file "0850-civil-engineering" "00850-civil-engineering" "0850" "00850"
rename_folder_and_file "0860-electrical-engineering" "00860-electrical-engineering" "0860" "00860"
rename_folder_and_file "0870-mechanical-engineering" "00870-mechanical-engineering" "0870" "00870"
rename_folder_and_file "0872-developer" "00872-developer" "0872" "00872"
rename_folder_and_file "0875-sales" "00875-sales" "0875" "00875"
rename_folder_and_file "0877-sundry" "00877-sundry" "0877" "00877"
rename_folder_and_file "0880-board-of-directors" "00880-board-of-directors" "0880" "00880"
rename_folder_and_file "0882-director-construction" "00882-director-construction" "0882" "00882"
rename_folder_and_file "0883-director-contracts" "00883-director-contracts" "0883" "00883"
rename_folder_and_file "0884-director-engineering" "00884-director-engineering" "0884" "00884"
rename_folder_and_file "0884-1-director-finance" "00884-1-director-finance" "0884-1" "00884-1"
rename_folder_and_file "0885-director-hse" "00885-director-hse" "0885" "00885"
rename_folder_and_file "0886-director-logistics" "00886-director-logistics" "0886" "00886"
rename_folder_and_file "0888-director-procurement" "00888-director-procurement" "0888" "00888"
rename_folder_and_file "0890-director-project" "00890-director-project" "0890" "00890"
rename_folder_and_file "0890-director-projects" "00890-director-projects" "0890" "00890"
rename_folder_and_file "0895-director-project" "00895-director-project" "0895" "00895"
rename_folder_and_file "0900-document-control" "00900-document-control" "0900" "00900"

# For 4-digit numbers that become 5-digit (add leading zero)
rename_folder_and_file "1000-environmental" "01000-environmental" "1000" "01000"
rename_folder_and_file "1100-ethics" "01100-ethics" "1100" "01100"
rename_folder_and_file "1200-finance" "01200-finance" "1200" "01200"
rename_folder_and_file "1300-governance" "01300-governance" "1300" "01300"
rename_folder_and_file "1400-health" "01400-health" "1400" "01400"
rename_folder_and_file "1500-human-resources" "01500-human-resources" "1500" "01500"
rename_folder_and_file "1600-local-content" "01600-local-content" "1600" "01600"
rename_folder_and_file "1700-logistics" "01700-logistics" "1700" "01700"
rename_folder_and_file "1750-legal" "01750-legal" "1750" "01750"
rename_folder_and_file "1800-operations" "01800-operations" "1800" "01800"
rename_folder_and_file "1850-other-parties" "01850-other-parties" "1850" "01850"
rename_folder_and_file "1900-procurement" "01900-procurement" "1900" "01900"
rename_folder_and_file "2025-quantity-surveying" "02025-quantity-surveying" "2025" "02025"
rename_folder_and_file "2035-scheduling" "02035-scheduling" "2035" "02035"
rename_folder_and_file "2050-information-technology" "02050-information-technology" "2050" "02050"
rename_folder_and_file "2075-inspection" "02075-inspection" "2075" "02075"
rename_folder_and_file "2100-public-relations" "02100-public-relations" "2100" "02100"
rename_folder_and_file "2200-quality-assurance" "02200-quality-assurance" "2200" "02200"
rename_folder_and_file "2250-quality-control" "02250-quality-control" "2250" "02250"
rename_folder_and_file "2400-safety" "02400-safety" "2400" "02400"
rename_folder_and_file "2500-security" "02500-security" "2500" "02500"
rename_folder_and_file "3000-landscaping" "03000-landscaping" "3000" "03000"
rename_folder_and_file "3010-email-management" "03010-email-management" "3010" "03010"

# Handle special cases
if [ -d "0850-civils" ]; then
    echo "Renaming special folder: 0850-civils -> 00850-civils"
    mv "0850-civils" "00850-civils"
fi

if [ -d "2075-inspections" ]; then
    echo "Renaming special folder: 2075-inspections -> 02075-inspections"
    mv "2075-inspections" "02075-inspections"
fi

if [ -d "9999-ptest" ]; then
    echo "Renaming special folder: 9999-ptest -> 09999-ptest"
    mv "9999-ptest" "09999-ptest"
fi

echo ""
echo "✅ CSS folder and file renaming completed!"
echo "All folders and CSS files now use 5-digit prefixes to match import statements."
