# Database Schema Reference

This document provides a comprehensive reference for the Supabase database schema, including table structures, relationships, indexes, and maintenance procedures.

## Overview

The database schema supports a multi-tenant EPCM platform with AI agents, document management, and user management capabilities. The schema is designed for scalability and supports future multi-organization features.

## Core Tables Reference

### 1. agent_names
**Purpose**: Agent category definitions  
**Columns**:
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | integer | PRIMARY KEY | Unique identifier |
| name | text | NOT NULL | Agent category name |
| description | text | | Category description |
| created_at | timestamp | DEFAULT NOW() | Creation timestamp |

**Indexes**:
- PRIMARY KEY (id)
- UNIQUE (name)

### 2. agent_modal_assignments
**Purpose**: Links agents to modals and pages  
**Columns**:
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | integer | PRIMARY KEY | Unique identifier |
| agent_name_id | integer | FOREIGN KEY → agent_names.id | Agent category reference |
| modal_configuration_id | uuid | FOREIGN KEY → modal_configurations.id | Modal reference |
| page_id | uuid | FOREIGN KEY → pages.id | Page reference |
| created_at | timestamp | DEFAULT NOW() | Creation timestamp |
| updated_at | timestamp | DEFAULT NOW() | Last update timestamp |
| last_used | timestamp | | Last usage timestamp |

**Indexes**:
- PRIMARY KEY (id)
- FOREIGN KEY (agent_name_id)
- FOREIGN KEY (modal_configuration_id)
- FOREIGN KEY (page_id)

### 3. agents_tracking
**Purpose**: Individual AI agent instances  
**Columns**:
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PRIMARY KEY | Unique identifier |
| agent_name | text | NOT NULL | Specific agent name |
| company | text | | Organization name |
| sector | text | | Sector specialization |
| organization | text | NOT NULL | Organization assignment |
| phase | text | | Project phase |
| page_id | uuid | FOREIGN KEY → pages.id | Associated page |
| page_name | text | | Page display name |
| page_prefix | text | | Page routing prefix |
| contributor_id | uuid | FOREIGN KEY → contributors.id | Creator reference |
| created_at | timestamp | DEFAULT NOW() | Creation timestamp |
| updated_at | timestamp | DEFAULT NOW() | Last update timestamp |
| is_active | boolean | DEFAULT true | Active status |
| notes | text | | Detailed description |
| last_used | timestamp | | Last usage time |

**Indexes**:
- PRIMARY KEY (id)
- INDEX (page_prefix)
- INDEX (organization)
- INDEX (is_active)
- FOREIGN KEY (page_id)
- FOREIGN KEY (contributor_id)

### 4. modal_configurations
**Purpose**: Modal dialog configurations  
**Columns**:
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PRIMARY KEY | Unique identifier |
| modal_key | text | NOT NULL, UNIQUE | Unique modal identifier |
| display_name | text | NOT NULL | Human-readable name |
| component_path | text | NOT NULL | React component path |
| modal_type | text | NOT NULL | Type of modal |
| page_prefix | text | NOT NULL | Associated page prefix |
| page_name | text | | Associated page name |
| description | text | | Modal description |
| is_active | boolean | DEFAULT true | Active status |
| created_by | uuid | FOREIGN KEY → contributors.id | Creator reference |
| created_at | timestamp | DEFAULT NOW() | Creation timestamp |

**Indexes**:
- PRIMARY KEY (id)
- UNIQUE (modal_key)
- INDEX (page_prefix)
- INDEX (is_active)
- FOREIGN KEY (created_by)

### 5. flowise_documents
**Purpose**: Document storage for Flowise integration  
**Columns**:
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PRIMARY KEY | Unique identifier |
| store_id | uuid | FOREIGN KEY → document_stores.id | Document store reference |
| document_name | text | NOT NULL | Original document name |
| file_name | text | NOT NULL | Stored filename |
| mime_type | text | | Document MIME type |
| file_extension | text | | File extension |
| is_embedded | boolean | DEFAULT false | Embedding status |
| flowise_document_id | text | | Flowise document ID |
| created_at | timestamp | DEFAULT NOW() | Creation timestamp |

