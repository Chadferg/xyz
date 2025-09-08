# Governance Template Creation - Filtering and Organization System

## Overview

The Governance Template Creation page implements a sophisticated filtering system that allows users to organize and access document templates based on organizational structure, disciplines, and categories. This document provides a comprehensive overview of how the filtering system works.

## Core Components

### 1. Organizational Structure

The system is built around a multi-layered organizational structure:
- **Organizations**: Top-level entities (e.g., EPCM Organization, Judicial Organization)
- **Disciplines**: Functional areas within organizations (e.g., Contracts, Design, Finance)
- **Categories**: Template types within disciplines (e.g., Forms, Policies, Reports)

### 2. Data Flow Architecture

```
Database (Supabase) → API Endpoints → Frontend Components → UI Filters
```

## API Integration

### Disciplines API (`/api/disciplines`)

The disciplines are fetched from the backend API which provides organization-aware filtering. The discipline dropdown data is obtained through a multi-step process:

1. **Organization Context Detection**: The system first determines the active organization context
2. **API Request**: Makes a request to the disciplines API with organization filtering
3. **Data Processing**: Processes the returned discipline data for dropdown display
4. **Fallback Handling**: Provides mock data if API requests fail

```javascript
// Fetch disciplines with organization filtering
const apiUrl = `/api/disciplines${organizationId ? `?organization_id=${organizationId}` : ""}`;
const response = await fetch(apiUrl);
const disciplines = await response.json();
```

The API returns discipline objects with the following structure:
```json
{
  "id": "unique-identifier",
  "name": "Display Name",
  "code": "00400",
  "slug": "contracts-post-award",
  "organization_id": "org-uuid",
  "organization_name": "Organisations - EPCM"
}
```

### Organization Configuration

The system uses organization configuration to determine the active context:

```javascript
import organizationConfig from "../../../common/js/config/00200-organization-config.js";

let organizationId = null;
let activeOrganizations = organizationConfig.getActiveOrganization();

if (activeOrganizations && activeOrganizations.length > 0) {
  organizationId = activeOrganizations[0].organization_id;
}
```

### Discipline Data Acquisition Process

The discipline dropdown information is obtained through a comprehensive data acquisition process:

#### 1. Initial Loading
When the Template Creation page loads, the `loadDisciplines` function is called to populate the discipline dropdown:

```javascript
const loadDisciplines = useCallback(async () => {
  try {
    console.log("[TemplateCreation] Fetching disciplines from SUPABASE disciplines table...");

    // Get active organization context for filtering
    let organizationId = null;
    let activeOrganizations = organizationConfig.getActiveOrganization();

    // Set default organization to "EPCM Organization" if none is active
    if (!activeOrganizations || activeOrganizations.length === 0) {
      console.log("[TemplateCreation] No active organization found, setting default to 'EPCM Organization'");
      const defaultOrgSet = organizationConfig.setActiveOrganization("EPCM Organization");
      if (defaultOrgSet) {
        activeOrganizations = organizationConfig.getActiveOrganization();
      }
    }

    if (activeOrganizations && activeOrganizations.length > 0) {
      organizationId = activeOrganizations[0].organization_id;
      console.log("[TemplateCreation] Filtering disciplines by active organization:", {
        organizationId: `${organizationId.substring(0, 8)}...`,
        organizationName: activeOrganizations[0].organization_name || 'Unknown'
      });
    } else {
      console.log("[TemplateCreation] No organization context found - fetching all active disciplines");
    }

    // Create API URL with organization filtering
    const apiUrl = `/api/disciplines${organizationId ? `?organization_id=${organizationId}` : ""}`;
    console.log("[TemplateCreation] API URL:", apiUrl);

    // Fetch from the disciplines API endpoint with organization filtering
    const response = await fetch(apiUrl);
    console.log("[TemplateCreation] API Response Status:", response.status, response.statusText);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("[TemplateCreation] API Error Response:", errorText);
      throw new Error(
        `API request failed: ${response.status} ${response.statusText} - ${errorText}`
      );
    }

    const data = await response.json();
    console.log("[TemplateCreation] API Response Data:", {
      dataType: Array.isArray(data) ? 'array' : typeof data,
      dataLength: Array.isArray(data) ? data.length : 'N/A',
      firstItem: data && Array.isArray(data) && data.length > 0 ? data[0] : null,
      totalItems: Array.isArray(data) ? data.length : 0
    });

    // Validate data structure and provide clear logging
    if (!Array.isArray(data)) {
      console.warn("[TemplateCreation] API returned non-array data:", data);
      throw new Error("API did not return expected array format for disciplines");
    }

    console.log(`[TemplateCreation] Successfully loaded ${data.length} disciplines from API`);

    if (data.length > 0) {
      console.log("[TemplateCreation] Sample discipline:", JSON.stringify(data[0], null, 2));
      console.log("[TemplateCreation] Available fields:", Object.keys(data[0]).join(', '));
    }

    // Set the disciplines directly from API response
    setDisciplines(data);

  } catch (err) {
    console.error("[TemplateCreation] Error loading disciplines from API:", {
      message: err.message,
      stack: err.stack,
      apiUrl: err.apiUrl || 'N/A',
      responseStatus: err.responseStatus || 'N/A'
    });

    // Use mock data as fallback
    console.warn("[TemplateCreation] Using mock disciplines data as fallback");
    const mockDisciplines = [
      { id: "construction", name: "Construction", code: "00300", category: "engineering", organization_id: null, is_active: true },
      { id: "contracts", name: "Contracts", code: "00400", category: "management", organization_id: null, is_active: true },
      { id: "design", name: "Design", code: "00800", category: "engineering", organization_id: null, is_active: true },
      { id: "finance", name: "Finance", code: "01200", category: "business", organization_id: null, is_active: true },
      { id: "governance", name: "Governance", code: "01300", category: "management", organization_id: null, is_active: true },
      { id: "hr", name: "Human Resources", code: "01500", category: "business", organization_id: null, is_active: true },
      { id: "logistics", name: "Logistics", code: "01700", category: "operations", organization_id: null, is_active: true },
      { id: "operations", name: "Operations", code: "01800", category: "operations", organization_id: null, is_active: true },
      { id: "procurement", name: "Procurement", code: "01900", category: "business", organization_id: null, is_active: true },
      { id: "safety", name: "Safety", code: "02400", category: "compliance", organization_id: null, is_active: true }
    ];

    console.log("[TemplateCreation] Setting mock disciplines:", mockDisciplines.length, "items");
    setDisciplines(mockDisciplines);
  }
}, []);
```

