# ConstructAI Mobile - React Native Safety App

Mobile application for safety incident reporting and hazard management using React Native and Expo.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- iOS Simulator (macOS) or Android SDK (Windows/Linux)

### Installation

1. **Navigate to mobile project:**
```bash
cd ConstructAI-mobile
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start the development server:**
```bash
npm start
```

## 📱 Development Options

### iOS Development (macOS only)
```bash
npm run ios
```

### Android Development
```bash
npm run android
```

### Web Development (for testing)
```bash
npm run web
```

## 🏗️ Project Structure

```
ConstructAI-mobile/
├── src/
│   ├── components/          # Reusable UI components
│   ├── screens/            # Screen components
│   │   ├── safety/        # Safety module screens
│   │   └── settings/      # Settings screens
│   ├── services/           # API and business logic
│   ├── database/           # Offline database schemas
│   ├── store/             # Redux state management
│   │   ├── slices/        # Redux slices
│   │   └── index.ts       # Store configuration
│   ├── utils/              # Utility functions
│   └── types/              # TypeScript definitions
├── assets/                 # Images and static files
├── app.json               # Expo configuration
├── package.json           # Dependencies
└── tsconfig.json          # TypeScript configuration
```

## 🔧 Key Features

### 📸 Camera Integration
- Take photos and videos for incident documentation
- Automatic location tagging
- Image compression for optimal storage

### 📍 GPS Location
- Automatic location capture for incidents
- Offline location mapping
- GPS accuracy monitoring

### 💾 Offline Storage
- SQLite encrypted local database
- WatermelonDB for reactive offline capabilities
- Background synchronization

### 🔄 Sync Management
- Automatic data synchronization
- Conflict resolution
- Background sync when network is available

### 🤳 Authentication
- Biometric authentication support
- Secure credential storage
- Offline authentication capabilities

## 📋 Development Workflow

### 1. Create Feature Branch
```bash
git checkout -b feature/safety-incidents
```

### 2. Make Changes
- Follow the existing code structure
- Add TypeScript types for new data models
- Update Redux slices for state management
- Add navigation routes in App.tsx

### 3. Testing
```bash
# Run tests
npm test

# Run linting
npm run lint
```

### 4. Build for Device
```bash
# Build for iOS
npx expo build:ios

# Build for Android
npx expo build:android
```

## 🔑 Environment Variables

Create a `.env` file in the root:
```env
API_BASE_URL=https://your-api-endpoint.com
SUPABASE_URL=your-supabase-url
SUPABASE_ANON_KEY=your-anon-key
```

## 📚 Key Technologies

- **React Native 0.73+** - Cross-platform mobile framework
- **Expo SDK 50+** - Development platform and build service
- **TypeScript** - Type-safe JavaScript
- **Redux Toolkit** - State management
- **Expo Camera** - Camera functionality
- **Expo Location** - GPS and location services
- **Expo SQLite** - Local database storage
- **Axios** - HTTP client for API calls

## 🚀 Deployment

### EAS Build (Recommended)
```bash
# Install EAS CLI
npm install -g @expo/eas-cli

# Login to Expo
eas login

# Build for production
eas build --platform ios
eas build --platform android

# Submit to app stores
eas submit --platform ios
eas submit --platform android
```

### Manual Builds
```bash
# iOS
npx expo build:ios
# Download and submit to App Store

# Android
npx expo build:android
# Download and submit to Play Store
```

## 📞 Support

For development issues, please check:
- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [Implementation Guide](./docs/1300_99999_MOBILE_SAFETY_MODULE_IMPLEMENTATION.md)

## 🎯 Next Steps

1. Complete dependency installation
2. Create remaining screen components
3. Implement offline storage capabilities
4. Add camera and GPS functionality
5. Set up API integration with backend
6. Test offline synchronization
7. Prepare for production deployment

---

**Happy coding! 🚀**
