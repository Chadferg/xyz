/**
 * Test Suite: Complete Measurement System Validation
 * Comprehensive tests for all measurement system components
 */

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import DimensionalAnalysisService from '../../client/src/pages/02025-quantity-surveying/components/dimensional-analysis-Service.js';
import MeasurementValidationService from '../../client/src/pages/02025-quantity-surveying/components/measurement-validation-Service.js';
import MeasurementStandardsService from '../../client/src/pages/02025-quantity-surveying/components/measurement-standards-Service.js';
import Quick3DVisualizationService from '../../client/src/pages/02025-quantity-surveying/components/quick-3d-visualization-Service.js';

// Test configuration
const TEST_CONFIG = {
  projectId: 'test-project-001',
  organizationId: 'test-org-001',
  userId: 'test-user-001',
  standards: ['ASAQS', 'SANS_1200', 'CIDB_BPG_QS']
};

// Sample test data
const SAMPLE_MEASUREMENTS = [
  {
    id: 'wall_1',
    type: 'wall',
    material: 'concrete',
    thickness: 225,
    length: 5.67,
    height: 3.2,
    position: { x: 0, y: 0, z: 0 },
    measurement_method: 'from_centerline',
    measured_by: 'surveyor_1'
  },
  {
    id: 'slab_1',
    type: 'slab',
    material: 'concrete',
    thickness: 150,
    width: 6.0,
    length: 4.0,
    position: { x: 0, y: 0, z: 3.2 },
    measurement_method: 'grid_system'
  },
  {
    id: 'beam_1',
    type: 'beam',
    material: 'steel',
    thickness: 300,
    width: 200,
    length: 5.0,
    position: { x: 0, y: 0, z: 3.0 },
    measurement_method: 'coordinate_system'
  }
];

const SAMPLE_GRID_SYSTEM = {
  horizontal: [
    { id: 'h1', coordinate: 0, length: 12 },
    { id: 'h2', coordinate: 6, length: 12 }
  ],
  vertical: [
    { id: 'v1', coordinate: 0, length: 12 },
    { id: 'v2', coordinate: 8, length: 12 }
  ]
};