#### 2. Backend API Implementation

The `/api/disciplines` endpoint is implemented in `server/src/controllers/disciplines-controller.js` and provides:

- **Organization-based filtering**: Returns disciplines specific to the active organization
- **Caching mechanism**: Implements intelligent caching for performance optimization
- **Data validation**: Ensures consistent data structure and handles edge cases
- **Error handling**: Provides graceful fallbacks when database queries fail

#### 3. Data Source Hierarchy

The discipline data flows through the following sources (in order of preference):

1. **Primary Source**: `disciplines` database table via `/api/disciplines` endpoint
2. **Fallback Source**: `pages` database table (legacy support)
3. **Development Source**: Mock data for local development

#### 4. Discipline Dropdown Population

The discipline dropdown is populated using the `disciplines` state array:

```javascript
<Form.Select
  value={selectedDiscipline}
  onChange={(e) => setSelectedDiscipline(e.target.value)}
  className="discipline-select"
>
  <option value="all">All Disciplines</option>
  {disciplines.map((discipline) => (
    <option key={discipline.id} value={discipline.id}>
      {discipline.name}
    </option>
  ))}
</Form.Select>
```

Each discipline option displays:
- **Value**: The discipline's unique `id` for internal tracking

## Proposed UI Design Improvements

### Issue: Categories Tab Filtering Logic

The current Categories tab displays `filteredCategories` (filtered by discipline) but lacks its own category-specific filtering within the tab. Users cannot select a category and see only its templates from within the Categories tab.

#### Recommended Solution: Contextual Filter Placement

**Option 1: Tab-Specific Filter Pattern**
- Move discipline filters global (above tabs)
- Add category selection filter WITHIN the Categories tab itself
- Template search/filtering remains global (above tabs)
- Each tab gets its own contextual filters

**Option 2: Integrated Filter Bar**
- Global discipline filter affects all dropdowns that follow
- Categories dropdown shows discipline-filtered options
- Selected category filter persists across all tabs
- Categories tab shows templates filtered by selected category (if any)

**Option 3: Tab-Aware Filter Design**
- Discipline filters at top (affects all)
- Category selection moves INTO the Categories tab
- When in Categories tab: category filter becomes active for template viewing
- When in Templates tab: category filter works as dropdown for template filtering

### Recommended Implementation: Option 2

This approach provides the best UX because:

- **Consistency**: All global filters work the same across tabs
- **Intuitive**: Users expect discipline selection to filter categories
- **Flexible**: Categories tab can still show category-specific templates
- **Clean**: Follows common filtering patterns (Global → Contextual → Detail)

## Filtering Logic

### 1. Discipline-Based Filtering

The system provides a dropdown to select disciplines:

