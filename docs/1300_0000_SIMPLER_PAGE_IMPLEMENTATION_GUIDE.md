# Simpler Page Implementation Guide

## Overview
This document provides a comprehensive guide for implementing simpler pages in the ConstructAI system. These pages are accessed via main or sub-buttons on the accordion, as well as links such as timesheet, travel arrangements, all documents, email management, etc. This guide serves as the standard reference for creating and maintaining these types of pages.

## Page Categories and Characteristics

### 1. Simpler Pages (Timesheet, Travel, All Documents, Email Management Style)
These pages have:
- May have background images (varies by page type)
- Tab-based or simple navigation
- Simpler modal systems
- Standard accordion integration
- Grid-based or form-based layouts
- Standardized logout button
- Focus on single primary function

### 2. Complex Accordion Pages (00435-style)
These pages have:
- Three-state button navigation (Agents, Upsert, Workspace)
- Dynamic background image theming
- Complex modal systems
- Full accordion integration
- Advanced state management
- Multiple integrated subsystems

**Note**: This guide focuses on simpler pages. For complex accordion pages, refer to [1300_00435_SAMPLE_PAGE_STRUCTURE.md](1300_00435_SAMPLE_PAGE_STRUCTURE.md).

## Common Structure for Simpler Pages

### Directory Structure
```
client/src/pages/00106-timesheet/
├── 00106-index.js                    # Entry point
├── components/
│   ├── 00106-timesheet-page.js       # Main page component
│   ├── 00106-timesheet-grid.js       # Grid/data display component
│   ├── modals/
│   │   ├── 00106-timesheet-entry-modal.js
│   │   └── 00106-template-management-modal.js
│   └── css/
│       └── 00106-timesheet-style.css # Page-specific styles
└── assets/
    └── 00106.png                     # Background image (optional)
```

### Base Component Structure
```javascript
import React, { useState, useEffect } from "react";
import {
  Card,
  Button,
  Row,
  Col,
  Tabs,
  Tab,
  Spinner,
  Alert
} from "react-bootstrap";

// Core imports
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";

// Page-specific imports
import "./css/00106-timesheet-style.css";

const SimplerPageComponent = () => {
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);
  const [activeTab, setActiveTab] = useState("current");
  
  // Initialize settings manager
  useEffect(() => {
    const initSettings = async () => {
      try {
        console.log("[PageName] Initializing settings manager...");
        if (!settingsManager) {
          console.warn("[PageName] Settings manager is not available");
          setIsSettingsInitialized(true);
          return;
        }
        await settingsManager.initialize();
        console.log("[PageName] Settings manager initialized");
        try {
          await settingsManager.applySettings();
          console.log("[PageName] Settings applied successfully");
        } catch (applyError) {
          console.warn(
            "[PageName] Could not apply settings, using defaults:",
            applyError
          );
        }
        setIsSettingsInitialized(true);
      } catch (err) {
        console.error("[PageName] Error initializing settings:", {
          message: err.message,
          stack: err.stack,
          name: err.name,
        });
        setIsSettingsInitialized(true);
      }
    };
    initSettings();
  }, []);

  // Optional background image handling (varies by page)
  // Some simpler pages have background images, others don't
  const backgroundImagePath = "/assets/default/page-prefix.png"; // Optional

  return (
    <div className="page-wrapper">
      {/* Optional background image - varies by page type */}
      {backgroundImagePath && (
        <div
          className="page-background"
          style={{
            backgroundImage: `url(${backgroundImagePath})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center bottom',
            backgroundRepeat: 'no-repeat',
            backgroundAttachment: 'fixed',
            minHeight: '100vh',
            width: '100%',
            position: 'fixed',
            top: 0,
            left: 0,
            zIndex: -1
          }}
        />
      )}
      
      {/* Accordion Integration */}
      {isSettingsInitialized && (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      )}
      
      {/* Main Content */}
      <div className="content-wrapper" style={{ position: 'relative', zIndex: 1 }}>
        <Card className="page-card">
          <Card.Header>
            <h3>Page Title</h3>
          </Card.Header>
          <Card.Body>
            {/* Page Content */}
          </Card.Body>
        </Card>
      </div>
    </div>
  );
};

