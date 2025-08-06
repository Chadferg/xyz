# Dropdown Management

## Overview

The application uses a relational structure to manage dropdown options, with three main components:

1. Relational data (companies, projects, contractors, contracts)
2. Static options (customized table for app-wide options, dropdown_options for modal-specific options)
3. Selection persistence (dropdown_selections for tracking user's last selections)

## Modal IDs and Field Labels

### Modal ID Format

Modal IDs must follow the format: `A-{section}-{subsection}-modal-{type}`
Example: `A-2700-02-001-modal-upsert-files`

This format is critical for:

- Database operations (dropdown_options table)
- Selection persistence
- Modal-specific configurations

### Field Labels

Each dropdown option requires a field_label that:

- Describes the field's purpose in the UI
- Must be included in database operations
- Helps maintain consistency across modals

Example:

```sql
INSERT INTO dropdown_options (modal_id, type, value, field_label) VALUES
('A-2700-02-001-modal-upsert-files', 'file_types', 'Safety Report', 'File Type');
```

## Relational Structure

### Companies → Projects → Contractors → Contracts

```
Companies
└── Projects (filtered by company)
    └── Contractors (filtered by project)
        └── Contracts (filtered by contractor and project)
```

### Tables and Relationships

1. `companies`
   - Primary table for all companies
   - Referenced by projects table

2. `projects`
   - Linked to companies via company_id
   - Contains project_type from app-wide options
   - Referenced by contractors table

3. `contractors`
   - Linked to projects via project_id
   - Referenced by contracts table

4. `contracts`
   - Linked to contractors via contractor_id
   - Linked to projects via project_id
   - Contains contract_type from app-wide options

## Selection Persistence

The `dropdown_selections` table tracks the last selected value for each dropdown per user:

```sql
CREATE TABLE public.dropdown_selections (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL,
    modal_id VARCHAR(100) NOT NULL,
    dropdown_type VARCHAR(100) NOT NULL,
    selected_value INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, modal_id, dropdown_type)
);
```

### How Selection Persistence Works

1. When a user selects a value in any dropdown:
   - The selection is saved in dropdown_selections
   - If an entry exists, it's updated
   - If no entry exists, a new one is created

2. When a modal opens:
   - The system checks dropdown_selections for the user
   - Pre-selects the last used values in each dropdown
   - Maintains the relational filtering based on these selections

3. Selection Types:
   - Company selections
   - Project selections (filtered by company)
   - Contractor selections (filtered by project)
   - Contract selections (filtered by contractor and project)

## Dropdown Filtering

Dropdowns should be filtered based on the hierarchy and last selections:

1. Company Selection:
   - Shows all available companies
   - Pre-selects last used company
   - When selected, filters available projects

2. Project Selection:
   - Only shows projects for selected company
   - Pre-selects last used project for this company
   - When selected, filters available contractors

3. Contractor Selection:
   - Only shows contractors for selected project
   - Pre-selects last used contractor for this project
   - When selected, filters available contracts

4. Contract Selection:
   - Only shows contracts for selected contractor within the project
   - Pre-selects last used contract for this contractor

## App-Wide Options

Static options stored in the `customized` table:

- Vector store categories
- Contract types
- Project types

These options are available across all modals and represent core application data.

## Modal-Specific Options

Modal-specific options stored in the `dropdown_options` table, with references to relational data:

### Files Upload Modal (A-2700-02-001-modal-upsert-files)

- File Types (Safety Report, Risk Assessment, etc.)
- Managed through UI with Add/Edit/Delete functionality
- Requires field_label: "File Type"
- Operations:
  - Add: Inserts new file type with required field_label
  - Edit: Updates existing file type value
  - Delete: Removes file type entry
- Triggers dropdown refresh after changes

### Text Upload Modal (A-2700-02-002-modal-upsert-text)

- Text Types:
  - Safety Procedure
  - Safety Manual
  - Method Statement
  - Inspection Report
  - Safety Meeting Minutes
  - Training Document
  - Risk Assessment
  - Safety Report
  - Audit Report
  - Incident Report
- Can be filtered by company_id, project_id, contractor_id
- Requires field_label: "Text Type"
- Operations:
  - Add: Inserts new text type with required field_label
  - Edit: Updates existing text type value
  - Delete: Removes text type entry
- Supports hierarchical filtering based on company/project/contractor
- Triggers dropdown refresh after changes
- Maintains selection persistence across sessions

### Method Statements Modal (A-2700-03-002)

- Method Statement Types
- Filtered based on selected company/project/contractor

### Risk Assessment Modal (A-2700-03-003)

- Risk Assessment Types
- Filtered based on selected company/project/contractor

## Dropdown Refresh Mechanism

After any changes to dropdown options:

1. Call refreshDropdowns() method to update dropdown contents
2. Trigger 'A-2700-dropdowns-updated' event for UI updates
3. Handle any necessary UI state updates

Example:

```javascript
// After database operation
await this.refreshDropdowns();
$(document).trigger('A-2700-dropdowns-updated');
```

## Database Structure

### Relational Tables

#### companies

- `id`: Primary key
- `name`: Company name
- `created_at`, `updated_at`: Timestamps

#### projects

- `id`: Primary key
- `company_id`: Foreign key to companies
- `name`: Project name
- `project_type`: From app-wide options
- `created_at`, `updated_at`: Timestamps

#### contractors

- `id`: Primary key
- `project_id`: Foreign key to projects
- `name`: Contractor name
- `created_at`, `updated_at`: Timestamps

#### contracts

- `id`: Primary key
- `contractor_id`: Foreign key to contractors
- `project_id`: Foreign key to projects
- `contract_number`: Unique identifier
- `contract_type`: From app-wide options
- `created_at`, `updated_at`: Timestamps

#### dropdown_selections

- `id`: Primary key
- `user_id`: Reference to auth.users
- `modal_id`: Modal identifier
- `dropdown_type`: Type of dropdown
- `selected_value`: ID of selected option
- `created_at`, `updated_at`: Timestamps

### Static Options Tables

#### customized

- `dropdown_id`: Unique identifier
- `options`: JSON array of options
- `created_at`, `updated_at`: Timestamps

#### dropdown_options

- `modal_id`: Modal identifier (format: A-{section}-{subsection}-modal-{type})
- `type`: Option type
- `value`: Option value
- `company_id`, `project_id`, `contractor_id`: Optional relations
- `field_label`: UI label (required)
- `created_at`, `updated_at`: Timestamps

## Best Practices

1. Always filter dropdowns based on the hierarchy:
   - Company → Project → Contractor → Contract

2. Use the customized table for:
   - App-wide static options
   - Options that don't need relational filtering

3. Use the dropdown_options table for:
   - Modal-specific options
   - Options that need relational filtering

4. Handle selection persistence:
   - Save selections when user changes dropdown value
   - Load and apply last selections when modal opens
   - Clear selections when explicitly requested

5. Modal ID and Field Labels:
   - Follow the modal ID format strictly
   - Always include field_label in dropdown_options operations
   - Use consistent field labels across similar fields

6. Dropdown Updates:
   - Always refresh dropdowns after database changes
   - Trigger update events for UI consistency
   - Handle loading states during updates

## Performance

The following indexes are maintained:

- `idx_projects_company`
- `idx_contractors_project`
- `idx_contracts_contractor`
- `idx_contracts_project`
- `idx_dropdown_options_type`
- `idx_dropdown_options_modal`
- `idx_dropdown_options_company`
- `idx_dropdown_options_project`
- `idx_customized_dropdown`
- `idx_dropdown_selections_user`
- `idx_dropdown_selections_modal`
- `idx_dropdown_selections_type`
