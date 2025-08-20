# Discipline-Document Type Path Management System

## Overview
This system extends the Document Storage Path Generator to support storing and retrieving different paths for each discipline and document type combination. It provides a comprehensive solution for managing document storage paths based on discipline-document type mappings.

## Features

### 1. Discipline-Document Type Specific Paths
- **Granular Path Management**: Store unique paths for each discipline-document type combination
- **Organisation-Level Storage**: All paths are stored per organisation with user ownership
- **Real-time Updates**: Changes are immediately reflected across the system

### 2. Database Structure
**Table**: `discipline_document_paths`
- `id`: UUID primary key
- `organisation_id`: Links to organisations
- `discipline_id`: References disciplines table
- `document_type_id`: References document_types_by_discipline table
- `path_configuration`: JSON array of path components
- `path_template`: Generated path string
- `is_active`: Boolean flag for active paths
- `is_default`: Default path flag
- `created_by`: User who created the path
- `created_at`, `updated_at`: Timestamps

### 3. API Endpoints

#### GET Endpoints
- `/api/discipline-document-paths` - Get all paths for organisation
- `/api/discipline-document-paths/discipline/:disciplineId` - Get paths by discipline
- `/api/discipline-document-paths/discipline/:disciplineId/document-type/:documentTypeId` - Get specific path
- `/api/discipline-document-paths/grouped` - Get paths grouped by discipline

#### POST/PUT/DELETE Endpoints
- `POST /api/discipline-document-paths` - Create new path
- `PUT /api/discipline-document-paths/:id` - Update existing path
- `DELETE /api/discipline-document-paths/:id` - Delete path

### 4. Frontend Components

#### DisciplineDocumentPathManager
- **Discipline Selection**: Dropdown with all available disciplines
- **Document Type Selection**: Dynamic dropdown based on selected discipline
- **Path Overview**: Grid view showing all configured paths grouped by discipline
- **Quick Selection**: One-click loading of existing paths

#### EnhancedPathGenerationPage
- **Dual View Mode**: Toggle between Path Builder and Discipline-Document Manager
- **Discipline Integration**: Select discipline and document type before building paths
- **Save Integration**: Direct saving to discipline-document combinations
- **Real-time Loading**: Load existing paths into the builder

### 5. Security Features
- **Row Level Security (RLS)**: Users can only access paths in their organisation
- **User Ownership**: Users can only modify paths they created
- **Organisation Isolation**: Complete separation between organisations

## Usage Instructions

### Creating Discipline-Document Paths
1. **Navigate to Path Generator**: Go to Document Storage Path Generator
2. **Select View Mode**: Choose "Discipline-Document Manager" or "Path Builder"
3. **Select Discipline**: Choose from available disciplines
4. **Select Document Type**: Choose from document types for the selected discipline
5. **Build Path**: Use drag-and-drop interface to build your path
6. **Save Path**: Click "Save to [Discipline] - [Document Type]"

### Managing Existing Paths
1. **View All Paths**: Use the Discipline-Document Manager view
2. **Browse by Discipline**: See all document types and their paths per discipline
3. **Load Existing**: Click "Select" to load any existing path into the builder
4. **Update Path**: Modify the path and save again to update
5. **Delete Path**: Use the delete functionality in the manager

### Path Structure Examples
```
Civil Engineering - Drawings:
"projects/{project-name}/civil/drawings/{discipline-code}-{document-type}-{revision}"

Structural Engineering - Reports:
"projects/{project-name}/structural/reports/{year}/{month}/{document-number}"

Electrical Engineering - Specifications:
"projects/{project-name}/electrical/specs/{discipline-code}-{document-type}-{version}"
```

## Database Setup

### 1. Create Table
```sql
-- Run the create-discipline-document-paths-table.sql file
-- This creates the table with proper indexes and RLS policies
```

### 2. Enable RLS
```sql
-- RLS policies are included in the table creation script
-- They ensure users can only access their organisation's data
```

### 3. Test Data Population
```sql
-- Insert sample data for testing
INSERT INTO discipline_document_paths (
  organisation_id,
  discipline_id,
  document_type_id,
  path_configuration,
  path_template,
  created_by
) VALUES (
  'your-org-id',
  'civil-discipline-id',
  'drawings-doc-type-id',
  '[{"type":"project-name","config":{}}]',
  'projects/{project-name}/civil/drawings'
);
```

## Files Created/Modified

### Backend
- `sql/create-discipline-document-paths-table.sql` - Database table creation
- `server/src/routes/discipline-document-paths-routes.js` - API endpoints
- `server/app.js` - Route registration

### Frontend
- `client/src/pages/00900-document-control/processes/path-generation/components/DisciplineDocumentPathManager.js` - New manager component
- `client/src/pages/00900-document-control/processes/path-generation/components/EnhancedPathGenerationPage.js` - Updated with dual view mode
- `client/src/pages/00900-document-control/processes/path-generation/css/00900-path-generation-enhanced.css` - New styles

## Testing

### 1. Database Testing
```bash
# Run the table creation
psql -f sql/create-discipline-document-paths-table.sql

# Verify table exists
\d discipline_document_paths
```

### 2. API Testing
```bash
# Test endpoints
curl -X GET http://localhost:3003/api/discipline-document-paths
curl -X GET http://localhost:3003/api/discipline-document-paths/grouped
```

### 3. Frontend Testing
- Navigate to Document Storage Path Generator
- Test both view modes
- Create paths for different discipline-document combinations
- Verify persistence across sessions

## Integration Points

### 1. Document Upload Process
- When uploading documents, the system can automatically determine the correct path based on discipline and document type
- Path templates can be used to generate dynamic paths with actual values

### 2. Document Management
- Document listings can be filtered by discipline and document type
- Path validation ensures documents are stored in correct locations

### 3. User Workflows
- Users can pre-configure paths for their common document types
- New team members can quickly adopt existing path structures

## Future Enhancements

### 1. Path Templates
- Pre-built templates for common industry standards
- Template sharing between organisations

### 2. Validation Rules
- Path validation against naming conventions
- Automatic path correction suggestions

### 3. Bulk Operations
- Import/export path configurations
- Bulk updates across multiple discipline-document combinations

### 4. Analytics
- Usage statistics by discipline and document type
- Path optimisation recommendations

## Troubleshooting

### Common Issues
1. **Disciplines not loading**: Check if disciplines table has data
2. **Document types not showing**: Verify document_types_by_discipline table has entries
3. **Paths not saving**: Check RLS policies and user permissions
4. **API errors**: Verify organisation_id is correctly set for the user

### Debug Commands
```javascript
// Check loaded disciplines
console.log(await fetch('/api/disciplines').then(r => r.json()))

// Check document types for discipline
console.log(await fetch('/api/document-types-by-discipline').then(r => r.json()))

// Check existing paths
console.log(await fetch('/api/discipline-document-paths/grouped').then(r => r.json()))
```

This system provides a complete solution for managing document storage paths based on discipline and document type combinations, ensuring consistent and organised document storage across your organisation.
