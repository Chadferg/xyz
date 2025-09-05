// jest.setup.js
import '@testing-library/jest-native/extend-expect';

// Mock React Native modules that aren't available in Jest
jest.mock('react-native-reanimated', () => {
  const Reanimated = require('react-native-reanimated/mock');
  
  // The mock for `call` immediately calls the callback which is incorrect
  // So we override it with a no-op
  Reanimated.default.call = () => {};
  
  return Reanimated;
});

// Mock react-native-gesture-handler
jest.mock('react-native-gesture-handler', () => {
  const View = require('react-native').View;
  return {
    ScrollView: View,
    State: {},
    PanGestureHandler: View,
    BaseButton: View,
    Directions: {},
  };
});

// Mock expo modules
jest.mock('expo-constants', () => {
  return {
    default: {
      expoConfig: {
        extra: {
          // Add any extra config values your app uses
        },
      },
    },
  };
});

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

// Mock Expo modules that might be used in components
jest.mock('expo-linking', () => {
  return {
    createURL: jest.fn(),
  };
});

// Mock navigation
jest.mock('@react-navigation/native', () => {
  return {
    useNavigation: jest.fn(() => ({
      navigate: jest.fn(),
      dispatch: jest.fn(),
    })),
    useRoute: jest.fn(() => ({
      params: {},
    })),
  };
});

// Mock database module to avoid SQLite issues in tests
jest.mock('./src/services/database', () => {
  return {
    initDatabase: jest.fn(() => Promise.resolve()),
    addEquipmentItem: jest.fn(() => Promise.resolve()),
    getAllEquipment: jest.fn(() => Promise.resolve([])),
    updateEquipmentItem: jest.fn(() => Promise.resolve()),
    deleteEquipmentItem: jest.fn(() => Promise.resolve()),
  };
});

// Mock API service to avoid Supabase configuration issues in tests
jest.mock('./src/services/api', () => {
  return {
    default: {
      equipment: {
        create: jest.fn(() => Promise.resolve({ data: {}, error: null })),
        getAll: jest.fn(() => Promise.resolve({ data: [], error: null })),
        update: jest.fn(() => Promise.resolve({ data: {}, error: null })),
        delete: jest.fn(() => Promise.resolve({ data: {}, error: null })),
      },
    },
  };
});

// Mock Expo SQLite
jest.mock('expo-sqlite', () => {
  return {
    openDatabase: jest.fn(),
  };
});