export default SimplerPageComponent;
```

## Implementation Patterns

### 1. Settings Manager Integration
All simpler pages must integrate with the settings manager for consistent UI behavior:

```javascript
useEffect(() => {
  const initSettings = async () => {
    try {
      console.log("[PageName] Initializing settings manager...");
      if (!settingsManager) {
        console.warn("[PageName] Settings manager is not available");
        setIsSettingsInitialized(true);
        return;
      }
      await settingsManager.initialize();
      console.log("[PageName] Settings manager initialized");
      try {
        await settingsManager.applySettings();
        console.log("[PageName] Settings applied successfully");
      } catch (applyError) {
        console.warn(
          "[PageName] Could not apply settings, using defaults:",
          applyError
        );
      }
      setIsSettingsInitialized(true);
    } catch (err) {
      console.error("[PageName] Error initializing settings:", {
        message: err.message,
        stack: err.stack,
        name: err.name,
      });
      // Even if settings fail, we can still show the page with default settings
      setIsSettingsInitialized(true);
    }
  };
  initSettings();
}, []);
```

### 2. Accordion Integration
Simpler pages include the accordion system but typically don't have the complex state button navigation:

```javascript
// Accordion integration pattern
{isSettingsInitialized && (
  <AccordionProvider>
    <AccordionComponent settingsManager={settingsManager} />
  </AccordionProvider>
)}
```

### 3. Background Image Handling
Simpler pages may or may not have background images, depending on their specific requirements. When a background image is used:

```javascript
// Optional background image - varies by page type
const backgroundImagePath = "/assets/default/page-prefix.png"; // Optional

