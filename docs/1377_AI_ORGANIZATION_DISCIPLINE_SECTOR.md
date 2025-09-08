# 1377 - AI Organization & Discipline Selection System

## Status
- [x] **Production Ready** (September 2025)
- [x] **Fully Integrated** with Template Creation
- [x] **Modal Interface** Complete with Validation
- [x] **Checkbox Selection** Enhanced UX
- [x] **State Management** Intelligent

## Version History
- v2.0 (Sept 2025): Production integration complete
- v1.5 (Sept 2025): UI/UX enhancements with loading states
- v1.0 (Aug 2025): Initial organization discipline selector

## Overview

Intelligent organization, discipline, and sector selection system that enables proper categorization of PDF-processed forms for access control, filtering, and compliance purposes within the AI-powered document processing workflow.

### Key Features

🏢 **Multi-Organization Support**
- EPCM Organization categorization
- Construction Department classification
- Finance & Legal department support

📋 **Industry Discipline Mapping**
- Contracts (00435) - Contract documentation
- Finance (01200) - Financial documents
- Construction (00300) - Construction documentation
- Director (00882) - Director duties and responsibilities
- Landscaping (03000) - Landscape and garden services
- Commerce (01400) - Commercial operations
- Quantity Surveying (02025) - Quantity surveying services

🎯 **Sector Classification**
- EPCM (Engineering Procurement Construction Management)
- Construction Services (core construction work)
- Finance & Commercial (financial management)
- Judicial Services (legal and judicial services)

## Architecture Overview

### Core Component Structure

#### OrganizationDisciplineSelector Component
```javascript
const OrganizationDisciplineSelector = ({
  show,
  onHide,
  onSelectionComplete,
  initialSelection
}) => {
  // Multi-organization categorization
  // Discipline-based classification
  // Sector and validation integration
};
```

### State Management

```javascript
// Selection state structure
const selectionState = {
  organizations: ['90cd635a-380f-4586-a3b7-a09103b6df94'],
  disciplines: ['00435', '01200'],
  sectors: ['epcm', 'construction'],
  validationStatus: {
    organizations: true,
    disciplines: true,
    sectors: false // Optional
  }
};
```

### Data Integration

```javascript
// Organization data structure
const organizations = [
  {
    id: '90cd635a-380f-4586-a3b7-a09103b6df94',
    name: 'EPCM Organization',
    description: 'Engineering Procurement Construction Management',
    isActive: true
  },
  {
    id: 'construction-org',
    name: 'Construction Department',
    description: 'Core construction operations',
    isActive: true
  },
  {
    id: 'finance-legal',
    name: 'Finance & Legal',
    description: 'Financial and legal services',
    isActive: true
  }
];
```

## Implementation Details

### Selection Workflow

#### Step 1: Modal Initialization
```javascript
const initializeSelector = () => {
  const modal = new OrganizationDisciplineSelector({
    show: true,
    onSelectionComplete: handleSelectionComplete,
    initialSelection: getDefaultSelection()
  });

  modal.show();
};
```

#### Step 2: Data Loading
```javascript
const loadSelectionData = async () => {
  const [organizations, disciplines, sectors] = await Promise.all([
    fetch('/api/organizations'),
    fetch('/api/disciplines'),
    fetch('/api/sectors')
  ]);

  return {
    organizations: organizations.data,
    disciplines: disciplines.data,
    sectors: sectors.data
  };
};
```

#### Step 3: User Selection Interface
```javascript
// Render checkbox grid for each category
const renderSelectionInterface = () => (
  <div className="selection-container">
    <Card className="organizations-section">
      <OrganizationSelector organizations={data.organizations} />
    </Card>

    <Row>
      <Col md={6}>
        <Card className="disciplines-section">
          <DisciplineSelector disciplines={data.disciplines} />
        </Card>
      </Col>
      <Col md={6}>
        <Card className="sectors-section">
          <SectorSelector sectors={data.sectors} />
        </Card>
      </Col>
    </Row>
  </div>
);
```

#### Step 4: Validation & Completion
```javascript
const validateSelection = (selection) => {
  const validation = {
    organizations: selection.organizations.length > 0,
    disciplines: selection.disciplines.length > 0,
    sectors: true // Optional
  };

  if (!validation.organizations || !validation.disciplines) {
    showValidationErrors(validation);
    return false;
  }

  return true;
};

const completeSelection = (selection) => {
  const selectionDetails = {
    selectedOrganizations: getOrganizationsByIds(selection.organizations),
    selectedDisciplines: getDisciplinesByCodes(selection.disciplines),
    selectedSectors: getSectorsByIds(selection.sectors)
  };

  onSelectionComplete(selection, selectionDetails);
  hideModal();
};
```

## User Interface Design

### Modal Layout

