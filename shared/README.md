# Shared Utilities & API Clients

This folder contains shared code between the web client and React Native mobile app.

## Structure

```
shared/
├── api/                     # Shared API clients
│   ├── safetyApi.js        # Safety module API
│   ├── inspectionApi.js    # Inspection module API (future)
│   └── baseApi.js          # Common API utilities
├── utils/                   # Shared utility functions
│   ├── validation.js       # Form validation
│   ├── dateUtils.js        # Date/time utilities
│   ├── fileUtils.js        # File handling (platform-specific)
│   └── constants.js        # Shared constants
├── types/                   # Shared TypeScript definitions
│   ├── safety.ts           # Safety module types
│   └── common.ts           # Common types
└── database/                # Shared database schemas
    ├── models/             # Database models
    └── migrations/         # Schema migrations
```

## Usage

### Web Client (React)
```javascript
import { safetyApi } from '../../shared/api/safetyApi';
import { validateEmail } from '../../shared/utils/validation';

// Use shared API client
const incidents = await safetyApi.getIncidents();
```

### Mobile App (React Native)
```javascript
import { safetyApi } from '../shared/api/safetyApi';
import { validateEmail } from '../shared/utils/validation';
import { SafetyIncident } from '../shared/database/models/incident';

// Use shared API client with mobile-specific features
const incidents = await safetyApi.getIncidents();
```

## Building for Different Platforms

The shared code is designed to work on both web and mobile platforms:

- **Web**: Uses browser APIs (fetch, localStorage)
- **Mobile**: Uses React Native APIs (AsyncStorage, NetInfo)

## Adding New Shared Code

1. Place shared utilities in the appropriate folder
2. Use platform detection for platform-specific code:

```javascript
// Platform detection
const isWeb = typeof window !== 'undefined';
const isMobile = !isWeb;

export const getStorage = () => {
  if (isWeb) {
    return window.localStorage;
  } else {
    return AsyncStorage;
  }
};
```

3. Export from index.js files for easy importing
4. Update this README when adding new shared code