**Indexes**:
- PRIMARY KEY (id)
- INDEX (store_id)
- INDEX (is_embedded)
- INDEX (created_at)
- FOREIGN KEY (store_id)

### 6. document_stores
**Purpose**: Document storage configuration  
**Columns**:
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PRIMARY KEY | Unique identifier |
| storage_type | text | NOT NULL | Storage provider type |
| storage_path | text | NOT NULL | Storage path prefix |
| storage_url | text | | Base storage URL |
| created_at | timestamp | DEFAULT NOW() | Creation timestamp |

**Indexes**:
- PRIMARY KEY (id)
- INDEX (storage_type)

### 7. contributors
**Purpose**: User management and authentication  
**Columns**:
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PRIMARY KEY | Unique identifier |
| email | text | NOT NULL, UNIQUE | Email address |
| full_name | text | NOT NULL | Full name |
| organization_id | uuid | FOREIGN KEY → organizations.id | Organization reference |
| role | text | DEFAULT 'viewer' | User role |
| is_active | boolean | DEFAULT true | Account status |
| created_at | timestamp | DEFAULT NOW() | Creation timestamp |
| updated_at | timestamp | DEFAULT NOW() | Last update timestamp |
| last_login | timestamp | | Last login time |

**Indexes**:
- PRIMARY KEY (id)
- UNIQUE (email)
- INDEX (organization_id)
- INDEX (role)
- INDEX (is_active)
- FOREIGN KEY (organization_id)

### 8. organizations
**Purpose**: Organization management (future multi-tenant support)  
**Columns**:
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PRIMARY KEY | Unique identifier |
| name | text | NOT NULL, UNIQUE | Organization name |
| type | text | | Organization type |
| is_active | boolean | DEFAULT true | Active status |
| created_at | timestamp | DEFAULT NOW() | Creation timestamp |
| updated_at | timestamp | DEFAULT NOW() | Last update timestamp |

**Indexes**:
- PRIMARY KEY (id)
- UNIQUE (name)

### 9. pages
**Purpose**: Page configuration and routing  
**Columns**:
| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| id | uuid | PRIMARY KEY | Unique identifier |
| page_prefix | text | NOT NULL, UNIQUE | Page identifier |
| page_name | text | NOT NULL | Page display name |
| organization_id | uuid | FOREIGN KEY → organizations.id | Organization reference |
| is_active | boolean | DEFAULT true | Active status |
| created_at | timestamp | DEFAULT NOW() | Creation timestamp |

**Indexes**:
- PRIMARY KEY (id)
- UNIQUE (page_prefix)
- INDEX (organization_id)
- FOREIGN KEY (organization_id)

## Relationships Overview

### Primary Relationships
```mermaid
graph TD
    A[organizations] --> B[contributors]
    A --> C[pages]
    C --> D[agents_tracking]
    C --> E[modal_configurations]
    C --> F[document_stores]
    F --> G[flowise_documents]
    D --> H[agent_modal_assignments]
    E --> H
    C --> H
    B --> D
    B --> E
```

### Foreign Key Relationships
| Table | References | Column | Description |
|-------|------------|--------|-------------|
| agents_tracking | pages | page_id | Page association |
| agents_tracking | contributors | contributor_id | Creator reference |
| modal_configurations | contributors | created_by | Creator reference |
| flowise_documents | document_stores | store_id | Storage reference |
| contributors | organizations | organization_id | Organization membership |
| pages | organizations | organization_id | Organization assignment |
| agent_modal_assignments | agent_names | agent_name_id | Agent category |
| agent_modal_assignments | modal_configurations | modal_configuration_id | Modal reference |
| agent_modal_assignments | pages | page_id | Page reference |

## Indexes and Performance

