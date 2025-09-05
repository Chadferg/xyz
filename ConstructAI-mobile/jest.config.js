module.exports = {
  preset: './jest.custom-preset.js',
  testPathIgnorePatterns: [
    '<rootDir>/node_modules/',
    '<rootDir>/web/',
    '<rootDir>/WorkingApp/',
    '<rootDir>/WebPreview/',
  ],
  collectCoverageFrom: [
    '**/*.{js,jsx,ts,tsx}',
    '!**/node_modules/**',
    '!**/vendor/**',
    '!**/web/**',
    '!**/__tests__/**',
  ],
  coverageReporters: ['text', 'lcov'],
  moduleNameMapper: {
    '^@expo/vector-icons$': '<rootDir>/__mocks__/expo-vector-icons.js',
  },
};
