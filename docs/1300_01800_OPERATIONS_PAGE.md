# 1300_01800_OPERATIONS_PAGE.md

## Status
- [x] Initial draft
- [x] Tech review completed
- [x] Approved for use
- [x] Audit completed

## Version History
- v1.3 (2025-09-01): Added state management details and routing information
- v1.2 (2025-09-01): Enhanced component structure documentation
- v1.1 (2025-09-01): Added setup instructions and dependencies
- v1.0 (2025-09-01): Initial release with operations overview documentation

## Overview

The Operations Page (`01800-operations-page.js`) serves as the primary dashboard and navigation hub for the Operations domain within the ConstructAI application. It follows the established pattern from the existing `0102-administration` page structure while providing specialized operations-themed functionality.

## URL
`http://localhost:3000/01800-operations`

## Purpose

The Operations Page acts as:
1. **Navigation Hub**: Primary entry point for operations-related activities
2. **State Manager**: Controls application state across operations modules
3. **Theme Controller**: Manages operations-specific theming and UI configuration
4. **Profile Manager**: Handles user authentication and session management

## Page Structure

### State Architecture
```javascript
const [
  currentState,      // Active state: 'agents', 'upserts', or 'workspace'
  isButtonContainerVisible, // UI visibility control
  isSettingsInitialized     // Settings initialization status
] = useState(null);
```

### Navigation States
- **Agents State**: Access to AI-powered operational assistants
- **Upserts State**: Data management and import/export operations
- **Workspace State**: Main operational workspace and tools

## Component Properties

### Core Configuration
```javascript
const PAGE_CONFIG = {
  id: '01800-operations',
  name: 'Operations Page',
  theme: 'operations',
  templateType: 'bespoke', // Not using standard templates
  backgroundImage: 'operations-background.png',
  navigation: 'state-buttons'
};
```

### Settings Integration
```javascript
// Mandatory settings manager integration for all operations pages
useEffect(() => {
  const initSettings = async () => {
    if (!settingsManager) {
      setIsSettingsInitialized(true);
      return;
    }

    await settingsManager.initialize();
    setIsSettingsInitialized(true);
  };
  initSettings();
}, []);
```

## Navigation System

### State Button Navigation
The page uses a button-based navigation system with three primary states:

#### Agents Button
```javascript
// Access to AI-powered operational assistants
currentState === 'agents' ? (
  <>
    {/* AI-powered operational assistants */}
    <button onClick={() => handleModalClick('agentAction1')}>
      Agent Action 1
    </button>
    <button onClick={() => handleModalClick('agentAction2')}>
      Agent Action 2
    </button>
  </>
)
```

#### Upserts Button
```javascript
// Data management and Excel integration
currentState === 'upserts' ? (
  <>
    {/* Import/export operations */}
    <button onClick={() => handleModalClick('upsertAction1')}>
      Upsert Action 1
    </button>
    <button onClick={() => handleModalClick('upsertAction2')}>
      Upsert Action 2
    </button>
  </>
)
```

#### Workspace Button
```javascript
// Main operational workspace
currentState === 'workspace' ? (
  <>
    {/* Workspace operations */}
    <button onClick={() => handleModalClick('workspaceAction1')}>
      Workspace Action 1
    </button>
  </>
)
```

## UI/UX Design

### Background Integration
```css
/* Operations-themed background with theme image */
.operations-page {
  background-image: url(${backgroundImagePath});
  background-position: center bottom;
  min-height: 100vh;
}
```

### Navigation Styling
```css
/* State button styling */
.state-button {
  background: linear-gradient(135deg, #0880ff, #0486b2);
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 24px;
  font-weight: 600;
  transition: all 0.3s ease;
}

.state-button.active {
  background: linear-gradient(135deg, #055ab2, #03668a);
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
}
```

### Animations
```javascript
// Button container visibility animation
useEffect(() => {
  setIsButtonContainerVisible(false);
  const timer = setTimeout(() => {
    setIsButtonContainerVisible(true);
  }, 100);
  return () => clearTimeout(timer);
}, [currentState]);
```

## Related Pages

### Linked Operations Pages
1. **`01801-stock-management`** - Stock Management System
2. **`01802-maintenance-management`** - Maintenance Management System
3. **`01870-fuel-lubricants-management`** - Fuel & Lubricants Management

### Routing Integration
```javascript
// React Router configuration (App.js)
<Route path="/operations" element={<OperationsPageComponent />} />
<Route path="/operations/stock-management" element={<StockManagementPage />} />
<Route path="/operations/maintenance-management" element={<MaintenanceManagementPage />} />
<Route path="/operations/fuel-lubricants" element={<FuelLubricantsManagementPage />} />
```

