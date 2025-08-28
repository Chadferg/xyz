# 1300_01800_MASTER_GUIDE.md - Operations Page

## Maintenance Management Component Documentation

### Component Structure
**File Location:** `client/src/pages/01800-operations/components/01800-maintenance-management-page.js`

```javascript
// Core imports
import React, { useState, useEffect, useCallback, useMemo } from "react";
import { AccordionComponent, AccordionProvider } from "@modules/accordion";
import maintenanceService from "../../../services/maintenanceService.js";

// UI Components
import {
  Card,
  Button,
  Table,
  Form,
  Badge,
  ProgressBar,
  Alert,
  Spinner
} from "react-bootstrap";

// Component Structure
const MaintenanceManagementPage = () => {
  // State management
  const [assetsData, setAssetsData] = useState([]);
  const [workOrdersData, setWorkOrdersData] = useState([]);
  const [maintenanceSchedulesData, setMaintenanceSchedulesData] = useState([]);
  const [dashboardStats, setDashboardStats] = useState({/*...*/});
  
  // Core lifecycle
  useEffect(() => {
    // Initialization and data loading
    loadAllData();
  }, []);

  // CRUD operations
  const handleSaveItem = async (formData, type) => {
    // API interaction logic
  };
  
  // UI rendering
  return (
    {/* Complex UI structure with tabs and tables */}
  );
};
```

### Key Features
1. **Dashboard Metrics**
   - Real-time equipment status tracking
   - Work order statistics
   - Maintenance schedule overview

2. **Asset Management**
   - Equipment registration and tracking
   - Maintenance history tracking
   - Status indicators (Operational/Under Maintenance/Breakdown)

3. **Work Order System**
   - Priority-based task management
   - Technician assignment
   - Progress tracking

4. **Preventive Maintenance**
   - Scheduled maintenance planning
   - Frequency-based reminders
   - Compliance tracking

### Data Flow
```mermaid
graph TD
    A[API Service] -->|GET/POST| B[Component State]
    B --> C[Filter/Sort Logic]
    C --> D[UI Rendering]
    D -->|User Actions| B
```

### Dependencies
| Package | Version | Purpose |
|---------|---------|---------|
| react-bootstrap | ^2.9.0 | UI Components |
| @modules/accordion | 2.3.1 | Section management |
| maintenanceService | 1.0.0 | API communication |

### API Endpoints
```javascript
maintenanceService = {
  getAssets: '/api/maintenance/assets',
  getWorkOrders: '/api/maintenance/work-orders',
  getMaintenanceSchedules: '/api/maintenance/schedules',
  getDashboardStats: '/api/maintenance/stats'
}
```

### Mock Data Structure
```javascript
// Sample mock data structure
const mockAssets = [{
  id: 1,
  name: "Excavator CAT 320D",
  type: "Excavator",
  status: "Operational",
  lastMaintenance: "2025-08-15",
  nextDue: "2025-09-15"
}];
```

## Status
- [x] Component implementation
- [x] API integration
- [ ] Mobile optimization
- [ ] Report generation

## Maintenance Management Index Page

### File Structure
**Location:** `client/src/pages/01800-operations/01800-maintenance-management-index.js`

```javascript
import React from "react";
import MaintenanceManagementPage from "./components/01800-maintenance-management-page.js";

// Root export for maintenance management section
const MaintenanceManagementIndex = () => {
  return <MaintenanceManagementPage />;
};

export default MaintenanceManagementIndex;
```

### Key Responsibilities
1. Serves as entry point for `/maintenance-management` route
2. Provides clean interface for component composition
3. Enables future-proof architecture for:
   - Redux provider connections
   - Route parameter handling
   - Feature flag integrations

### Routing Configuration
```javascript
// Example route configuration (typically in App.js)
{
  path: '/operations/maintenance',
  component: MaintenanceManagementIndex,
  exact: true
}
```

### Maintenance Management Index Page

### File Structure
**Location:** `client/src/pages/01800-operations/01800-maintenance-management-index.js`

```javascript
import React from "react";
import MaintenanceManagementPage from "./components/01800-maintenance-management-page.js";

// Root export for maintenance management section
const MaintenanceManagementIndex = () => {
  return <MaintenanceManagementPage />;
};

export default MaintenanceManagementIndex;
```

### Key Responsibilities
1. Serves as entry point for `/maintenance-management` route
2. Provides clean interface for component composition
3. Enables future-proof architecture for:
   - Redux provider connections
   - Route parameter handling
   - Feature flag integrations

### Routing Configuration
```javascript
// Example route configuration (typically in App.js)
{
  path: '/operations/maintenance',
  component: MaintenanceManagementIndex,
  exact: true
}
```

## Version History
- v1.3 (2025-08-28): Enhanced index documentation with routing examples
- v1.2 (2025-08-28): Added index page documentation
- v1.1 (2025-08-28): Added maintenance component documentation
- v1.0 (2025-08-27): Initial operations page structure
