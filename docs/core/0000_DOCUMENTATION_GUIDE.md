# 0000_DOCUMENTATION_GUIDE.md

## Full Directory Structure & Prefix Guide

```
docs/
├── core/ (0000-0999) - Foundational documents
│   ├── 0000_DOCUMENTATION_GUIDE.md
│   ├── automation/ (0090-0099)
│   │   └── 0095_SCRIPT_AUTOMATION.md
│   └── validation/ (0080-0089)
│       └── 0085_QA_PROCESSES.md

├── system/ (0200-0299) - Infrastructure
│   ├── hierarchy/ (0240-0249)
│   │   └── 0240_HIERARCHY_MIGRATION.md
│   └── utilities/ (0250-0259)
│       └── 0250_SHARED_UTILITIES.md

├── database/ (0300-0399) - Data management
│   ├── migrations/ (0350-0359)
│   │   ├── 0350_MANUAL_SQL_MIGRATION.md
│   │   └── 0352_GLOBAL_SHARED_MIGRATION.md
│   └── optimization/ (0360-0369)
│       └── 0365_QUERY_OPTIMIZATION.md

├── modules/ (1000-1999) - Functional components
│   ├── accordion/ (1050-1099)
│   │   └── 1050_ACCORDION_MANAGEMENT.md
│   ├── pages/ (1300-1349)
│   │   └── 1300_00435_CONTRACTS_POST_AWARD.md
│   └── vector-search/ (1350-1399)
│       └── 1355_LANGCHAIN_INTEGRATION.md

├── deployment/ (1100-1199) - Deployment configs
│   ├── multi-tenant/ (1150-1159)
│   │   └── 1155_TENANT_ISOLATION.md
│   └── render/ (1170-1179)
│       └── 1175_RENDER_CONFIG.md

├── api/ (4000-4099) - API documentation
│   └── 4000_REST_API_REFERENCE.md

└── compliance/ (5000-5099) - Security
    └── 5005_DATA_PROTECTION.md
```

### Numbering System

### Category Prefixes (4-digit)
- **First 2 digits**: Main category
  - `00` = Core documentation
  - `02` = System architecture  
  - `03` = Database
  - `10` = Modules
- **Last 2 digits**: Subcategory/Functionality
  - Incremental within category
  - 50-number buffers between major groups

### Page Identifiers
- Preserved in `{CategoryPrefix}_{PageNumber}_` format:
  ```bash
  1300_00435_CONTRACTS_POST_AWARD.md
  └─┬──┘ └─┬──┘
    │      └─ Original page ID (preserved)
    └── Category (1300 = Pages module)
  ```

### Examples
1. Database migration file:
   ```bash
   0352_GLOBAL_TO_SHARED_MIGRATION.md
   └─┬──┘
     └── 03 (Database) 50-59 (Migrations)
   ```
2. Accordion component:
   ```bash
   1050_ACCORDION_MANAGEMENT.md
   └─┬──┘
     └── 10 (Modules) 50-99 (Accordion)
   ```

### Prefix Structure Rules

1. **Core (0000-0999)**
   - First 2 digits: `00`
   - Last 2 digits: Subcategory code
   - Example: `0085_QA_PROCESSES.md` = QA processes documentation

2. **Modules (1000-1999)**
   - First 2 digits: `10` for base components
   - Next 2 digits: Component type
     - `50-99`: Accordion system
     - `00-49`: Pages (preserves original IDs)
   - Example: `1300_00435_...` = Page docs for ID 00435

3. **Database (0300-0399)**
   - First digit: `3` for decade grouping
   - Second digit: Subsystem type
     - `5`: Migrations
     - `6`: Optimization
   - Example: `0352_...` = 3rd decade, migrations category

4. **Special Cases**
   - API docs: 4000-4099 range for easy recall
   - Compliance: 5000-5099 for security standards

## Numbering System

### Category Prefixes (4-digit)
- **First 2 digits**: Main category
  - `00` = Core documentation
  - `02` = System architecture  
  - `03` = Database
  - `10` = Modules
- **Last 2 digits**: Subcategory/Functionality
  - Incremental within category
  - 50-number buffers between major groups

### Page Identifiers
- Preserved in `{CategoryPrefix}_{PageNumber}_` format:
  ```bash
  1300_00435_CONTRACTS_POST_AWARD.md
  └─┬──┘ └─┬──┘
    │      └─ Original page ID (preserved)
    └── Category (1300 = Pages module)
  ```

### Examples
1. Database migration file:
   ```bash
   0352_GLOBAL_TO_SHARED_MIGRATION.md
   └─┬──┘
     └── 03 (Database) 50-59 (Migrations)
   ```
2. Accordion component:
   ```bash
   1050_ACCORDION_MANAGEMENT.md
   └─┬──┘
     └── 10 (Modules) 50-99 (Accordion)
   ```
├── system/             # Architecture and infrastructure (0200-0299)
│   ├── hierarchy/      # Organizational hierarchy
│   └── utilities/      # Shared utilities
├── database/           # Database systems (0300-0399)
│   ├── migrations/     # Schema migration guides
│   └── supabase/       # Supabase integrations
├── modules/            # Components and features (1000-1999)
│   ├── vector-search/  # AI search components
│   │   ├── embeddings/ # Document embedding systems
│   │   ├── flowise/    # Flowise integrations
│   │   └── langchain/  # Langchain implementations
│   ├── pages/          # Page implementations
│   └── components/     # Reusable components
├── deployment/         # Deployment strategies
│   ├── multi-tenant/   # Multi-tenant setups
│   └── render/         # Render-specific configs
├── processes/          # Workflow documentation
├── api/                # API references
└── compliance/         # Security and compliance docs
```

## Implementation Requirements
- Use 4-digit prefixes matching functionality
- Maintain version history in headers
- Include audit checklists
- Store related assets in category directories

## Maintenance
- Monthly reviews required
- Automatic validation via:
```bash
node scripts/documentation-audit/status-checker.js