{backgroundImagePath && (
  <div
    className="page-background"
    style={{
      backgroundImage: `url(${backgroundImagePath})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center bottom',
      backgroundRepeat: 'no-repeat',
      backgroundAttachment: 'fixed',
      minHeight: '100vh',
      width: '100%',
      position: 'fixed',
      top: 0,
      left: 0,
      zIndex: -1
    }}
  />
)}
```

### 4. State Management
Implement proper state management patterns with error handling:

```javascript
const [isLoading, setIsLoading] = useState(true);
const [error, setError] = useState(null);
const [data, setData] = useState([]);
const [searchTerm, setSearchTerm] = useState("");

// Data fetching with error handling
const fetchData = useCallback(async () => {
  setIsLoading(true);
  setError(null);

  try {
    const data = await fetchDataFromSource();
    setData(data);
  } catch (error) {
    console.error("Error fetching data:", error);
    setError("Failed to load data. Please try again.");
    setData([]);
  } finally {
    setIsLoading(false);
  }
}, [dependencies]);
```

## Modal System Integration

### Standard Modal Pattern
```javascript
const [showModal, setShowModal] = useState(false);
const [modalData, setModalData] = useState(null);

<Modal show={showModal} onHide={() => setShowModal(false)}>
  <Modal.Header closeButton>
    <Modal.Title>Modal Title</Modal.Title>
  </Modal.Header>
  <Modal.Body>
    {/* Modal content */}
  </Modal.Body>
  <Modal.Footer>
    <Button variant="secondary" onClick={() => setShowModal(false)}>
      Cancel
    </Button>
    <Button variant="primary" onClick={handleSave}>
      Save
    </Button>
  </Modal.Footer>
</Modal>
```

## CSS Structure

### Standard CSS Implementation
```css
/* common/css/pages/page-prefix/page-prefix-style.css */

.page-wrapper {
  /* Wrapper for pages that may or may not have background images */
}

.page-name {
  /* Page-specific styles */
}

.page-card {
  margin: 2rem;
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.9);
  border: 1px solid rgba(0, 0, 0, 0.1);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
}

.page-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}

.page-item {
  background: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 1rem;
  transition: all 0.2s ease;
}

.page-item:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.logout-button {
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff6b6b, #ee5a52);
  color: white;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  z-index: 6000;
  transition: all 0.2s ease;
}

.logout-button:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

/* Responsive design */
@media (max-width: 768px) {
  .page-card {
    margin: 1rem;
  }
  
  .page-grid {
    grid-template-columns: 1fr;
  }
}
```

## AI Integration Patterns

### AI Tool Configuration (when applicable)
```javascript
const aiToolsConfig = [
  {
    id: "document-analyzer",
    name: "Document Analyzer",
    description: "AI-powered document content analysis",
    icon: "bi-file-earmark-text",
    category: "analysis",
    enabled: true,
  },
  // ... other tools
];

const handleActivateAITool = (toolId, item) => {
  const newProcess = {
    id: Date.now(),
    toolId,
    itemId: item.id,
    status: "processing",
    progress: 0,
    startTime: new Date(),
  };

  setActiveAIProcesses((prev) => [...prev, newProcess]);
};
```

## Best Practices

### 1. Error Handling
```javascript
useEffect(() => {
  const fetchData = async () => {
    try {
      const data = await fetchFromDatabase();
      setData(data);
    } catch (dbError) {
      console.error("Database error:", dbError);
      const mockData = generateMockData();
      setData(mockData);
      setError("Using mock data - database unavailable");
    }
  };
  
  fetchData();
}, []);
```

### 2. Performance Optimization
```javascript
const filteredItems = useMemo(() => {
  return items.filter(item => {
    // Filtering logic
  });
}, [items, filters]);

const handleItemAction = useCallback((item) => {
  // Action logic
}, [dependencies]);
```

### 3. User Experience
```javascript
const showToast = (message, variant = "success") => {
  const id = Date.now();
  setToasts((prev) => [...prev, { id, message, variant }]);
  setTimeout(() => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, 5000);
};

{isLoading ? (
  <div className="text-center py-4">
    <Spinner animation="border" role="status" className="mb-3" />
    <div>Loading...</div>
  </div>
) : (
  // Content
)}
```

## Implementation Checklist

### New Page Setup
- [ ] Create page directory structure
- [ ] Set up index.js with component import
- [ ] Create main component file
- [ ] Add CSS file for styling
- [ ] Register page in UI display mappings
- [ ] Add route to App.js
- [ ] Create background image asset (optional)
- [ ] Test accordion integration
- [ ] Verify settings manager integration
- [ ] Implement core functionality
- [ ] Add error handling and fallbacks
- [ ] Test responsive design
- [ ] Document page-specific features

### Common Features to Include
- [ ] Accordion system integration
- [ ] Settings manager initialization
- [ ] Background image support (optional, varies by page)
- [ ] Responsive grid layouts
- [ ] Search and filtering capabilities
- [ ] Modal system for detailed views
- [ ] Bulk operation support
- [ ] Error handling with fallbacks
- [ ] Loading states and spinners
- [ ] Toast notifications for user feedback
- [ ] Export/import functionality where relevant

## Differences Between Page Types

### Simpler Pages (Timesheet, Travel, All Documents, Email Management)
- No complex state button navigation system
- May have background images (varies by page type)
- Simpler modal systems
- Less complex state management
- Focus on single primary function
- Tab-based navigation instead of accordion states
- Standard grid or form layouts
- Simpler data interaction patterns

### Complex Accordion Pages (00435 and similar)
- Complex three-state button navigation
- Dynamic background image theming
- Advanced modal and component systems
- Comprehensive state management
- Multiple integrated subsystems
- Complex routing and navigation
- Advanced grid layouts with animations
- Complex data interaction patterns

## Examples of Simpler Pages

### 1. Timesheet Page (00106)
- Tab-based navigation (Current Week, History, Templates)
- Grid-based weekly timesheet display
- Modal for adding/editing entries
- Week navigation controls
- Has background image

### 2. Travel Arrangements Page (00105)
- Form-based data entry
- List/grid view of travel requests
- Approval workflow integration
- Calendar-based date selection
- No background image

### 3. All Documents Page (0200)
- Search and filtering system
- Document grid with thumbnails
- Upload/download functionality
- Category-based organization
- No background image

### 4. Email Management Page (03010)
- Tab-based interface (Inbox, Sent, Drafts)
- Email list with preview
- Compose email modal
- Advanced search and filtering
- May have background image

## Related Documentation

- [1300_00435_SAMPLE_PAGE_STRUCTURE.md](1300_00435_SAMPLE_PAGE_STRUCTURE.md) - Complex page structure example
- [1300_0000_PAGE_ARCHITECTURE_GUIDE.md](1300_0000_PAGE_ARCHITECTURE_GUIDE.md) - General page architecture guide
- [1300_0000_PAGE_LIST.md](1300_0000_PAGE_LIST.md) - Complete page documentation
- [1300_02050_UI_MANAGEMENT_INTERFACES.md](1300_02050_UI_MANAGEMENT_INTERFACES.md) - UI management interfaces
- [0975_ACCORDION_MASTER_DOCUMENTATION.md](0975_ACCORDION_MASTER_DOCUMENTATION.md) - Accordion system documentation
- [0700_UI_SETTINGS.md](0700_UI_SETTINGS.md) - UI settings and configuration
- [1300_0000_DETAILED_PAGE_ACCESS_DOCUMENTATION.md](1300_0000_DETAILED_PAGE_ACCESS_DOCUMENTATION.md) - Detailed page access patterns

This guide provides a foundation for implementing and maintaining simpler pages in the ConstructAI system while maintaining consistency with the overall architecture and user experience patterns. Use the 00106-timesheet example as a template for creating new simpler pages.
