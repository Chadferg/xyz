# Testing Plan for ConstructAI Mobile

## Overview
This document outlines the testing strategy for the ConstructAI mobile application, a React Native project designed for construction site management with features like safety reporting, equipment tracking, and voice commands.

## Current State
- Testing framework installed (Jest, React Native Testing Library, Jest Expo)
- Jest configuration files created
- Test environment files set up
- Sample test files created
- Test scripts added to package.json

## Testing Framework Selection
For React Native projects, we'll use:
1. Jest - JavaScript testing framework
2. React Native Testing Library - For component testing
3. Jest Expo - Expo-specific Jest utilities

## Implementation Steps
1. Install testing dependencies
2. Configure Jest
3. Set up test environment
4. Create sample test files
5. Add test scripts to package.json
6. Document testing procedures

## Running Tests
To run all tests:
```bash
npm test
```

To run tests in watch mode:
```bash
npm run test:watch
```

To run tests with coverage:
```bash
npm run test:coverage
```

## Test Configuration
We have two Jest configurations:
1. `jest.config.js` - For React Native component tests (currently having issues with Expo environment)
2. `jest.config.simple.js` - For simple JavaScript tests (working correctly)

## Test Structure
Tests should be placed in `__tests__` directories alongside the code they test:
```
src/
  components/
    Button.tsx
    __tests__/
      Button.test.tsx
  utils/
    math.ts
    __tests__/
      math.test.ts
```

## Writing Tests
For simple utility functions, use the standard Jest syntax:
```javascript
test('adds 1 + 2 to equal 3', () => {
  expect(1 + 2).toBe(3);
});
```

For React Native components, use React Native Testing Library:
```javascript
import { render, screen } from '@testing-library/react-native';
import MyComponent from '../MyComponent';

test('renders correctly', () => {
  render(<MyComponent />);
  expect(screen.getByText('Hello')).toBeTruthy();
});
```

## Todo List for Implementation
- [x] Install Jest and related testing dependencies
- [x] Create Jest configuration file
- [x] Set up test environment files
- [x] Create sample test files for components
- [x] Add test scripts to package.json
- [x] Document testing procedures
- [x] Verify setup with a simple test run