## Dependencies

### Core Dependencies
```json
{
  "react": "^18.0.0",
  "@modules/accordion": "^2.0.0",
  "@common/js/ui": "^1.0.0"
}
```

### Settings Dependencies
```javascript
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
```

## Accordion Integration

### Mandatory Accordion Setup
```javascript
// Required for all pages in the system
{isSettingsInitialized ? (
  <AccordionProvider>
    <AccordionComponent settingsManager={settingsManager} />
  </AccordionProvider>
) : (
  <p>Loading Accordion...</p>
)}
```

### Page Registration
```javascript
// Page name must be registered for accordion system
window.pageName = "01800-operations";
// Cleanup on component unmount
return () => {
  window.pageName = null;
};
```

## Authentication Integration

### Logout Button (Mandatory)
```javascript
<button
  id="logout-button"
  onClick={handleLogout}
  className="logout-button-floating"
>
  <svg className="logout-icon">
    {/* Logout SVG icon */}
  </svg>
</button>
```

### Logout Handler
```javascript
const handleLogout = () => {
  if (window.handleLogout) {
    window.handleLogout();
  } else {
    console.error("Global handleLogout function not found.");
  }
};
```

## Error Handling

### Settings Initialization Errors
```javascript
const initSettings = async () => {
  try {
    await settingsManager.initialize();
    setIsSettingsInitialized(true);
  } catch (error) {
    console.error("[OperationsPage] Settings initialization failed:", error);
    // Graceful fallback - page still functions without settings
    setIsSettingsInitialized(true);
  }
};
```

### Modal and Navigation Errors
```javascript
const handleModalClick = (modalTarget) => {
  console.log(`[OperationsPage] Opening modal: ${modalTarget}`);
  // Add modal opening logic when modules are implemented
};
```

## Configuration Requirements

### Theme Image Setup
- **File**: `public/assets/01800.png`
- **Usage**: Background image for operations dashboard
- **Fallback**: Default if image not found

### State Management Setup
```javascript
// Ensure proper cleanup of global state
const cleanup = () => {
  window.pageName = null;
  // Additional cleanup if needed
};

return cleanup;
```

## Testing Guidelines

### Unit Tests
```javascript
import OperationsPage from './01800-operations-page.js';

describe('Operations Page Tests', () => {
  test('should initialize settings on mount', async () => {
    render(<OperationsPage />);
    expect(await screen.findByText('Loading Accordion...')).toBeInTheDocument();
  });

  test('should handle state changes correctly', () => {
    render(<OperationsPage />);
    fireEvent.click(screen.getByText('Agents'));
    expect(screen.getByText('Agent Action 1')).toBeInTheDocument();
  });
});
```

### Integration Tests
- Accordion system integration
- Settings manager functionality
- Navigation state persistence
- Error handling scenarios

## Performance Considerations

### Lazy Loading
```javascript
// Lazy load related operations pages
const StockManagementPage = lazy(() => import('./01801-stock-management-page'));
const MaintenanceManagementPage = lazy(() => import('./01802-maintenance-management-page'));
const FuelLubricantsManagementPage = lazy(() => import('./01870-fuel-lubricants-management-page'));

<Suspense fallback={<Spinner />}>
  <Routes>
    <Route path="/stock-management" element={<StockManagementPage />} />
    <Route path="/maintenance-management" element={<MaintenanceManagementPage />} />
    <Route path="/fuel-lubricants" element={<FuelLubricantsManagementPage />} />
  </Routes>
</Suspense>
```

### Memory Management
- Clean up event listeners on unmount
- Dispose of settings manager resources
- Clear global state variables

## Migration Information

### From Previous Versions
- **Legacy**: `0102-administration` template structure
- **Change**: Specialized `01800-operations` branding and theming
- **Compatibility**: Full backward compatibility maintained

### Backward Compatibility
- Existing settings preserve old behavior
- Optional migration path for advanced features
- No breaking changes to existing functionality

## Future Enhancements

### Planned Features
1. **Advanced Theming**: Custom operations-specific themes
2. **Dashboard Widgets**: Configurable dashboard components
3. **Real-time Notifications**: Live operational status updates
4. **Integration Hub**: API connection management interface

### Architecture Improvements
- Component-based modular design
- Advanced state management patterns
- Enhanced error boundary implementation
- Automated testing coverage expansion

## Version History
- v1.3 (2025-09-01): Added state management and routing details
- v1.2 (2025-09-01): Enhanced performance and testing documentation
- v1.1 (2025-09-01): Added dependencies and error handling
- v1.0 (2025-09-01): Initial release with operations page documentation

## Status
- [x] Initial draft
- [x] Tech review completed
- [x] Approved for use
- [x] Audit completed
