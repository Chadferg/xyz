#!/bin/bash

# =====================================================
# run_migration_render.sh
# Render-specific migration script with environment variable access
# Part of hierarchy migration: org/project/phase/table
# =====================================================

set -e  # Exit on any error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}=========================================="
echo -e "RENDER HIERARCHY MIGRATION SCRIPT"
echo -e "org/project/table → org/project/phase/table"
echo -e "4-digit → 5-digit table naming"
echo -e "==========================================${NC}"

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

# Check for required environment variables
print_status "INFO" "Checking Render environment variables..."

if [[ -z "$SUPABASE_URL" ]]; then
    print_status "ERROR" "SUPABASE_URL environment variable not found"
    print_status "INFO" "Please set this in your Render environment variables"
    exit 1
fi

if [[ -z "$SUPABASE_SERVICE_KEY" ]]; then
    print_status "ERROR" "SUPABASE_SERVICE_KEY environment variable not found"
    print_status "INFO" "Please set this in your Render environment variables"
    exit 1
fi

# Extract project reference from Supabase URL
PROJECT_REF=$(echo "$SUPABASE_URL" | sed 's|https://||' | sed 's|\.supabase\.co||')
print_status "INFO" "Detected Supabase project: $PROJECT_REF"

# Check if DATABASE_URL is available (Render PostgreSQL addon)
if [[ -n "$DATABASE_URL" ]]; then
    DB_CONNECTION="$DATABASE_URL"
    print_status "INFO" "Using Render PostgreSQL addon connection"
else
    # Use hardcoded password for development
    DB_PASSWORD="SgW4cQ21iMxdmoHI"
    print_status "INFO" "Using Supabase database connection"
    DB_CONNECTION="postgresql://postgres:${DB_PASSWORD}@db.${PROJECT_REF}.supabase.co:5432/postgres"
fi

print_status "SUCCESS" "Environment configuration completed"

# Function to execute SQL script with proper connection
execute_sql_script() {
    local script_name=$1
    local description=$2
    
    print_status "INFO" "Executing: $description"
    print_status "INFO" "Script: $script_name"
    
    if [[ -f "sql/$script_name" ]]; then
        # Use psql with connection string
        if PGPASSWORD="$DB_PASSWORD" psql "$DB_CONNECTION" -f "sql/$script_name" -v ON_ERROR_STOP=1; then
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

# Test database connection
print_status "INFO" "Testing database connection..."
if PGPASSWORD="$DB_PASSWORD" psql "$DB_CONNECTION" -c "SELECT 1;" > /dev/null 2>&1; then
    print_status "SUCCESS" "Database connection successful"
else
    print_status "ERROR" "Cannot connect to database"
    print_status "INFO" "Please check your credentials and network connectivity"
    exit 1
fi

# Show current environment info
print_status "INFO" "Environment Information:"
echo "  - Supabase URL: $SUPABASE_URL"
echo "  - Project Reference: $PROJECT_REF"
echo "  - Service Role Key: ${SUPABASE_SERVICE_KEY:0:20}..."
echo "  - Database Connection: Ready"

# Migration execution with automatic progression
print_status "INFO" "Starting automated migration process..."

echo -e "\n${BLUE}=========================================="
echo -e "PHASE 1: HIERARCHY IMPLEMENTATION"
echo -e "==========================================${NC}"

execute_sql_script "01_create_project_phase_assignments.sql" "Create project-phase junction table" || exit 1
execute_sql_script "02_add_hierarchy_columns.sql" "Add hierarchy columns to all tables" || exit 1
execute_sql_script "03_create_default_hierarchy.sql" "Create default hierarchy structure" || exit 1
execute_sql_script "04_populate_hierarchy_data.sql" "Populate hierarchy data for existing records" || exit 1
execute_sql_script "05_add_hierarchy_constraints.sql" "Add constraints and update RLS policies" || exit 1

print_status "SUCCESS" "Phase 1 completed successfully"

echo -e "\n${BLUE}=========================================="
echo -e "PHASE 2: NAMING CONVENTION MIGRATION"
echo -e "==========================================${NC}"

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

echo -e "\n${BLUE}=========================================="
echo -e "PHASE 3: VALIDATION & TESTING"
echo -e "==========================================${NC}"

execute_sql_script "09_validation_checks.sql" "Run comprehensive validation" || exit 1

print_status "SUCCESS" "Phase 3 completed successfully"

# Migration completion
echo -e "\n${GREEN}=========================================="
echo -e "RENDER MIGRATION COMPLETED SUCCESSFULLY!"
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

echo -e "\n${BLUE}RENDER-SPECIFIC NEXT STEPS:${NC}"
echo "1. Restart your Render service to pick up file changes"
echo "2. Monitor your application logs for any issues"
echo "3. Test all functionality in your deployed environment"
echo "4. Update any remaining hardcoded references in your codebase"

echo -e "\n${YELLOW}ROLLBACK INFORMATION:${NC}"
echo "If you need to rollback this migration:"
echo "  PGPASSWORD=\"\$DB_PASSWORD\" psql \"\$DB_CONNECTION\" -f sql/rollback_complete.sql"

print_status "SUCCESS" "Migration completed successfully on Render!"