```javascript
<Form.Select
  value={selectedDiscipline}
  onChange={(e) => setSelectedDiscipline(e.target.value)}
>
  <option value="all">All Disciplines</option>
  {disciplines.map((discipline) => (
    <option key={discipline.id} value={discipline.id}>
      {discipline.name}
    </option>
  ))}
</Form.Select>
```

### 2. Category-Based Filtering

Categories are filtered based on the selected discipline using a mapping system:

```javascript
const pageNameCategoryMap = {
  "contracts-post-award": ["contracts", "forms", "reports", "approvals"],
  "electrical-engineering": ["forms", "reports", "policies", "procedures", "checklists"],
  "mechanical-engineering": ["forms", "reports", "policies", "procedures", "checklists"],
  "civil-engineering": ["forms", "reports", "policies", "procedures", "checklists"],
  "process-engineering": ["forms", "reports", "policies", "procedures", "checklists"],
  "structural-engineering": ["forms", "reports", "policies", "procedures", "checklists"],
  "architectural": ["forms", "reports", "policies", "procedures", "checklists"],
  "project-management": ["forms", "reports", "policies", "procedures", "approvals"],
  "construction-management": ["forms", "reports", "policies", "procedures", "approvals"],
  "quality-assurance": ["forms", "reports", "policies", "procedures", "checklists"],
  "health-and-safety": ["forms", "reports", "policies", "procedures", "checklists"],
  "environmental": ["forms", "reports", "policies", "procedures", "compliance"],
  "information-technology": ["forms", "reports", "policies", "procedures"],
  "it-communications": ["forms", "reports", "policies", "procedures"],
  "logistics": ["forms", "reports", "policies", "procedures"],
  "procurement": ["contracts", "forms", "reports", "policies", "procedures"],
  "finance": ["forms", "reports", "policies", "procedures"],
  "human-resources": ["forms", "reports", "policies", "procedures"],
  "legal": ["contracts", "forms", "reports", "policies", "legal"],
  "risk-management": ["forms", "reports", "policies", "procedures"],
  "operations": ["forms", "reports", "policies", "procedures"],
  "supply-chain": ["forms", "reports", "policies", "procedures"],
  "scheduling": ["forms", "reports", "policies", "procedures"],
  "document-control": ["forms", "reports", "policies", "procedures"],
  "commercial": ["contracts", "forms", "reports", "policies"],
  "construction": ["forms", "reports", "policies", "procedures"]
};

const filteredCategories = useMemo(() => {
  if (selectedDiscipline === "all" || !selectedDiscipline) {
    return categories;
  }

  const discipline = disciplines.find((d) => d.id === selectedDiscipline);
  if (!discipline) {
    return categories;
  }

  const relevantCategoryIds = pageNameCategoryMap[discipline.slug] || ["forms", "reports", "policies"];
  
  return categories.filter(
    (category) =>
      relevantCategoryIds.includes(category.id) ||
      relevantCategoryIds.includes(category.name.toLowerCase())
  );
}, [categories, selectedDiscipline, disciplines]);
```

### 3. Template Filtering

Templates are filtered based on search terms, selected discipline, and selected category:

```javascript
const filteredTemplates = useMemo(() => {
  return templates.filter((template) => {
    const matchesSearch =
      template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || template.category === selectedCategory;
    const matchesDiscipline =
      selectedDiscipline === "all" ||
      template.discipline === selectedDiscipline;
    return matchesSearch && matchesCategory && matchesDiscipline;
  });
}, [templates, searchTerm, selectedCategory, selectedDiscipline]);
```

## PDF Processing Integration

The system includes advanced PDF processing capabilities with organization-aware categorization:

### Organization & Discipline Selection

```javascript
<OrganizationDisciplineSelector
  show={showOrgDisciplineSelector}
  onHide={() => setShowOrgDisciplineSelector(false)}
  onSelectionComplete={(selection, selectionDetails) => {
    setSelectedOrganizations(selection.organizations || []);
    setSelectedDisciplines(selection.disciplines || []);
    setSelectedSectors(selection.sectors || []);
    setSelectionMetadata(selectionDetails);
  }}
/>
```

### Processing Workflow

1. **File Upload**: Users upload PDF files through drag-and-drop or file selection
2. **Organization Selection**: Users select relevant organizations, disciplines, and sectors
3. **Processing**: PDF forms are extracted and converted to HTML templates
4. **Categorization**: Generated forms are automatically categorized based on selections

## Data Models

### Discipline Model

```javascript
{
  id: string,           // Unique identifier
  name: string,         // Display name
  code: string,         // Page prefix (e.g., "00400")
  slug: string,         // URL-friendly identifier
  organization_id: string, // Organization UUID
  organization_name: string, // Organization display name
  sector_id: string,    // Sector identifier
  sector_name: string,  // Sector display name
  is_active: boolean    // Active status
}
```

