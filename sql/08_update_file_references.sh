#!/bin/bash

# =====================================================
# 08_update_file_references.sh
# Updates all file references from 4-digit to 5-digit table names
# Part of hierarchy migration: org/project/phase/table
# =====================================================

set -e  # Exit on any error

echo "=========================================="
echo "Starting file reference update process..."
echo "=========================================="

# Create backup directory
BACKUP_DIR="backup_before_file_rename_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"

echo "Created backup directory: $BACKUP_DIR"

# Function to backup and update a file
update_file_references() {
    local file="$1"
    if [[ -f "$file" ]]; then
        # Create backup
        cp "$file" "$BACKUP_DIR/$(basename "$file")"
        
        # Update 4-digit to 5-digit table references
        sed -i.bak \
            -e 's/a_0102_admin/a_00102_admin/g' \
            -e 's/a_0200_commercial/a_00200_commercial/g' \
            -e 's/a_0300_construction/a_00300_construction/g' \
            -e 's/a_0435_contracts/a_00435_contracts/g' \
            -e 's/a_0825_architectural/a_00825_architectural/g' \
            -e 's/a_0835_chemeng/a_00835_chemeng/g' \
            -e 's/a_0850_civileng/a_00850_civileng/g' \
            -e 's/a_0860_eleceng/a_00860_eleceng/g' \
            -e 's/a_0870_mecheng/a_00870_mecheng/g' \
            -e 's/a_0872_developer/a_00872_developer/g' \
            -e 's/a_0875_sales/a_00875_sales/g' \
            -e 's/a_0877_sundry/a_00877_sundry/g' \
            -e 's/a_0880_boarddir/a_00880_boarddir/g' \
            -e 's/a_0882_dirconst/a_00882_dirconst/g' \
            -e 's/a_0883_dircontracts/a_00883_dircontracts/g' \
            -e 's/a_0884_1_dirfinance/a_00884_1_dirfinance/g' \
            -e 's/a_0884_direng/a_00884_direng/g' \
            -e 's/a_0885_dirhse/a_00885_dirhse/g' \
            -e 's/a_0886_dirlogistics/a_00886_dirlogistics/g' \
            -e 's/a_0888_dirprocurement/a_00888_dirprocurement/g' \
            -e 's/a_0890_dirprojects/a_00890_dirprojects/g' \
            -e 's/a_0895_dirproject/a_00895_dirproject/g' \
            -e 's/a_0900_doccontrol/a_00900_doccontrol/g' \
            -e 's/a_1000_environmental/a_01000_environmental/g' \
            -e 's/a_1100_ethics/a_01100_ethics/g' \
            -e 's/a_1200_finance/a_01200_finance/g' \
            -e 's/a_1300_governance/a_01300_governance/g' \
            -e 's/a_1400_health/a_01400_health/g' \
            -e 's/a_1500_hr/a_01500_hr/g' \
            -e 's/a_1600_localcontent/a_01600_localcontent/g' \
            -e 's/a_1700_logistics/a_01700_logistics/g' \
            -e 's/a_1750_legal/a_01750_legal/g' \
            -e 's/a_1800_operations/a_01800_operations/g' \
            -e 's/a_1850_otherparties/a_01850_otherparties/g' \
            -e 's/a_1900_procurement/a_01900_procurement/g' \
            -e 's/a_2025_qs/a_02025_qs/g' \
            -e 's/a_2025_invoice/a_02025_invoice/g' \
            -e 's/a_2035_scheduling/a_02035_scheduling/g' \
            -e 's/a_2050_it/a_02050_it/g' \
            -e 's/a_2100_publicrel/a_02100_publicrel/g' \
            -e 's/a_2200_qa/a_02200_qa/g' \
            -e 's/a_2250_qc/a_02250_qc/g' \
            -e 's/a_2500_security/a_02500_security/g' \
            -e 's/a_3000_landscaping/a_03000_landscaping/g' \
            "$file"
        
        # Remove the .bak file created by sed
        rm -f "$file.bak"
        
        echo "Updated: $file"
    fi
}

