#!/bin/bash

# =====================================================
# run_hierarchy_migration.sh
# Master script to execute the complete hierarchy migration
# Part of hierarchy migration: org/project/phase/table
# =====================================================

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print status
print_status() {
    local status=$1
    local message=$2
    case $status in
        "INFO")
            echo -e "${BLUE}[INFO]${NC} $message"
            ;;
        "SUCCESS")
            echo -e "${GREEN}[SUCCESS]${NC} $message"
            ;;
        "WARNING")
            echo -e "${YELLOW}[WARNING]${NC} $message"
            ;;
        "ERROR")
            echo -e "${RED}[ERROR]${NC} $message"
            ;;
    esac
}

# Configuration - Use Render environment variables
SUPABASE_URL=${SUPABASE_URL:-"your-supabase-url"}
SUPABASE_SERVICE_ROLE_KEY=${SUPABASE_SERVICE_ROLE_KEY:-"your-supabase-service-role-key"}

# Build Supabase database connection string
if [[ -z "$DB_CONNECTION" ]]; then
    if [[ "$SUPABASE_URL" != "your-supabase-url" ]]; then
        # Extract database connection details from Supabase URL
        # Supabase URL format: https://xxx.supabase.co
        PROJECT_REF=$(echo "$SUPABASE_URL" | sed 's|https://||' | sed 's|\.supabase\.co||')
        DB_CONNECTION="postgresql://postgres:[password]@db.${PROJECT_REF}.supabase.co:5432/postgres"
        
        print_status "INFO" "Using Supabase project: $PROJECT_REF"
        print_status "WARNING" "You'll need to provide the database password when prompted"
    else
        DB_CONNECTION="postgresql://user:password@localhost:5432/database"
    fi
else
    print_status "INFO" "Using provided database connection"
fi

echo -e "${BLUE}=========================================="
echo -e "HIERARCHY MIGRATION EXECUTION SCRIPT"
echo -e "org/project/table → org/project/phase/table"
echo -e "4-digit → 5-digit table naming"
echo -e "==========================================${NC}"

# Function to execute SQL script
execute_sql_script() {
    local script_name=$1
    local description=$2
    
    print_status "INFO" "Executing: $description"
    print_status "INFO" "Script: $script_name"
    
    if [[ -f "sql/$script_name" ]]; then
        if psql "$DB_CONNECTION" -f "sql/$script_name"; then
            print_status "SUCCESS" "$description completed successfully"
            return 0
        else
            print_status "ERROR" "$description failed"
            return 1
        fi
    else
        print_status "ERROR" "Script not found: sql/$script_name"
        return 1
    fi
}

# Function to confirm execution
confirm_execution() {
    local phase=$1
    echo -e "\n${YELLOW}Ready to execute: $phase${NC}"
    read -p "Continue? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        print_status "INFO" "Execution cancelled by user"
        exit 0
    fi
}

# Pre-flight checks
print_status "INFO" "Performing pre-flight checks..."

# Check if we're in the right directory
if [[ ! -f "docs/HIERARCHY_MIGRATION_PLAN.md" ]]; then
    print_status "ERROR" "Migration plan not found. Are you in the correct directory?"
    exit 1
fi

# Check if SQL scripts exist
required_scripts=(
    "01_create_project_phase_assignments.sql"
    "02_add_hierarchy_columns.sql"
    "03_create_default_hierarchy.sql"
    "04_populate_hierarchy_data.sql"
    "05_add_hierarchy_constraints.sql"
    "06_generate_table_mapping.sql"
    "07_rename_database_tables.sql"
    "08_update_file_references.sh"
    "09_validation_checks.sql"
    "rollback_complete.sql"
)

missing_scripts=()
for script in "${required_scripts[@]}"; do
    if [[ ! -f "sql/$script" ]]; then
        missing_scripts+=("$script")
    fi
done