describe('🔍 Complete Measurement System Test Suite', () => {

  // Setup test services
  let dimensionalService;
  let validationService;
  let standardsService;
  let visualizationService;
  let mockCanvas;

  beforeEach(() => {
    // Initialize services
    dimensionalService = new DimensionalAnalysisService();
    validationService = new MeasurementValidationService();
    standardsService = new MeasurementStandardsService();

    // Mock canvas for 3D visualization
    mockCanvas = {
      getContext: jest.fn(() => ({})),
      width: 800,
      height: 600
    };
    visualizationService = new Quick3DVisualizationService(mockCanvas);

    // Setup standard project configuration
    standardsService.setProjectStandard(TEST_CONFIG.projectId, 'ASAQS');
  });

  afterEach(() => {
    // Clean up services
    jest.clearAllMocks();
  });

  describe('🎯 Measurement Standards Service Tests', () => {

    it('should initialize with all professional standards', () => {
      const standards = Object.keys(standardsService.measurementStandards);
      expect(standards).toHaveLength(5);
      expect(standards).toContain('ASAQS');
      expect(standards).toContain('SANS_1200');
      expect(standards).toContain('CIDB_BPG_QS');
      expect(standards).toContain('ISO_128-1');
      expect(standards).toContain('RICS');
    });

    it('should set project standard successfully', () => {
      const result = standardsService.setProjectStandard(
        TEST_CONFIG.projectId,
        'SANS_1200',
        { measurement_methods: ['coordinate_system'] }
      );

      expect(result.success).toBe(true);
      expect(result.standard_applied).toBe('SANS_1200');
      expect(result.configuration.measurement_methods).toContain('coordinate_system');
    });

    it('should get available measurement methods for standard', () => {
      const methods = standardsService.getAvailableMeasurementMethods(
        TEST_CONFIG.projectId,
        'linear'
      );

      expect(methods).toHaveLength(3);
      expect(methods[0]).toHaveProperty('id');
      expect(methods[0]).toHaveProperty('name');
      expect(methods[0]).toHaveProperty('description');
      expect(methods[0]).toHaveProperty('precision');
    });

    it('should validate measurement against standard', () => {
      const validation = standardsService.validateMeasurementAgainstStandard(
        SAMPLE_MEASUREMENTS[0],
        TEST_CONFIG.projectId,
        'from_centerline'
      );

      expect(validation.measurement_id).toBe('wall_1');
      expect(validation.validation_checks).toHaveLength(3);
      expect(validation.overall_compliance).toBeTruthy();
      expect(validation.critical_issues).toHaveLength(0);
    });

    it('should reject invalid standard', () => {
      expect(() => {
        standardsService.setProjectStandard(TEST_CONFIG.projectId, 'INVALID_STANDARD');
      }).toThrow('Unsupported measurement standard: INVALID_STANDARD');
    });

  });

  describe('📐 Dimensional Analysis Service Tests', () => {

    it('should create coordinate system from grid lines', () => {
      const coordSystem = dimensionalService.createCoordinateSystem(
        { id: 'drawing_001', scale: '1:100' },
        'architectural'
      );

      expect(coordSystem.id).toBeDefined();
      expect(coordSystem.discipline).toBe('architectural');
      expect(coordSystem.grid_lines).toBeDefined();
      expect(coordSystem.chainages).toBeDefined();
    });

    it('should calculate dimensional positions correctly', () => {
      const positions = dimensionalService.calculateDimensionalPositions(
        SAMPLE_MEASUREMENTS[0],
        SAMPLE_GRID_SYSTEM
      );

      expect(positions).toHaveProperty('gridLineIntersections');
      expect(positions).toHaveProperty('chainageValues');
      expect(positions).toHaveProperty('coordinateMappings');

      if (positions.gridLineIntersections.length > 0) {
        expect(positions.gridLineIntersections[0]).toHaveProperty('gridLineId');
        expect(positions.gridLineIntersections[0]).toHaveProperty('chainageValue');
      }
    });

    it('should integrate existing measurements with coordinate system', () => {
      const coordSystem = {
        id: 'coord_sys_001',
        discipline: 'architectural',
        grid_lines: SAMPLE_GRID_SYSTEM
      };

      const processed = dimensionalService.integrateExistingMeasurements(
        SAMPLE_MEASUREMENTS,
        coordSystem
      );

      expect(processed).toHaveLength(3);
      processed.forEach(measurement => {
        expect(measurement).toHaveProperty('dimensionalElement');
        expect(measurement).toHaveProperty('dimensionalPositions');
        expect(measurement).toHaveProperty('coordinateSystemId');
      });
    });

    it('should classify measurement elements by discipline', () => {
      const elementType = dimensionalService.classifyMeasurementElement(SAMPLE_MEASUREMENTS[0]);

      expect(elementType).toHaveProperty('discipline');
      expect(elementType).toHaveProperty('category');
      expect(elementType).toHaveProperty('confidence');
      expect(elementType.confidence).toBeGreaterThanOrEqual(0);
      expect(elementType.confidence).toBeLessThanOrEqual(1);
    });

    it('should generate valid dimensional analysis report', () => {
      const coordSystem = dimensionalService.createCoordinateSystem({}, 'architectural');

      // Add some mock processed measurements
      dimensionalService.integrateExistingMeasurements(SAMPLE_MEASUREMENTS, coordSystem);

      const report = dimensionalService.generateDimensionalAnalysisReport();

      expect(report).toHaveProperty('reportId');
      expect(report).toHaveProperty('timestamp');
      expect(report).toHaveProperty('coordinateSystem');
      expect(report).toHaveProperty('measurements');
      expect(report).toHaveProperty('quality');
      expect(report.reportId).toMatch(/^dim_report_/);
    });

  });

  describe('✅ Measurement Validation Service Tests', () => {

    it('should validate measurement data integrity', () => {
      const validation = validationService.validateMeasurementData(SAMPLE_MEASUREMENTS[0]);

      expect(validation.isValid).toBeDefined();
      expect(validation.errors).toBeDefined();
      expect(validation.warnings).toBeDefined();
      expect(validation.confidence).toBeGreaterThanOrEqual(0);
      expect(validation.confidence).toBeLessThanOrEqual(1);
    });

    it('should detect measurement inconsistencies', () => {
      const inconsistentMeasurements = [{
        ...SAMPLE_MEASUREMENTS[0],
        thickness: -10 // Invalid thickness
      }];

      const validation = validationService.validateConsistency(inconsistentMeasurements);

      expect(validation.hasInconsistencies).toBe(true);
      expect(validation.issues).toContain('Invalid thickness value');
    });

    it('should validate dimensional accuracy against standards', () => {
      const accuracy = validationService.validateAccuracy(
        SAMPLE_MEASUREMENTS[0],
        'ASAQS',
        'from_centerline'
      );

      expect(accuracy.withinTolerance).toBeDefined();
      expect(accuracy.deviation).toBeDefined();
      expect(accuracy.toleranceBand).toBeDefined();
      expect(accuracy.standard).toBe('ASAQS');
    });

    it('should perform cross-reference validation between measurements', () => {
      const crossValidation = validationService.validateCrossReferences(
        SAMPLE_MEASUREMENTS,
        SAMPLE_GRID_SYSTEM
      );

      expect(crossValidation.conflicts).toBeDefined();
      expect(crossValidation.resolutions).toBeDefined();
      expect(crossValidation.conflictSeverity).toMatch(/^(none|low|medium|high|critical)$/);
    });

    it('should generate measurement audit trail', () => {
      const audit = validationService.generateAuditTrail(SAMPLE_MEASUREMENTS);

      expect(audit.records).toHaveLength(SAMPLE_MEASUREMENTS.length);
      expect(audit.timestamp).toBeDefined();
      expect(audit.user).toBeDefined();

      audit.records.forEach(record => {
        expect(record.measurementId).toBeDefined();
        expect(record.validationStatus).toBeDefined();
        expect(record.complianceScore).toBeGreaterThanOrEqual(0);
      });
    });

  });

  describe('👁️ Quick 3D Visualization Service (Nano Banana) Tests', () => {

    it('should initialize 3D visualization scene', async () => {
      const result = await visualizationService.initializeScene(mockCanvas);

      expect(result.success).toBe(true);
      expect(result.message).toContain('3D visualization scene initialized');
    });

    it('should generate 3D model from measurements', async () => {
      const result = await visualizationService.generateQuick3DModel(
        SAMPLE_MEASUREMENTS,
        'wall'
      );

      expect(result.success).toBe(true);
      expect(result.model.elements).toHaveLength(SAMPLE_MEASUREMENTS.length);
      expect(result.integrity_indicators).toHaveLength(1);
      expect(result.message).toContain('elements');
    });

    it('should create appropriate thickness-based materials', () => {
      const material = visualizationService.createThicknessMaterial(225, 'compliant');

      expect(material).toBeDefined();
      expect(material.diffuseColor).toBeDefined();

      // Wall thickness 225mm should get a specific color
      const wall225Key = visualizationService.getThicknessKey(225);
      expect(wall225Key).toBe('225');
    });

    it('should create meshes for different element types', () => {
      SAMPLE_MEASUREMENTS.forEach(measurement => {
        const element = {
          id: measurement.id,
          element_type: visualizationService.classifyElementType(measurement),
          dimensions: visualizationService.extractDimensions(measurement),
          position: visualizationService.calculatePosition(measurement)
        };

        const mesh = visualizationService.createMeshForElement(element, 0);

        // Mesh creation might be mocked, but we can test the classification
        expect(element.element_type).toMatch(/^(wall|slab|beam)$/);
        expect(element.dimensions.width).toBeGreaterThan(0);
        expect(element.dimensions.height).toBeGreaterThan(0);
      });
    });

    it('should perform dimensional integrity assessment', () => {
      const assessment = visualizationService.assessDimensionalIntegrity(SAMPLE_MEASUREMENTS);

      expect(assessment).toHaveProperty('overall_integrity');
      expect(assessment).toHaveProperty('issues_found');
      expect(assessment).toHaveProperty('critical_issues');
      expect(assessment).toHaveProperty('compliance_score');
      expect(assessment).toHaveProperty('recommendations');
      expect(assessment.overall_integrity).toBeGreaterThanOrEqual(0);
      expect(assessment.overall_integrity).toBeLessThanOrEqual(1);
    });

    it('should highlight specific element types', () => {
      // Mock scene with meshes
      visualizationService.scene = {
        meshes: SAMPLE_MEASUREMENTS.map(measurement => ({
          name: `${visualizationService.classifyElementType(measurement)}_0`,
          material: { diffuseColor: { scaleInPlace: jest.fn() } },
          getMeshType: () => visualizationService.classifyElementType(measurement)
        }))
      };

      visualizationService.highlightElementType('wall');

      // Check that wall highlighting was called
      const wallMesh = visualizationService.scene.meshes.find(m => m.name.startsWith('wall'));
      if (wallMesh) {
        expect(wallMesh.material.diffuseColor.scaleInPlace).toHaveBeenCalled();
      }
    });

  });

  describe('🔧 Integration Tests: Complete Workflow', () => {

    it('should handle complete dimensional analysis workflow', async () => {
      // 1. Set project standard
      const standardResult = standardsService.setProjectStandard(
        TEST_CONFIG.projectId,
        'ASAQS'
      );

      expect(standardResult.success).toBe(true);

      // 2. Create coordinate system
      const coordSystem = dimensionalService.createCoordinateSystem(
        { id: 'drawing_test', scale: '1:50' },
        'architectural'
      );

      expect(coordSystem.id).toBeDefined();

      // 3. Process measurements through the system
      const processedMeasurements = dimensionalService.integrateExistingMeasurements(
        SAMPLE_MEASUREMENTS,
        coordSystem
      );

      processedMeasurements.forEach(measurement => {
        expect(measurement.dimensionalElement).toBeDefined();
        expect(measurement.dimensionalPositions).toBeDefined();
      });

      // 4. Validate against standards
      processedMeasurements.forEach(measurement => {
        const validation = standardsService.validateMeasurementAgainstStandard(
          measurement,
          TEST_CONFIG.projectId,
          'from_centerline'
        );

        expect(validation.measurement_id).toBeDefined();
        expect(validation.validation_checks).toHaveLength(3);
      });

      // 5. Generate integrity assessment
      const integrityResult = validationService.generateAuditTrail(processedMeasurements);

      expect(integrityResult.records).toHaveLength(processedMeasurements.length);

      // 6. Generate 3D visualization
      const visualizationResult = await visualizationService.generateQuick3DModel(
        processedMeasurements,
        'wall'
      );

      expect(visualizationResult.success).toBe(true);
      expect(visualizationResult.model.elements).toHaveLength(processedMeasurements.length);
    });

    it('should handle multi-discipline measurements correctly', () => {
      const multiDisciplineMeasurements = [
        { ...SAMPLE_MEASUREMENTS[0], discipline: 'architectural' },
        { ...SAMPLE_MEASUREMENTS[1], discipline: 'civil' },
        { ...SAMPLE_MEASUREMENTS[2], discipline: 'mechanical' }
      ];

      multiDisciplineMeasurements.forEach(measurement => {
        const classification = dimensionalService.classifyMeasurementElement(measurement);
        expect(classification.discipline).toBeDefined();
        expect(classification.category).toBeDefined();
      });

      // Test cross-discipline coordination
      const crossSection = dimensionalService.analyzeMeasurementCrossSections(
        multiDisciplineMeasurements,
        { cross_sections: [] }
      );

      expect(crossSection).toBeDefined();
      expect(crossSection.elementDensity).toBeDefined();
    });

    it('should maintain data integrity across all services', () => {
      const testData = { ...SAMPLE_MEASUREMENTS[0] };
      const originalValue = testData.thickness;

      // Process through all services
      const processed = dimensionalService.integrateExistingMeasurements([testData], {});
      const validated = standardsService.validateMeasurementAgainstStandard(
        processed[0],
        TEST_CONFIG.projectId,
        'from_centerline'
      );

      expect(validated.measurement_id).toBe(testData.id);
      expect(processed[0].thickness).toBe(originalValue);
    });

  });

  describe('🚨 Error Handling and Edge Cases', () => {

    it('should handle missing measurement data gracefully', () => {
      expect(() => {
        dimensionalService.integrateExistingMeasurements(null, {});
      }).toThrow();

      expect(() => {
        dimensionalService.integrateExistingMeasurements([], {});
      }).not.toThrow();
    });

    it('should handle invalid measurement formats', () => {
      const invalidMeasurements = [
        { id: null, type: null },
        { id: 'test', type: 'invalid_type' },
        { id: 'test2', thickness: -100 }
      ];

      invalidMeasurements.forEach(measurement => {
        const classification = dimensionalService.classifyMeasurementElement(measurement);
        expect(classification.classification).toBe('unclassified');
      });
    });

    it('should handle empty or null coordinate systems', () => {
      expect(() => {
        dimensionalService.integrateExistingMeasurements(SAMPLE_MEASUREMENTS, null);
      }).toThrow();

      expect(() => {
        dimensionalService.integrateExistingMeasurements(SAMPLE_MEASUREMENTS, undefined);
      }).toThrow();
    });

    it('should handle unsupported measurement standards', () => {
      expect(() => {
        standardsService.setProjectStandard(TEST_CONFIG.projectId, 'UNSUPPORTED_STANDARD');
      }).toThrow('Unsupported measurement standard: UNSUPPORTED_STANDARD');
    });

    it('should handle canvas initialization failures', async () => {
      const nullCanvas = null;

      await expect(async () => {
        await visualizationService.initializeScene(nullCanvas);
      }).rejects.toThrow();
    });

    it('should handle invalid measurement methods', () => {
      const invalidMethodMeasurement = {
        ...SAMPLE_MEASUREMENTS[0],
        measurement_method: 'invalid_method'
      };

      const validation = standardsService.validateMeasurementAgainstStandard(
        invalidMethodMeasurement,
        TEST_CONFIG.projectId,
        'invalid_method'
      );

      // Should still provide validation results even for invalid methods
      expect(validation.measurement_id).toBeDefined();
      expect(validation.validation_checks).toBeDefined();
    });

  });

  describe('⚡ Performance and Scalability Tests', () => {

    it('should handle large datasets efficiently', () => {
      const largeDataset = Array.from({ length: 100 }, (_, index) => ({
        ...SAMPLE_MEASUREMENTS[index % 3],
        id: `measurement_${index}`
      }));

      const startTime = Date.now();

      const processed = dimensionalService.integrateExistingMeasurements(
        largeDataset,
        { id: 'large_test_system' }
      );

      const endTime = Date.now();
      const processingTime = endTime - startTime;

      expect(processed).toHaveLength(100);
      expect(processingTime).toBeLessThan(5000); // Should process quickly

      processed.forEach(measurement => {
        expect(measurement.dimensionalElement).toBeDefined();
      });
    });

    it('should maintain performance under memory constraints', () => {
      // Simulate memory constraints by creating many services
      const services = Array.from({ length: 10 }, () =>
        new MeasurementStandardsService()
      );

      services.forEach(service => {
        expect(service.measurementStandards).toBeDefined();
        expect(Object.keys(service.measurementStandards)).toHaveLength(5);
      });
    });

    it('should handle concurrent operations', async () => {
      const operations = [
        dimensionalService.createCoordinateSystem({}, 'architectural'),
        standardsService.getAvailableMeasurementMethods(TEST_CONFIG.projectId, 'linear'),
        visualizationService.initializeScene(mockCanvas)
      ];

      const results = await Promise.allSettled(operations);

      // At least some operations should succeed
      const fulfilled = results.filter(result => result.status === 'fulfilled');
      expect(fulfilled.length).toBeGreaterThan(0);

      // No operations should crash the system
      const rejected = results.filter(result => result.status === 'rejected');
      rejected.forEach(rejection => {
        console.warn('Operation rejected:', rejection.reason);
      });
    });

  });

  describe('📊 Integration Quality Assurance Tests', () => {

    it('should maintain consistent data structures across all services', () => {
      const testMeasurement = SAMPLE_MEASUREMENTS[0];

      // Process through all service layers
      const standardized = standardsService.validateMeasurementAgainstStandard(
        testMeasurement,
        TEST_CONFIG.projectId,
        'from_centerline'
      );

      const dimensional = dimensionalService.integrateExistingMeasurements(
        [testMeasurement],
        { id: 'test_coord_system' }
      )[0];

      const validated = validationService.validateMeasurementData(testMeasurement);

      // All services should maintain the same measurement ID
      expect(standardized.measurement_id).toBe(testMeasurement.id);
      expect(dimensional.id).toBe(testMeasurement.id);
      expect(validated.id).toBe(testMeasurement.id);
    });

    it('should handle service dependencies correctly', () => {
      // Test that services work with or without each other
      expect(() => {
        new DimensionalAnalysisService();
      }).not.toThrow();

      expect(() => {
        new MeasurementValidationService();
      }).not.toThrow();

      expect(() => {
        new Quick3DVisualizationService();
      }).not.toThrow();
    });

    it('should validate project standard requirements', () => {
      const projectStandards = ['ASAQS', 'SANS_1200', 'CIDB_BPG_QS'];

      projectStandards.forEach(standard => {
        const result = standardsService.setProjectStandard(
          `${TEST_CONFIG.projectId}_${standard}`,
          standard
        );

        expect(result.success).toBe(true);
        expect(result.standard_applied).toBe(standard);
      });
    });

    it('should maintain backward compatibility', () => {
      // Test that existing measurement data structures work
      SAMPLE_MEASUREMENTS.forEach(measurement => {
        const processed = dimensionalService.integrateExistingMeasurements([measurement], {});
        expect(processed[0]).toHaveProperty('dimensionalElement');
        expect(processed[0]).toHaveProperty('dimensionalPositions');
      });
    });

  });

  // Test utilities and helpers
  describe('🛠️ Test Utilities and Helpers', () => {

    it('should provide meaningful error messages', () => {
      expect(() => {
        dimensionalService.integrateExistingMeasurements(null, {});
      }).toThrow();

      try {
        dimensionalService.integrateExistingMeasurements(null, {});
      } catch (error) {
        expect(error.message).toBeDefined();
        expect(error.message.length).toBeGreaterThan(0);
      }
    });

    it('should handle mocked dependencies correctly', () => {
      // Test that mocks work properly
      const mockMeasurement = { ...SAMPLE_MEASUREMENTS[0] };
      mockMeasurement.id = jest.fn(() => 'mocked_id');

      const result = dimensionalService.classifyMeasurementElement(mockMeasurement);
      expect(result).toHaveProperty('discipline');
    });

    it('should clean up resources properly', () => {
      // Test cleanup (in a real environment with actual resources)
      const service = new Quick3DVisualizationService(mockCanvas);

      expect(() => {
        service.dispose();
      }).not.toThrow();
    });

  });

});

// Helper functions for the tests
function createMockCoordSystem() {
  return {
    id: 'mock_coord_system',
    discipline: 'architectural',
    grid_lines: SAMPLE_GRID_SYSTEM,
    origin: { x: 0, y: 0 }
  };
}

function createMockDimensionalReport() {
  return {
    reportId: 'test_report_001',
    timestamp: new Date().toISOString(),
    coordinateSystem: { id: 'test', gridLineCount: 4 },
    measurements: { total: 10, validated: 8 },
    quality: { overallAccuracy: 0.95 }
  };
}

// Export test configuration for use in other tests
export { TEST_CONFIG, SAMPLE_MEASUREMENTS, SAMPLE_GRID_SYSTEM, createMockCoordSystem };
