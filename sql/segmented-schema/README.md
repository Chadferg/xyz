# SQL Schema Segmentation System

This directory contains tools for segmenting and validating large Supabase database schemas into manageable segments.

**Note**: This is part of the complete SQL file organization system. See the main documentation at [../../docs/sql_reorganization_plan.md](../../docs/sql_reorganization_plan.md) for the complete picture of how all SQL files are organized across the entire project.

## Directory Structure

```
sql/segmented-schema/
├── README.md                    # This documentation
├── segmentation-plan.md         # Overall segmentation strategy
├── validate-completeness.sql    # SQL script for database validation
├── validate-segments.cjs        # JavaScript validation script
├── parse-segmentation.cjs       # Segmentation parsing tool
├── fix-json.cjs                # JSON formatting utility
├── create-valid-schema.cjs      # Schema validation tool
├── a_000000-001000/             # A-series tables (000000-001000)
│   ├── extract-segment.sql      # SQL extraction script
│   └── tables.json              # Segmented table data
├── a_001001-plus/               # A-series tables (001001+)
│   ├── extract-segment.sql      # SQL extraction script
│   └── tables.json              # Segmented table data
├── b-m-series/                  # B through M series tables
│   ├── extract-segment.sql      # SQL extraction script
│   └── tables.json              # Segmented table data
├── n-z-series/                  # N through Z series tables
│   ├── extract-segment.sql      # SQL extraction script
│   └── tables.json              # Segmented table data
└── system/                      # System/Auth tables
    ├── extract-segment.sql      # SQL extraction script
    └── tables.json              # Segmented table data
```

## Segmentation Strategy

The system divides database tables into 5 logical segments:

### 1. A-Series Tables (000000-001000)
- **Pattern**: `a_(0*[0-9]{1,3}|1000)_`
- **Description**: Tables with prefixes a_000000 to a_001000
- **Example**: `a_00100_home_page`, `a_00250_commercial_page`

### 2. A-Series Tables (001001+)  
- **Pattern**: `a_(0*[1-9][0-9]{3,})_`
- **Description**: Tables with prefixes a_001001 and above
- **Example**: `a_01200_finance_page`, `a_02400_safety_page`

### 3. B-M Series Tables
- **Pattern**: `^[b-mB-M]`
- **Description**: Tables starting with letters B through M
- **Example**: `companies`, `documents`, `flowise_documents`, `modal_configurations`

### 4. N-Z Series Tables
- **Pattern**: `^[n-zN-Z]`
- **Description**: Tables starting with letters N through Z
- **Example**: `pages`, `sectors`, `user_management`, `vector_embeddings`

### 5. System/Auth Tables
- **Pattern**: Special system tables
- **Description**: Authentication, security, and system tables
- **Example**: `auth.*`, `pgsodium.*`, `net.*`, `*_sessions_*`

## Usage

### 1. Validate Segmentation Completeness (Local/JavaScript)

Check that all tables are properly categorized using the JavaScript validator:

```bash
node sql/segmented-schema/validate-segments.cjs
```

**Note**: This runs locally using Node.js and the `current-supabase-schema.json` file.

**Expected Output:**
```
🔍 Validating table segmentation completeness...

📊 VALIDATION RESULTS
=====================
Total tables: 150
Categorized tables: 150
Completeness: 100.00%

📋 SEGMENT BREAKDOWN
====================
a_000000-001000        45 tables
   Sample: a_00100_home_page, a_00102_admin_page, a_00150_signup_page

a_001001-plus          32 tables
   Sample: a_01200_finance_page, a_01500_hr_page, a_02400_safety_page

b-m-series             28 tables
   Sample: companies, documents, flowise_documents, modal_configurations

n-z-series             35 tables
   Sample: pages, sectors, user_management, vector_embeddings

system                 10 tables
   Sample: auth.users, pgsodium.key, net.http_request_queue

✅ Perfect segmentation! All tables categorized exactly once.
```

### 2. Database Validation (SQL)

For direct database validation, run the SQL script:

```sql
\i sql/segmented-schema/validate-completeness.sql
```

This will return a JSON report with validation results.

### 3. Extract Segment Data

To extract schema data for a specific segment, run the appropriate SQL script:

```sql
-- Extract A-series (000000-001000) tables
\i sql/segmented-schema/a_000000-001000/extract-segment.sql

-- Extract B-M series tables  
\i sql/segmented-schema/b-m-series/extract-segment.sql

-- Extract system tables
\i sql/segmented-schema/system/extract-segment.sql
```

Each script will return a JSON object containing:
- Table names and metadata
- Column definitions with types and constraints
- Primary and foreign key relationships
- Index definitions
- RLS (Row Level Security) policies
- Table comments and documentation

## Current Schema Status

Based on the latest validation:

- **Total Tables**: 1
- **Categorized Tables**: 1 
- **Completeness**: 100%

**Segment Distribution**:
- `b-m-series`: 1 table (`flowise_documents`)
- All other segments: 0 tables

*Note: This appears to be a development/test database with minimal tables.*

## Integration with SQL Organization System

This segmentation system is part of the larger SQL file organization project:

- **Main Documentation**: [../../docs/sql_reorganization_plan.md](../../docs/sql_reorganization_plan.md)
- **Configuration**: [../../.clinerules.json](../../.clinerules.json)
- **Schema Source**: [../../current-supabase-schema.json](../../current-supabase-schema.json)
- **Tracking**: [../../sql/migrations/0001-create-sql-tracking-table.sql](../../sql/migrations/0001-create-sql-tracking-table.sql)

## Troubleshooting

### Common Issues

1. **"Schema file not found" Error**
   - Ensure `current-supabase-schema.json` exists in the project root
   - Run the schema extraction script first

2. **Uncategorized Tables**
   - Review table names that don't match any segment pattern
   - Consider adding new patterns or creating additional segments

3. **Duplicate Categorizations**
   - Tables matching multiple segment patterns
   - Review and refine regex patterns to ensure uniqueness

4. **Low Completeness Percentage**
   - Indicates tables that don't fit into any segment
   - May require pattern adjustments or new segment creation

### Manual Fixes

If validation identifies issues:

1. **Update Patterns**: Modify regex patterns in validation scripts
2. **Add Segments**: Create new segment directories for unique table types  
3. **Review Schema**: Ensure schema extraction captured all tables correctly

## Contributing

When adding new tables or modifying segmentation:

1. Update validation patterns in `validate-segments.cjs`
2. Create corresponding SQL extraction scripts
3. Test validation completeness
4. Update documentation

This ensures the segmentation system remains accurate and comprehensive.