### Critical Indexes
```sql
-- Performance indexes
CREATE INDEX idx_agents_tracking_page_prefix ON agents_tracking(page_prefix);
CREATE INDEX idx_agents_tracking_organization ON agents_tracking(organization);
CREATE INDEX idx_agents_tracking_active ON agents_tracking(is_active);
CREATE INDEX idx_modal_configurations_page_prefix ON modal_configurations(page_prefix);
CREATE INDEX idx_modal_configurations_active ON modal_configurations(is_active);
CREATE INDEX idx_flowise_documents_store_id ON flowise_documents(store_id);
CREATE INDEX idx_flowise_documents_embedded ON flowise_documents(is_embedded);
CREATE INDEX idx_flowise_documents_created ON flowise_documents(created_at);
CREATE INDEX idx_contributors_org ON contributors(organization_id);
CREATE INDEX idx_contributors_role ON contributors(role);
CREATE INDEX idx_contributors_active ON contributors(is_active);
CREATE INDEX idx_pages_org ON pages(organization_id);
```

### Query Optimization
```sql
-- Common query patterns
-- Get agents by page prefix
SELECT * FROM agents_tracking WHERE page_prefix = '00435' AND is_active = true;

-- Get modals for page
SELECT * FROM modal_configurations WHERE page_prefix = '00435' AND is_active = true;

-- Get documents by store
SELECT * FROM flowise_documents WHERE store_id = 'store-uuid' ORDER BY created_at DESC;

-- Get users by organization
SELECT * FROM contributors WHERE organization_id = 'org-uuid' AND is_active = true;
```

## Schema Maintenance

### Regular Maintenance Tasks

#### 1. Schema Validation
```sql
-- Check foreign key integrity
SELECT
  tc.table_name,
  kcu.column_name,
  ccu.table_name AS foreign_table_name,
  ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
ORDER BY tc.table_name, kcu.column_name;
```

#### 2. Index Analysis
```sql
-- Find missing indexes
SELECT
  schemaname,
  tablename,
  attname,
  n_distinct,
  correlation
FROM pg_stats
WHERE schemaname = 'public'
  AND tablename IN ('agents_tracking', 'modal_configurations', 'flowise_documents')
  AND n_distinct > 100
ORDER BY n_distinct DESC;
```

#### 3. Table Statistics
```sql
-- Get table sizes and row counts
SELECT
  schemaname,
  tablename,
  pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) as size,
  n_live_tup as row_count
FROM pg_stat_user_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### Backup and Recovery

#### 1. Schema Backup
```bash
# Export schema only
pg_dump --schema-only --no-owner --no-privileges database_name > schema_backup.sql

# Export data only
pg_dump --data-only --no-owner --no-privileges database_name > data_backup.sql
```

#### 2. Point-in-Time Recovery
```sql
-- Enable WAL archiving
ALTER SYSTEM SET wal_level = replica;
ALTER SYSTEM SET archive_mode = on;
ALTER SYSTEM SET archive_command = 'cp %p /path/to/archive/%f';
```

### Migration Procedures

#### 1. Schema Changes
```sql
-- Create migration tracking table
CREATE TABLE schema_migrations (
  version integer PRIMARY KEY,
  applied_at timestamp DEFAULT NOW(),
  description text
);

-- Record migration
INSERT INTO schema_migrations (version, description) 
VALUES (1, 'Add organization_id to agents_tracking');
```

#### 2. Data Migration
```sql
-- Example: Add organization_id to existing tables
ALTER TABLE agents_tracking 
ADD COLUMN organization_id uuid REFERENCES organizations(id);

-- Update existing records
UPDATE agents_tracking 
SET organization_id = 'epcm-org-uuid' 
WHERE organization = 'Organisation - EPCM';
```

## Data Validation

### Constraint Validation
```sql
-- Check for orphaned records
SELECT 'agents_tracking' as table_name, COUNT(*) as orphaned_count
FROM agents_tracking a
LEFT JOIN pages p ON a.page_id = p.id
WHERE a.page_id IS NOT NULL AND p.id IS NULL

UNION ALL