#### Header Section
```jsx
<Modal.Header closeButton>
  <Modal.Title className="d-flex align-items-center">
    <Building size={24} className="me-2 text-primary" />
    Organization & Discipline Selection
  </Modal.Title>
</Modal.Header>
```

#### Body Layout
```jsx
<Modal.Body>
  <div className="selection-instructions">
    <p className="text-muted mb-4">
      Select the organizations and disciplines this PDF form is relevant to.
      This will help categorize and control access to the generated form template.
    </p>
  </div>

  <Row>
    <Col md={6}>
      <OrganizationSelector />
    </Col>
    <Col md={6}>
      <Row>
        <Col xs={12}><DisciplineSelector /></Col>
        <Col xs={12}><SectorSelector /></Col>
      </Row>
    </Col>
  </Row>

  <SelectionSummary selection={currentSelection} />
</Modal.Body>
```

### Checkbox Component Design

#### Enhanced Checkbox Interface
```jsx
<label className="checkbox-label">
  <input
    type="checkbox"
    checked={isSelected}
    onChange={() => handleSelection(itemId)}
  />
  <span className="checkmark"></span>
  <div className="checkbox-content">
    <strong>{item.title}</strong>
    <small className="text-muted d-block">{item.description}</small>
    <small className="text-primary">Code: {item.code}</small>
  </div>
</label>
```

### Selection Summary Panel

```jsx
<div className="selection-summary mt-4 p-3 bg-light rounded">
  <h6>Selection Summary</h6>
  <div className="summary-item">
    <strong>Organizations:</strong> {selection.organizations.length} selected
  </div>
  <div className="summary-item">
    <strong>Disciplines:</strong> {selection.disciplines.length} selected
  </div>
  <div className="summary-item">
    <strong>Sectors:</strong> {selection.sectors.length} selected
  </div>
</div>
```

## Integration Architecture

### PDF Processing Integration

#### Selection Trigger
```javascript
// Triggered after PDF upload in template creation page
const handleOrganizationSelection = () => {
  const selector = new OrganizationDisciplineSelector({
    show: true,
    onSelectionComplete: (selection, details) => {
      setSelectedOrganizations(selection.organizations);
      setSelectedDisciplines(selection.disciplines);
      setSelectedSectors(selection.sectors);

      // Enable PDF processing
      enableProcessingButton();
    }
  });

  selector.show();
};
```

#### Processing Workflow Integration
```javascript
const processPDFWithSelection = async () => {
  // Validate selections
  if (!validateOrganizationSelection()) {
    alert('Please select at least one organization and discipline');
    return;
  }

  // Include selection in processing metadata
  const processingMetadata = {
    organizations: selectedOrganizations,
    disciplines: selectedDisciplines,
    sectors: selectedSectors,
    timestamp: new Date().toISOString()
  };

  // Process PDF with enhanced metadata
  const result = await processPDFWithAI(pdfFile, processingMetadata);

  return result;
};
```

### Database Integration

#### Selection Storage
```sql
-- Store form organization mappings
INSERT INTO form_organization_mappings (
  form_id, organization_id, access_level,
  created_at, created_by
) VALUES (
  :form_id, :organization_id, :access_level,
  NOW(), :user_id
);

-- Store discipline classifications
INSERT INTO form_discipline_mappings (
  form_id, discipline_code, classification_type,
  created_at, created_by
) VALUES (
  :form_id, :discipline_code, :type,
  NOW(), :user_id
);
```

#### Query Integration
```sql
-- Filter forms by user organization access
SELECT f.*
FROM forms f
JOIN form_organization_mappings fom ON f.id = fom.form_id
JOIN user_organization_access uoa ON fom.organization_id = uoa.organization_id
WHERE uoa.user_id = :user_id
  AND fom.access_level >= :required_level;
```

## Benefits & Use Cases

### Access Control Benefits

✅ **Organization-Based Access**
```javascript
// Forms only visible to selected organizations
const accessibleForms = forms.filter(form =>
  form.organizations.includes(user.organizationId)
);
```

✅ **Discipline-Based Filtering**
```javascript
// Users see relevant discipline forms
const relevantForms = forms.filter(form =>
  form.disciplines.includes(user.discipline)
);
```

✅ **Sector-Specific Compliance**
```javascript
// Sector-based document requirements
const requiredForms = forms.filter(form =>
  form.sectors.includes(user.sector)
);
```

### Categorization Advantages

#### Search & Discovery
- Organization-based form indexing
- Discipline-specific search results
- Sector-tagged document collections

#### Compliance Management
- Sector-specific form requirements
- Organization-specific document policies
- Regulatory compliance tracking

#### User Experience
- Personalized form recommendations
- Context-aware document suggestions
- Role-based form access

## Technical Implementation

### State Management