# Function to rename SQL files
rename_sql_files() {
    echo "Renaming SQL files..."
    
    # Create array of file mappings
    declare -A file_mappings=(
        ["create_a_0102_admin_vector_table.sql"]="create_a_00102_admin_vector_table.sql"
        ["create_a_0200_commercial_vector_table.sql"]="create_a_00200_commercial_vector_table.sql"
        ["create_a_0300_construction_vector_table.sql"]="create_a_00300_construction_vector_table.sql"
        ["create_a_0435_contracts-post_vector_table.sql"]="create_a_00435_contracts-post_vector_table.sql"
        ["create_a_0825_architectural_vector_table.sql"]="create_a_00825_architectural_vector_table.sql"
        ["create_a_0835_chemeng_vector_table.sql"]="create_a_00835_chemeng_vector_table.sql"
        ["create_a_0850_civileng_vector_table.sql"]="create_a_00850_civileng_vector_table.sql"
        ["create_a_0860_eleceng_vector_table.sql"]="create_a_00860_eleceng_vector_table.sql"
        ["create_a_0870_mecheng_vector_table.sql"]="create_a_00870_mecheng_vector_table.sql"
        ["create_a_0872_developer_vector_table.sql"]="create_a_00872_developer_vector_table.sql"
        ["create_a_0875_sales_vector_table.sql"]="create_a_00875_sales_vector_table.sql"
        ["create_a_0877_sundry_vector_table.sql"]="create_a_00877_sundry_vector_table.sql"
        ["create_a_0880_boarddir_vector_table.sql"]="create_a_00880_boarddir_vector_table.sql"
        ["create_a_0882_dirconst_vector_table.sql"]="create_a_00882_dirconst_vector_table.sql"
        ["create_a_0883_dircontracts_vector_table.sql"]="create_a_00883_dircontracts_vector_table.sql"
        ["create_a_0884_1_dirfinance_vector_table.sql"]="create_a_00884_1_dirfinance_vector_table.sql"
        ["create_a_0884_direng_vector_table.sql"]="create_a_00884_direng_vector_table.sql"
        ["create_a_0885_dirhse_vector_table.sql"]="create_a_00885_dirhse_vector_table.sql"
        ["create_a_0886_dirlogistics_vector_table.sql"]="create_a_00886_dirlogistics_vector_table.sql"
        ["create_a_0888_dirprocurement_vector_table.sql"]="create_a_00888_dirprocurement_vector_table.sql"
        ["create_a_0890_dirprojects_vector_table.sql"]="create_a_00890_dirprojects_vector_table.sql"
        ["create_a_0895_dirproject_vector_table.sql"]="create_a_00895_dirproject_vector_table.sql"
        ["create_a_0900_doccontrol_tables.sql"]="create_a_00900_doccontrol_tables.sql"
        ["create_a_0900_doccontrol_vector_table.sql"]="create_a_00900_doccontrol_vector_table.sql"
        ["create_a_1000_environmental_vector_table.sql"]="create_a_01000_environmental_vector_table.sql"
        ["create_a_1100_ethics_vector_table.sql"]="create_a_01100_ethics_vector_table.sql"
        ["create_a_1200_finance_vector_table.sql"]="create_a_01200_finance_vector_table.sql"
        ["create_a_1300_governance_vector_table.sql"]="create_a_01300_governance_vector_table.sql"
        ["create_a_1400_health_vector_table.sql"]="create_a_01400_health_vector_table.sql"
        ["create_a_1500_hr_vector_table.sql"]="create_a_01500_hr_vector_table.sql"
        ["create_a_1600_localcontent_vector_table.sql"]="create_a_01600_localcontent_vector_table.sql"
        ["create_a_1700_logistics_vector_table.sql"]="create_a_01700_logistics_vector_table.sql"
        ["create_a_1750_legal_vector_table.sql"]="create_a_01750_legal_vector_table.sql"
        ["create_a_1800_operations_vector_table.sql"]="create_a_01800_operations_vector_table.sql"
        ["create_a_1850_otherparties_vector_table.sql"]="create_a_01850_otherparties_vector_table.sql"
        ["create_a_1900_procurement_vector_table.sql"]="create_a_01900_procurement_vector_table.sql"
        ["create_a_2025_qs_vector_table.sql"]="create_a_02025_qs_vector_table.sql"
        ["create_a_2035_scheduling_vector_table.sql"]="create_a_02035_scheduling_vector_table.sql"
        ["create_a_2050_it_vector_table.sql"]="create_a_02050_it_vector_table.sql"
        ["create_a_2100_publicrel_vector_table.sql"]="create_a_02100_publicrel_vector_table.sql"
        ["create_a_2200_qa_vector_table.sql"]="create_a_02200_qa_vector_table.sql"
        ["create_a_2250_qc_vector_table.sql"]="create_a_02250_qc_vector_table.sql"
        ["create_a_2500_security_vector_table.sql"]="create_a_02500_security_vector_table.sql"
        ["create_a_3000_landscaping_vector_table.sql"]="create_a_03000_landscaping_vector_table.sql"
    )
    
    # Rename files in sql directory
    for old_file in "${!file_mappings[@]}"; do
        new_file="${file_mappings[$old_file]}"
        if [[ -f "sql/$old_file" ]]; then
            cp "sql/$old_file" "$BACKUP_DIR/$old_file"
            mv "sql/$old_file" "sql/$new_file"
            echo "Renamed: sql/$old_file -> sql/$new_file"
        fi
    done
    
    # Rename match function files
    for old_file in sql/match_a_*_vector.sql; do
        if [[ -f "$old_file" ]]; then
            new_file=$(echo "$old_file" | sed 's/match_a_\([0-9]\{4\}\)_/match_a_0\1_/')
            cp "$old_file" "$BACKUP_DIR/$(basename "$old_file")"
            mv "$old_file" "$new_file"
            echo "Renamed: $old_file -> $new_file"
        fi
    done
}