if [[ ${#missing_scripts[@]} -gt 0 ]]; then
    print_status "ERROR" "Missing required scripts:"
    for script in "${missing_scripts[@]}"; do
        echo "  - $script"
    done
    exit 1
fi

# Check database connection
print_status "INFO" "Testing database connection..."
if ! psql "$DB_CONNECTION" -c "SELECT 1;" > /dev/null 2>&1; then
    print_status "ERROR" "Cannot connect to database. Please check your connection string."
    print_status "INFO" "Current connection: $DB_CONNECTION"
    exit 1
fi

print_status "SUCCESS" "Pre-flight checks completed"

# Show migration plan summary
echo -e "\n${BLUE}MIGRATION PLAN SUMMARY:${NC}"
echo "1. Create project-phase junction table"
echo "2. Add hierarchy columns to all a_XXXX_ tables"
echo "3. Create default hierarchy (org-default/proj-default)"
echo "4. Populate all existing records with default hierarchy"
echo "5. Add foreign key constraints and update RLS policies"
echo "6. Generate table mapping (4-digit → 5-digit)"
echo "7. Rename all database tables to 5-digit format"
echo "8. Update all file references to 5-digit format"
echo "9. Run comprehensive validation checks"

# Warning about the migration
echo -e "\n${RED}⚠️  IMPORTANT WARNINGS:${NC}"
echo "• This migration will modify your database structure"
echo "• All existing records will be assigned to org-default/proj-default"
echo "• Table names will change from a_XXXX_ to a_0XXXX_ format"
echo "• File references will be updated throughout the codebase"
echo "• A complete rollback script is available if needed"

# Final confirmation
echo -e "\n${YELLOW}Are you ready to proceed with the complete hierarchy migration?${NC}"
read -p "Type 'MIGRATE' to confirm: " -r
if [[ $REPLY != "MIGRATE" ]]; then
    print_status "INFO" "Migration cancelled"
    exit 0
fi

# Create backup timestamp
BACKUP_TIMESTAMP=$(date +%Y%m%d_%H%M%S)
print_status "INFO" "Migration started at: $(date)"
print_status "INFO" "Backup timestamp: $BACKUP_TIMESTAMP"

# Phase 1: Hierarchy Implementation
echo -e "\n${BLUE}=========================================="
echo -e "PHASE 1: HIERARCHY IMPLEMENTATION"
echo -e "==========================================${NC}"

confirm_execution "Phase 1: Hierarchy Implementation"

execute_sql_script "01_create_project_phase_assignments.sql" "Create project-phase junction table" || exit 1
execute_sql_script "02_add_hierarchy_columns.sql" "Add hierarchy columns to all tables" || exit 1
execute_sql_script "03_create_default_hierarchy.sql" "Create default hierarchy structure" || exit 1
execute_sql_script "04_populate_hierarchy_data.sql" "Populate hierarchy data for existing records" || exit 1
execute_sql_script "05_add_hierarchy_constraints.sql" "Add constraints and update RLS policies" || exit 1

print_status "SUCCESS" "Phase 1 completed successfully"

# Phase 2: Naming Convention Migration
echo -e "\n${BLUE}=========================================="
echo -e "PHASE 2: NAMING CONVENTION MIGRATION"
echo -e "==========================================${NC}"

confirm_execution "Phase 2: Naming Convention Migration"

execute_sql_script "06_generate_table_mapping.sql" "Generate table mapping" || exit 1
execute_sql_script "07_rename_database_tables.sql" "Rename database tables" || exit 1

print_status "INFO" "Updating file references..."
if bash sql/08_update_file_references.sh; then
    print_status "SUCCESS" "File references updated successfully"
else
    print_status "ERROR" "File reference update failed"
    exit 1
fi

print_status "SUCCESS" "Phase 2 completed successfully"

# Phase 3: Validation
echo -e "\n${BLUE}=========================================="
echo -e "PHASE 3: VALIDATION & TESTING"
echo -e "==========================================${NC}"

confirm_execution "Phase 3: Validation & Testing"

execute_sql_script "09_validation_checks.sql" "Run comprehensive validation" || exit 1

print_status "SUCCESS" "Phase 3 completed successfully"

# Migration completion
echo -e "\n${GREEN}=========================================="
echo -e "MIGRATION COMPLETED SUCCESSFULLY!"
echo -e "==========================================${NC}"

print_status "SUCCESS" "Hierarchy migration completed at: $(date)"
print_status "INFO" "Migration summary:"
echo "  ✓ Project-phase junction table created"
echo "  ✓ Hierarchy columns added to all tables"
echo "  ✓ Default hierarchy structure established"
echo "  ✓ All existing data migrated to default hierarchy"
echo "  ✓ Foreign key constraints and RLS policies updated"
echo "  ✓ All tables renamed from 4-digit to 5-digit format"
echo "  ✓ All file references updated"
echo "  ✓ Comprehensive validation completed"

echo -e "\n${BLUE}NEXT STEPS:${NC}"
echo "1. Test your application thoroughly"
echo "2. Update any remaining hardcoded table references"
echo "3. Create proper org/project/phase structures for your users"
echo "4. Update user assignments from defaults to actual hierarchy"

echo -e "\n${YELLOW}ROLLBACK INFORMATION:${NC}"
echo "If you need to rollback this migration:"
echo "  psql \"\$DB_CONNECTION\" -f sql/rollback_complete.sql"

echo -e "\n${GREEN}Migration completed successfully!${NC}"
