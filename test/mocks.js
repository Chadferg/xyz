/**
 * Test Mocks Configuration
 * Mocks for external dependencies and libraries
 */

// Mock Babylon.js for 3D visualization tests
jest.mock('@babylonjs/core', () => ({
  Vector3: jest.fn().mockImplementation((x, y, z) => ({
    x, y, z,
    add: jest.fn().mockReturnThis(),
    scaleInPlace: jest.fn().mockReturnThis()
  })),

  Color3: jest.fn().mockImplementation((r, g, b) => ({
    r, g, b,
    scaleInPlace: jest.fn().mockReturnThis(),
    FromHexString: jest.fn().mockImplementation((hex) => ({
      r: 1, g: 0, b: 0,
      scaleInPlace: jest.fn().mockReturnThis()
    }))
  })),

  MeshBuilder: {
    CreateBox: jest.fn().mockImplementation((name, options, scene) => ({
      name,
      scaling: {
        x: options.width,
        y: options.height,
        z: options.depth
      },
      position: { x: 0, y: 0, z: 0 },
      billBoardMode: null,
      isVisible: true,
      material: null
    })),

    CreateCylinder: jest.fn().mockImplementation((name, options, scene) => ({
      name,
      scaling: { x: 1, y: options.height, z: 1 },
      position: { x: 0, y: 0, z: 0 },
      billBoardMode: null,
      isVisible: true,
      material: null
    })),

    CreateGround: jest.fn().mockImplementation((name, options, scene) => ({
      name,
      scaling: { x: options.width, y: 1, z: options.height },
      position: { x: 0, y: 0, z: 0 },
      billBoardMode: null,
      isVisible: true,
      material: null
    })),

    CreatePlane: jest.fn().mockImplementation((name, options, scene) => ({
      name,
      scaling: { x: options.size, y: options.size, z: 1 },
      position: { x: 0, y: 0, z: 0 },
      billBoardMode: 'point',
      isVisible: true,
      material: null
    })),

    CreateSphere: jest.fn().mockImplementation((name, options, scene) => ({
      name,
      scaling: { x: options.diameter, y: options.diameter, z: options.diameter },
      position: { x: 0, y: 0, z: 0 },
      billBoardMode: null,
      isVisible: true,
      material: null
    }))
  },

  StandardMaterial: jest.fn().mockImplementation((name, scene) => ({
    name,
    diffuseColor: new Color3(0.5, 0.5, 0.5),
    specularColor: new Color3(0.2, 0.2, 0.2),
    emissiveColor: new Color3(0, 0, 0),
    alpha: 1,
    transparencyMode: 0,
    roughness: 0.5,
    metallic: 0,

    scaleInPlace: jest.fn().mockReturnThis(),
    clone: jest.fn()
  })),

  ArcRotateCamera: jest.fn().mockImplementation((name, alpha, beta, radius, target, scene) => ({
    name,
    target,
    radius,
    lowerAlphaLimit: null,
    upperAlphaLimit: null,
    lowerBetaLimit: Math.PI * 0.025,
    upperBetaLimit: Math.PI * 0.475,
    lowerRadiusLimit: 2,
    upperRadiusLimit: 50,
    attachControls: jest.fn(),
    minZ: 0.1,
    maxZ: 1000
  })),

  HemisphericLight: jest.fn().mockImplementation((name, direction, scene) => ({
    name,
    diffuse: new Color3(0.8, 0.8, 0.8),
    intensity: 0.7,
    groundColor: new Color3(0.2, 0.2, 0.2)
  })),

  DirectionalLight: jest.fn().mockImplementation((name, direction, scene) => ({
    name,
    diffuse: new Color3(1, 1, 1),
    intensity: 0.5,
    shadowEnabled: true
  })),

  Scene: jest.fn().mockImplementation(() => ({
    meshes: [],
    cameras: [],
    lights: [],
    clearColor: new Color3(0.95, 0.95, 1.0),
    render: jest.fn(),

    registerBeforeRender: jest.fn(),
    unregisterBeforeRender: jest.fn(),

    addListener: jest.fn(),
    removeListener: jest.fn()
  })),

  Engine: jest.fn().mockImplementation((canvas, antialiasing) => ({
    dispose: jest.fn(),
    getRenderingCanvas: () => canvas,
    getRenderWidth: () => canvas.width,
    getRenderHeight: () => canvas.height
  })),

  MATERIAL_ALPHABLEND: 0,
  Mesh: {
    BILLBOARDMODE_ALL: 'point',
    BILLBOARDMODE_Y: 'none'
  }
}));

// Mock GUI module for dimension labels
jest.mock('@babylonjs/gui', () => ({
  TextBlock: jest.fn().mockImplementation(() => ({
    text: '',
    color: 'white',
    fontSize: 14,
    textHorizontalAlignment: 0,
    textVerticalAlignment: 0
  })),

  AdvancedDynamicTexture: {
    CreateFullscreenUI: jest.fn().mockReturnValue({
      addControl: jest.fn(),
      removeControl: jest.fn()
    })
  }
}));

