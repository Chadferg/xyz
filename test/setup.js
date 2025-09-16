/**
 * Jest Test Setup File
 * Global test configurations and utilities
 */

// Mock window.console methods to reduce noise
const originalConsole = global.console;
global.console = {
  ...originalConsole,
  warn: jest.fn(),
  error: jest.fn(),
  info: jest.fn(),
  debug: jest.fn()
};

// Global test utilities
global.testUtils = {
  // Generate mock DOM elements
  createMockElement: (tagName = 'div', options = {}) => {
    const element = document.createElement(tagName);
    Object.assign(element, options);
    return element;
  },

  // Mock canvas context
  createMockCanvas: () => ({
    getContext: jest.fn(() => ({
      fillRect: jest.fn(),
      clearRect: jest.fn(),
      getImageData: jest.fn()(() => ({ data: new Uint8ClampedArray(4) })),
      putImageData: jest.fn(),
      createImageData: jest.fn(() => ({ data: new Uint8ClampedArray(4) })),
      setTransform: jest.fn(),
      drawImage: jest.fn(),
      save: jest.fn(),
      restore: jest.fn(),
      beginPath: jest.fn(),
      moveTo: jest.fn(),
      lineTo: jest.fn(),
      closePath: jest.fn(),
      stroke: jest.fn(),
      fill: jest.fn(),
      arc: jest.fn(),
      rect: jest.fn()
    })),
    width: 800,
    height: 600,
    style: {}
  }),

  // Mock measurement data
  createMockMeasurement: (id = 'test_measurement', overrides = {}) => ({
    id,
    type: 'wall',
    material: 'concrete',
    thickness: 225,
    length: 5.67,
    height: 3.2,
    position: { x: 0, y: 0, z: 0 },
    measurement_method: 'from_centerline',
    measured_by: 'surveyor_1',
    ...overrides
  }),

  // Mock coordinate system
  createMockCoordSystem: (id = 'test_coord_system', discipline = 'architectural') => ({
    id,
    discipline,
    grid_lines: {
      horizontal: [
        { id: 'h1', coordinate: 0, length: 12 },
        { id: 'h2', coordinate: 6, length: 12 }
      ],
      vertical: [
        { id: 'v1', coordinate: 0, length: 12 },
        { id: 'v2', coordinate: 8, length: 12 }
      ]
    },
    chainages: [],
    intersections: {}
  }),

  // Cleanup function
  cleanup: () => {
    // Clean up after each test
    jest.clearAllMocks();

    // Restore console if needed
    if (global.restoreConsole) {
      global.console = originalConsole;
    }
  }
};

// Before all tests
beforeAll(() => {
  // Setup global environment
  process.env.NODE_ENV = 'test';

  // Mock window methods
  if (typeof window !== 'undefined') {
    window.requestAnimationFrame = jest.fn((cb) => setTimeout(cb, 16));
    window.cancelAnimationFrame = jest.fn();
  }
});

// After all tests
afterAll(() => {
  global.testUtils.cleanup();
});

// Before each test
beforeEach(() => {
  // Clear mocks
  jest.clearAllMocks();

  // Reset any global state
});

// After each test
afterEach(() => {
  // Clean up
  global.testUtils.cleanup();
});

// Export test utilities
module.exports = global.testUtils;