echo "Step 1: Updating SQL files..."
# Update all SQL files
find sql/ -name "*.sql" -type f | while read -r file; do
    update_file_references "$file"
done

echo "Step 2: Updating JavaScript files..."
# Update JavaScript files
find . -name "*.js" -type f -not -path "./node_modules/*" -not -path "./backup*/*" | while read -r file; do
    update_file_references "$file"
done

echo "Step 3: Updating TypeScript files..."
# Update TypeScript files
find . -name "*.ts" -type f -not -path "./node_modules/*" -not -path "./backup*/*" | while read -r file; do
    update_file_references "$file"
done

echo "Step 4: Updating JSON configuration files..."
# Update JSON files
find . -name "*.json" -type f -not -path "./node_modules/*" -not -path "./backup*/*" | while read -r file; do
    update_file_references "$file"
done

echo "Step 5: Updating other relevant files..."
# Update other file types that might contain table references
find . -name "*.md" -o -name "*.txt" -o -name "*.yml" -o -name "*.yaml" | \
    grep -v node_modules | grep -v backup | while read -r file; do
    update_file_references "$file"
done

echo "Step 6: Renaming SQL files..."
rename_sql_files

echo "Step 7: Validation - Checking for remaining 4-digit references..."
echo "Searching for remaining a_XXXX_ patterns (should be minimal)..."

# Search for remaining 4-digit patterns
remaining_refs=$(grep -r "a_[0-9]\{4\}_" . \
    --exclude-dir=node_modules \
    --exclude-dir=backup* \
    --exclude-dir=.git \
    --include="*.sql" \
    --include="*.js" \
    --include="*.ts" \
    --include="*.json" \
    --include="*.md" \
    2>/dev/null | wc -l)

echo "Found $remaining_refs remaining 4-digit references"

if [[ $remaining_refs -gt 0 ]]; then
    echo "Remaining references found in:"
    grep -r "a_[0-9]\{4\}_" . \
        --exclude-dir=node_modules \
        --exclude-dir=backup* \
        --exclude-dir=.git \
        --include="*.sql" \
        --include="*.js" \
        --include="*.ts" \
        --include="*.json" \
        --include="*.md" \
        2>/dev/null | head -10
fi

echo "=========================================="
echo "File reference update process completed!"
echo "=========================================="
echo "Backup created in: $BACKUP_DIR"
echo "Updated references from 4-digit to 5-digit format"
echo "Renamed SQL files to match new convention"
echo "Remaining 4-digit references: $remaining_refs"
echo "=========================================="