```javascript
const [selectionState, setSelectionState] = useState({
  organizations: [],
  disciplines: [],
  sectors: [],
  isValid: false,
  validationErrors: []
});

// Selection change handler
const handleSelectionChange = (category, itemId) => {
  setSelectionState(prev => ({
    ...prev,
    [category]: prev[category].includes(itemId)
      ? prev[category].filter(id => id !== itemId)
      : [...prev[category], itemId]
  }));

  // Update validation
  validateSelection();
};

// Validation logic
const validateSelection = () => {
  const errors = [];
  if (selectionState.organizations.length === 0) {
    errors.push('At least one organization must be selected');
  }
  if (selectionState.disciplines.length === 0) {
    errors.push('At least one discipline must be selected');
  }

  setSelectionState(prev => ({
    ...prev,
    isValid: errors.length === 0,
    validationErrors: errors
  }));
};
```

### Component Architecture

#### Selector Components
```jsx
const OrganizationSelector = ({ organizations, selected, onChange }) => (
  <Card>
    <Card.Header>
      <h6>Organizations</h6>
      <small>{selected.length} of {organizations.length} selected</small>
    </Card.Header>
    <Card.Body>
      {organizations.map(org => (
        <OrganizationCheckbox
          key={org.id}
          organization={org}
          selected={selected.includes(org.id)}
          onChange={onChange}
        />
      ))}
    </Card.Body>
  </Card>
);
```

#### Individual Checkbox Component
```jsx
const OrganizationCheckbox = ({ organization, selected, onChange }) => (
  <div className="checkbox-item">
    <label className="checkbox-label">
      <input
        type="checkbox"
        checked={selected}
        onChange={() => onChange(organization.id)}
      />
      <span className="checkmark"></span>
      <div className="checkbox-content">
        <strong>{organization.name}</strong>
        <small className="text-muted">{organization.description}</small>
      </div>
    </label>
  </div>
);
```

### Form Integration

#### PDF Processing Page Integration
```jsx
<Tab eventKey="pdf-processing">
  <div className="pdf-processing-content">
    {/* Existing PDF processing UI */}
    <PDFProcessingInterface />

    {/* Organization/Discipline Selection */}
    <OrganizationDisciplineSelector
      show={showSelectorModal}
      onHide={() => setShowSelectorModal(false)}
      onSelectionComplete={handleSelectionComplete}
    />

    {/* Processing controls with selection validation */}
    <ProcessingControls
      canProcess={selectionComplete}
      selectedOrganizations={selectedOrganizations}
      selectedDisciplines={selectedDisciplines}
      onOrganizationSelect={() => setShowSelectorModal(true)}
      onProcess={processPDFs}
    />
  </div>
</Tab>
```

## Validation & Error Handling

### Selection Validation Rules

#### Required Selections
```javascript
const validationRules = {
  organizations: {
    required: true,
    minSelections: 1,
    maxSelections: 10,
    errorMessage: 'Please select at least one organization'
  },
  disciplines: {
    required: true,
    minSelections: 1,
    maxSelections: 20,
    errorMessage: 'Please select at least one discipline'
  },
  sectors: {
    required: false,
    minSelections: 0,
    maxSelections: 5,
    errorMessage: 'Optional: Select relevant sectors'
  }
};
```

#### Runtime Validation
```javascript
const validateSelectionRealtime = (selection) => {
  const issues = [];

  // Check organization requirements
  if (selection.organizations.length === 0) {
    issues.push({
      type: 'error',
      category: 'organizations',
      message: 'Select at least one organization'
    });
  }

  // Check discipline requirements
  if (selection.disciplines.length === 0) {
    issues.push({
      type: 'error',
      category: 'disciplines',
      message: 'Select at least one discipline'
    });
  }

  return issues;
};
```

### Error Display Components

```jsx
const ValidationErrors = ({ errors }) => (
  <Alert variant="danger" className="mb-3">
    <h6>Please correct the following issues:</h6>
    <ul className="mb-0">
      {errors.map((error, index) => (
        <li key={index}>
          <strong>{error.category}:</strong> {error.message}
        </li>
      ))}
    </ul>
  </Alert>
);
```

## Mobile & Accessibility

### Responsive Design

#### Mobile Layout Adjustments
```css
@media (max-width: 768px) {
  .organization-discipline-modal .modal-dialog {
    max-width: 95vw;
  }

  .checkbox-grid {
    grid-template-columns: 1fr;
  }

  .selection-summary {
    flex-direction: column;
  }
}
```

#### Touch-Friendly Interface
```css
.checkbox-label {
  min-height: 48px; /* iOS recommended touch target */
  padding: 12px;
  cursor: pointer;
}

.checkmark {
  width: 20px;
  height: 20px;
}
```

### Accessibility Features

