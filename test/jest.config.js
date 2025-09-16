/**
 * Jest Configuration for Measurement System Tests
 */

export default {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/test/setup.js'],

  // Test file patterns
  testMatch: [
    '<rootDir>/test/__tests__/**/*.test.js',
    '<rootDir>/client/src/**/*.test.js'
  ],

  // Module mappings
  moduleNameMapping: {
    '^@/(.*)$': '<rootDir>/client/src/$1',
    '^@common/(.*)$': '<rootDir>/client/src/common/$1',
    '^@components/(.*)$': '<rootDir>/client/src/components/$1',
    '^@services/(.*)$': '<rootDir>/client/src/services/$1'
  },

  // Transform configuration
  transform: {
    '^.+\\.js$': ['babel-jest', { presets: ['@babel/preset-env'] }]
  },

  // Coverage configuration
  collectCoverageFrom: [
    'client/src/**/*.js',
    '!client/src/**/*.config.js',
    '!client/src/**/*.test.js'
  ],

  coverageReporters: ['text', 'lcov', 'json', 'html'],
  coverageDirectory: '<rootDir>/test/coverage',

  // Test timeouts
  testTimeout: 10000,

  // Performance thresholds
  performanceTestThreshold: {
    runs: 100,
    timeout: 2000
  },

  // Globals for canvas context
  globals: {
    'ts-jest': {
      tsconfig: {
        target: 'ES2020',
        lib: ['ES2020', 'dom']
      }
    }
  },

  // Mock configurations
  setupFiles: [
    '<rootDir>/test/mocks.js'
  ],

  // Test globals
  testGlobals: {
    'babel-jest': {
      useESM: true
    }
  }
};