// Mock React Bootstrap components
jest.mock('react-bootstrap', () => ({
  Card: ({ children, ...props }) => `<Card ${JSON.stringify(props)}>${children}</Card>`,
  CardBody: ({ children, ...props }) => `<CardBody ${JSON.stringify(props)}>${children}</CardBody>`,
  CardHeader: ({ children, ...props }) => `<CardHeader ${JSON.stringify(props)}>${children}</CardHeader>`,

  Button: ({ children, onClick, ...props }) => `<Button ${JSON.stringify(props)} onClick="${typeof onClick === 'function'}">${children}</Button>`,
  Form: ({ children, ...props }) => `<Form ${JSON.stringify(props)}>${children}</Form>`,
  FormSelect: ({ children, onChange, value, ...props }) => `<FormSelect value="${value}" ${JSON.stringify(props)}>${children}</FormSelect>`,
  FormControl: ({ onChange, value, ...props }) => `<FormControl value="${value}" ${JSON.stringify(props)}></FormControl>`,
  FormGroup: ({ children, ...props }) => `<FormGroup ${JSON.stringify(props)}>${children}</FormGroup>`,

  Table: ({ children, ...props }) => `<Table ${JSON.stringify(props)}>${children}</Table>`,
  TableHead: ({ children, ...props }) => `<TableHead ${JSON.stringify(props)}>${children}</TableHead>`,
  TableBody: ({ children, ...props }) => `<TableBody ${JSON.stringify(props)}>${children}</TableBody>`,
  TableRow: ({ children, ...props }) => `<TableRow ${JSON.stringify(props)}>${children}</TableRow>`,
  TableCell: ({ children, ...props }) => `<TableCell ${JSON.stringify(props)}>${children}</TableCell>`,

  Row: ({ children, ...props }) => `<Row ${JSON.stringify(props)}>${children}</Row>`,
  Col: ({ children, ...props }) => `<Col ${JSON.stringify(props)}>${children}</Col>`,

  Badge: ({ children, variant, ...props }) => `<Badge variant="${variant}" ${JSON.stringify(props)}>${children}</Badge>`,

  Modal: ({ children, show, onHide, size, ...props }) =>
    `<Modal show="${show}" size="${size}" ${JSON.stringify(props)}>${children}</Modal>`,
  ModalHeader: ({ children, ...props }) => `<ModalHeader ${JSON.stringify(props)}>${children}</ModalHeader>`,
  ModalBody: ({ children, ...props }) => `<ModalBody ${JSON.stringify(props)}>${children}</ModalBody>`,
  ModalFooter: ({ children, ...props }) => `<ModalFooter ${JSON.stringify(props)}>${children}</ModalFooter>`,
  ModalTitle: ({ children, ...props }) => `<ModalTitle ${JSON.stringify(props)}>${children}</ModalTitle>`,

  Alert: ({ children, variant, ...props }) => `<Alert variant="${variant}" ${JSON.stringify(props)}>${children}</Alert>`,

  ProgressBar: ({ value, ...props }) =>
    `<ProgressBar value="${value}" ${JSON.stringify(props)}></ProgressBar>`,

  ListGroup: ({ children, ...props }) => `<ListGroup ${JSON.stringify(props)}>${children}</ListGroup>`,
  ListGroupItem: ({ children, ...props }) => `<ListGroupItem ${JSON.stringify(props)}>${children}</ListGroupItem>`,


}));

// Mock React
jest.mock('react', () => ({
  ...jest.requireActual('react'),
  useState: jest.fn(),
  useEffect: jest.fn(),
  useRef: jest.fn(),
  useCallback: jest.fn(),
  memo: jest.fn(),
  forwardRef: jest.fn()
}));

// Mock DOM elements
Object.defineProperty(window, 'document', {
  value: {
    createElement: jest.fn((tag) => ({
      tagName: tag.toUpperCase(),
      classList: {
        add: jest.fn(),
        remove: jest.fn(),
        contains: jest.fn(),
        toggle: jest.fn()
      },
      style: {},
      childNodes: [],
      appendChild: jest.fn(),
      removeChild: jest.fn(),
      setAttribute: jest.fn(),
      getAttribute: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn()
    })),
    getElementById: jest.fn(),
    querySelector: jest.fn(),
    querySelectorAll: jest.fn(() => []),
    createElementNS: jest.fn()
  }
});

Object.defineProperty(window, 'canvas', {
  value: {
    getContext: jest.fn(() => ({
      fillRect: jest.fn(),
      clearRect: jest.fn(),
      fillText: jest.fn(),
      measureText: jest.fn(() => ({ width: 0 }))
    })),
    width: 800,
    height: 600,
    style: {}
  }
});

// Global error handling
process.on('unhandledRejection', (reason) => {
  console.warn('Unhandled promise rejection in test:', reason);
  // Don't crash the test runner
});

process.on('uncaughtException', (error) => {
  console.warn('Uncaught exception in test:', error);
  // Don't crash the test runner
});