SELECT 'flowise_documents' as table_name, COUNT(*) as orphaned_count
FROM flowise_documents fd
LEFT JOIN document_stores ds ON fd.store_id = ds.id
WHERE fd.store_id IS NOT NULL AND ds.id IS NULL;
```

### Data Quality Checks
```sql
-- Check for duplicate agent names
SELECT name, COUNT(*) as count
FROM agent_names
GROUP BY name
HAVING COUNT(*) > 1;

-- Check for invalid page prefixes
SELECT DISTINCT page_prefix
FROM agents_tracking
WHERE page_prefix NOT IN ('00435', '00889', '03010', '00300');
```

## Security Configuration

### Row Level Security (RLS)
```sql
-- Enable RLS on all tables
ALTER TABLE agents_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE modal_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE flowise_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE contributors ENABLE ROW LEVEL SECURITY;
ALTER TABLE pages ENABLE ROW LEVEL SECURITY;

-- Create security policies
CREATE POLICY "Organization isolation" ON agents_tracking
FOR ALL USING (organization = auth.jwt()->>'organization_name');

CREATE POLICY "User access control" ON contributors
FOR SELECT USING (id = auth.jwt()->>'user_id');
```

### Access Control Views
```sql
-- Create secure views
CREATE OR REPLACE VIEW public.agents_view AS
SELECT *
FROM agents_tracking
WHERE organization = auth.jwt()->>'organization_name'
  AND is_active = true;

CREATE OR REPLACE VIEW public.documents_view AS
SELECT fd.*
FROM flowise_documents fd
JOIN document_stores ds ON fd.store_id = ds.id
WHERE ds.organization_id = auth.jwt()->>'organization_id';
```

## Performance Monitoring

### Query Performance
```sql
-- Find slow queries
SELECT
  query,
  calls,
  total_time,
  mean_time,
  rows
FROM pg_stat_statements
WHERE query LIKE '%agents_tracking%' OR query LIKE '%flowise_documents%'
ORDER BY total_time DESC
LIMIT 10;

-- Check index usage
SELECT
  schemaname,
  tablename,
  indexname,
  idx_tup_read,
  idx_tup_fetch
FROM pg_stat_user_indexes
WHERE schemaname = 'public'
ORDER BY idx_tup_fetch DESC;
```

### Connection Monitoring
```sql
-- Active connections
SELECT
  pid,
  usename,
  application_name,
  client_addr,
  state,
  query_start,
  query
FROM pg_stat_activity
WHERE state = 'active'
ORDER BY query_start;
```

## Troubleshooting

### Common Issues
1. **Foreign key violations**: Check referenced records exist
2. **Index bloat**: Monitor and rebuild indexes regularly
3. **Connection limits**: Monitor connection pool usage
4. **Lock contention**: Identify blocking queries

### Debug Queries
```sql
-- Check table locks
SELECT
  blocked_locks.pid AS blocked_pid,
  blocked_activity.usename AS blocked_user,
  blocking_locks.pid AS blocking_pid,
  blocking_activity.usename AS blocking_user,
  blocked_activity.query AS blocked_statement,
  blocking_activity.query AS blocking_statement
FROM pg_catalog.pg_locks blocked_locks
JOIN pg_catalog.pg_activity blocked_activity ON blocked_activity.pid = blocked_locks.pid
JOIN pg_catalog.pg_locks blocking_locks ON blocking_locks.locktype = blocked_locks.locktype
JOIN pg_catalog.pg_activity blocking_activity ON blocking_activity.pid = blocking_locks.pid
WHERE NOT blocked_locks.granted;
```

## Future Schema Enhancements

### Planned Additions
- **Audit tables**: Track all data changes
- **Versioning**: Historical data tracking
- **Soft deletes**: Recoverable deletion
- **Multi-tenant columns**: Enhanced isolation

### Migration Strategy
- **Blue-green deployment**: Zero-downtime migrations
- **Feature flags**: Gradual feature rollout
- **Rollback procedures**: Safe rollback mechanisms
- **Testing environments**: Comprehensive testing setup