### Category Model

```javascript
{
  id: string,           // Unique identifier
  name: string,         // Display name
  description: string,  // Category description
  count: number,        // Number of templates in category
  color: string         // Display color
}
```

### Template Model

```javascript
{
  id: string,           // Unique identifier
  name: string,         // Template name
  description: string,  // Template description
  category: string,     // Category ID
  discipline: string,   // Discipline ID
  status: string,       // Template status (active/draft)
  usage_count: number,  // Number of times used
  created_at: string,   // Creation timestamp
  updated_at: string    // Last update timestamp
}
```

## Implementation Details

### Discipline Loading

The disciplines are loaded when the component mounts:

```javascript
const loadDisciplines = useCallback(async () => {
  try {
    let organizationId = null;
    let activeOrganizations = organizationConfig.getActiveOrganization();

    if (!activeOrganizations || activeOrganizations.length === 0) {
      const defaultOrgSet = organizationConfig.setActiveOrganization("EPCM Organization");
      if (defaultOrgSet) {
        activeOrganizations = organizationConfig.getActiveOrganization();
      }
    }

    if (activeOrganizations && activeOrganizations.length > 0) {
      organizationId = activeOrganizations[0].organization_id;
    }

    const apiUrl = `/api/disciplines${organizationId ? `?organization_id=${organizationId}` : ""}`;
    const response = await fetch(apiUrl);
    
    if (!response.ok) {
      throw new Error(`API request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    setDisciplines(data);
  } catch (err) {
    console.error("Error loading disciplines:", err);
    // Use mock data as fallback
    const mockDisciplines = [
      { id: "construction", name: "Construction", code: "00300", category: "engineering", organization_id: null, is_active: true },
      { id: "contracts", name: "Contracts", code: "00400", category: "management", organization_id: null, is_active: true },
      // ... more mock disciplines
    ];
    setDisciplines(mockDisciplines);
  }
}, []);
```

### Category Loading

Categories are loaded with actual counts based on templates:

```javascript
const loadCategories = useCallback(async () => {
  try {
    const supabase = getSupabase();
    if (!supabase) {
      setCategories([]);
      return;
    }

    // Load templates to calculate actual counts
    const { data: templatesData } = await supabase
      .from("governance_document_templates")
      .select("category");

    // Load categories from database
    const { data, error } = await supabase
      .from("template_categories")
      .select("*");

    if (!error) {
      // Calculate actual counts based on templates
      const categoryCounts = {};
      if (templatesData) {
        templatesData.forEach((template) => {
          if (template.category) {
            categoryCounts[template.category] =
              (categoryCounts[template.category] || 0) + 1;
          }
        });
      }

      // Update categories with actual counts
      const updatedCategories = data.map((category) => ({
        ...category,
        count: categoryCounts[category.id] || category.count || 0,
      }));

      setCategories(updatedCategories);
    }
  } catch (err) {
    console.error("Error loading categories:", err);
    setCategories([]);
  }
}, []);
```

## Best Practices

### 1. Performance Optimization

- Uses `useMemo` for filtered data to prevent unnecessary recalculations
- Implements proper error handling with fallback mock data
- Uses `useCallback` for data loading functions to prevent recreation

### 2. User Experience

- Provides clear visual feedback during loading states
- Shows meaningful error messages when data loading fails
- Implements search functionality for quick template finding
- Uses organization-aware filtering to show relevant data

### 3. Data Consistency

- Maintains synchronization between UI filters and displayed data
- Uses proper state management for filter selections
- Implements proper cleanup in useEffect hooks

## Troubleshooting

### Common Issues

1. **No disciplines loading**: Check API endpoint availability and organization configuration
2. **Organization context not working**: Verify that the active organization is correctly set in the user session
3. **Categories not filtering correctly**: Ensure the page name category mapping is up-to-date and matches the discipline slugs
4. **API returning all organizations**: The API filter may not be applied - check the query parameters and backend filtering logic
5. **Mock data falling back inappropriately**: API request failed - check network connectivity and server status

### Debugging Steps

To debug filtering issues:

1. **Check Console Logs**: Enable detailed logging by setting `console.log` in the `loadDisciplines` function
2. **Verify API Endpoint**: Test the `/api/disciplines?organization_id=<id>` endpoint directly
3. **Inspect Organization Config**: Ensure `00200-organization-config.js` returns the correct organization data
4. **Test Direct Database Queries**: Compare results with direct Supabase queries vs API calls
5. **Check Network Requests**: Use browser developer tools to monitor API request/response cycles<|control474|>