#### ARIA Support
```jsx
<label className="checkbox-label" role="checkbox" aria-checked={selected}>
  <input
    type="checkbox"
    checked={selected}
    onChange={handleChange}
    aria-labelledby={`org-label-${organization.id}`}
  />
  <span className="checkmark" aria-hidden="true"></span>
  <div className="checkbox-content" id={`org-label-${organization.id}`}>
    <strong>{organization.name}</strong>
    <small>{organization.description}</small>
  </div>
</label>
```

#### Keyboard Navigation
```javascript
// Handle keyboard navigation
const handleKeyDown = (event) => {
  const { key } = event;

  switch (key) {
    case 'Enter':
    case ' ':
      event.preventDefault();
      toggleSelection();
      break;
    case 'ArrowDown':
      event.preventDefault();
      focusNextItem();
      break;
    case 'ArrowUp':
      event.preventDefault();
      focusPreviousItem();
      break;
  }
};
```

### Screen Reader Support

```jsx
// Screen reader announcements
const announceSelection = (itemName, selected) => {
  const message = `${selected ? 'Selected' : 'Unselected'} ${itemName}`;
  announceToScreenReader(message);
};

// Live region for announcements
<div aria-live="polite" aria-atomic="true" className="sr-only">
  {announcement}
</div>
```

## Performance Optimization

### Lazy Loading
```javascript
// Lazy load selection data
const [selectionData, setSelectionData] = useState(null);

useEffect(() => {
  if (show) {
    loadSelectionData().then(setSelectionData);
  }
}, [show]);
```

### Virtualization for Large Lists
```javascript
// Virtual scrolling for large organization/discipline lists
const VirtualizedList = ({ items, renderItem }) => (
  <div className="virtualized-container">
    {items.slice(startIndex, endIndex).map(renderItem)}
  </div>
);
```

### Caching Strategies
```javascript
// Cache selection data
const selectionCache = new Map();

const getCachedSelectionData = async () => {
  const cacheKey = 'organization-discipline-data';

  if (selectionCache.has(cacheKey)) {
    return selectionCache.get(cacheKey);
  }

  const data = await fetchSelectionData();
  selectionCache.set(cacheKey, data);

  return data;
};
```

## Testing Strategy

### Unit Tests

```javascript
describe('OrganizationDisciplineSelector', () => {
  test('should validate required selections', () => {
    const selection = { organizations: [], disciplines: [] };
    const result = validateSelection(selection);

    expect(result.isValid).toBe(false);
    expect(result.errors).toContain('At least one organization must be selected');
  });

  test('should handle selection changes', () => {
    const { result } = renderHook(() => useSelectionState());

    act(() => {
      result.current.selectOrganization('org-1');
    });

    expect(result.current.organizations).toContain('org-1');
  });
});
```

### Integration Tests

```javascript
describe('PDF Processing Integration', () => {
  test('should include selection metadata in processing', async () => {
    const selection = {
      organizations: ['org-1'],
      disciplines: ['00435'],
      sectors: ['epcm']
    };

    const processingResult = await processPDF(pdfFile, selection);

    expect(processingResult.metadata.organizations).toContain('org-1');
    expect(processingResult.metadata.disciplines).toContain('00435');
  });
});
```

## Future Enhancements

### Q4 2025 Roadmap

#### 1. Advanced Selection Features
- **Search & Filter**: Quick search within organizations/disciplines
- **Bulk Selection**: Select all/none for categories
- **Templates**: Save/load selection templates
- **Recent Selections**: Show recently used selections

#### 2. Intelligence Features
- **Smart Suggestions**: AI-based organization/discipline recommendations
- **Usage Analytics**: Most frequently used selections
- **User Preferences**: Personalized selection defaults
- **Auto-Categorization**: Based on document content analysis

#### 3. Advanced Usability
- **Drag & Drop**: Visual organization/discipline assignment
- **Import/Export**: Share selection configurations
- **Collaboration**: Team-based selection templates
- **Audit Trail**: Selection change history

## Summary

The Organization & Discipline Selection System provides:

🏢 **Organization Management**
- Multi-organization categorization
- Access control and permissions
- Customizable selection interface

📋 **Discipline Classification**
- Industry-specific categorization
- Code-based organization (00435, 01200, etc.)
- Comprehensive discipline coverage

🎯 **Sector Integration**
- EPCM and construction sectors
- Financial and legal sectors
- Flexible sector assignment

🔧 **Technical Excellence**
- Robust validation and error handling
- Responsive mobile interface
- Accessibility compliance
- Performance optimization

✅ **Production Ready**
- Complete integration with PDF processing
- Chatbot notifications and feedback
- Database compatibility
- Comprehensive testing coverage

---

**Last Updated:** September 2025
**Status:** Production Ready
**Integration:** ✅ Complete
**User Experience:** ✅ Enhanced
**Accessibility:** ✅ Compliant
**Performance:** ✅ Optimized
