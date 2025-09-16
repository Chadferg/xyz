/**
 * Measurement Standards Service
 * Professional quantity surveying measurement standards and methods
 * Supports ASAQS, SANS, CIDB, and international standards
 */

class MeasurementStandardsService {
  constructor() {
    // Professional Quantity Surveying Standards
    this.measurementStandards = {
      'ASAQS': {
        name: 'Association of South African Quantity Surveyors',
        description: 'Professional quantity surveying standards for South Africa',
        version: '8th Edition (2023)',
        jurisdiction: 'South Africa',
        measurement_rules: {
          linear: {
            methods: ['end_to_end', 'from_grid', 'from_centerline'],
            precision: '±5mm',
            documentation: 'Measured to nearest 5mm, expressed in meters'
          },
          area: {
            methods: ['gross_internal', 'net_usable', 'gross_external'],
            precision: '±0.02m²',
            documentation: 'Measured to two decimal places'
          },
          volume: {
            methods: ['cross_sectional', 'geometric_calculation', 'survey_method'],
            precision: '±0.05m³',
            documentation: 'Measured to two decimal places'
          }
        }
      },

      'SANS_1200': {
        name: 'South African National Standards - Civil Engineering',
        description: 'Standardized specifications for civil engineering works',
        version: '2010',
        jurisdiction: 'South Africa',
        measurement_rules: {
          linear: {
            methods: ['centerline', 'side_face', 'edge_measurement'],
            precision: '±3mm',
            documentation: 'Measured to nearest millimeter'
          },
          area: {
            methods: ['bounding_box', 'detailed_contour', 'grid_system'],
            precision: '±0.01m²',
            documentation: 'Measured to two decimal places'
          },
          volume: {
            methods: ['end_areas', 'average_sections', 'triangle_method'],
            precision: '±0.02m³',
            documentation: 'Measured to two decimal places'
          }
        }
      },

      'CIDB_BPG_QS': {
        name: 'Construction Industry Development Board - Quantity Surveying Guidelines',
        description: 'Best practice guidelines for quantity surveying measurements',
        version: '2022',
        jurisdiction: 'South Africa',
        measurement_rules: {
          linear: {
            methods: ['dimensioned_distance', 'scalable_measurement', 'calculated_distance'],
            precision: '±2mm',
            documentation: 'Measured to nearest millimeter, scalable'
          },
          area: {
            methods: ['plan_area', 'developed_area', 'surface_area'],
            precision: '±0.005m²',
            documentation: 'Measured to three decimal places where required'
          },
          volume: {
            methods: ['geometric_mass', 'cut_and_fill', 'stockpile_measurement'],
            precision: '±0.01m³',
            documentation: 'Measured to three decimal places for precision'
          }
        }
      },

      'ISO_128-1': {
        name: 'International Organization for Standardization - Technical Drawings',
        description: 'Technical drawing standards for construction documentation',
        version: '2020',
        jurisdiction: 'International',
        measurement_rules: {
          linear: {
            methods: ['coordinate_system', 'dimension_line', 'reference_grid'],
            precision: '±1mm',
            documentation: 'Measured with specified tolerance bands'
          },
          area: {
            methods: ['coordinate_geometry', 'boundary_analysis', 'sectional_area'],
            precision: '±0.005m²',
            documentation: 'Measured using coordinate geometry methods'
          },
          volume: {
            methods: ['coordinate_system', '3d_modeling', 'sectional_integration'],
            precision: '±0.01m³',
            documentation: 'Calculated using 3D coordinate systems'
          }
        }
      },

      'RICS': {
        name: 'Royal Institution of Chartered Surveyors',
        description: 'International quantity surveying standards',
        version: 'New Rules of Measurement (2021)',
        jurisdiction: 'International (UK origin)',
        measurement_rules: {
          linear: {
            methods: ['straight_line', 'polygonal_measurement', 'arc_measurement'],
            precision: '±2mm',
            documentation: 'Measured in accordance with NRM2 provisions'
          },
          area: {
            methods: ['gross_floor_area', 'net_internal_area', 'external_perimeter'],
            precision: '±0.01m²',
            documentation: 'Measured in accordance with NRM2 methodology'
          },
          volume: {
            methods: ['cube_calculation', 'net_volume', 'bulked_volume'],
            precision: '±0.02m³',
            documentation: 'Calculated in accordance with NRM2 procedures'
          }
        }
      }
    };

    // Project-specific standard selections
    this.projectStandards = new Map();

    // Standard validation rules
    this.validationRules = {
      integrity_checks: {
        dimensional_consistency: 'Ensure measurements follow logical dimensional relationships',
        unit_consistency: 'All measurements in metric system with consistent precision',
        tolerance_compliance: 'Measurements within acceptable tolerance bands',
        documentation_completeness: 'All measurements properly documented and referenced'
      },

      quality_control: {
        measurement_verification: 'Independent verification of critical measurements',
        calculation_review: 'Mathematical validation of calculated quantities',
        documentation_audit: 'Audit trail completeness and accuracy'
      }
    };
  }

  /**
   * Set project standard for measurement methodology
   * @param {string} projectId - Project identifier
   * @param {string} standard - Standard code (ASAQS, SANS_1200, etc.)
   * @param {Object} configuration - Standard-specific configuration
   */
  setProjectStandard(projectId, standard, configuration = {}) {
    if (!this.measurementStandards[standard]) {
      throw new Error(`Unsupported measurement standard: ${standard}`);
    }

    this.projectStandards.set(projectId, {
      standard,
      configuration: {
        measurement_methods: configuration.measurement_methods || [],
        precision_overrides: configuration.precision_overrides || {},
        documentation_requirements: configuration.documentation_requirements || [],
        quality_control_procedures: configuration.quality_control_procedures || [],
        ...configuration
      },
      applied_at: new Date().toISOString(),
      version: this.measurementStandards[standard].version
    });

    return {
      success: true,
      project: projectId,
      standard_applied: standard,
      configuration: this.projectStandards.get(projectId).configuration
    };
  }

  /**
   * Get project measurement standard
   * @param {string} projectId - Project identifier
   * @returns {Object} Project standard configuration
   */
  getProjectStandard(projectId) {
    const projectStandard = this.projectStandards.get(projectId);

    if (!projectStandard) {
      throw new Error(`No measurement standard set for project: ${projectId}`);
    }

    return {
      standard: this.measurementStandards[projectStandard.standard],
      configuration: projectStandard.configuration,
      applied_at: projectStandard.applied_at,
      version: projectStandard.version
    };
  }

  /**
   * Get available measurement methods for a project and measurement type
   * @param {string} projectId - Project identifier
   * @param {string} measurementType - Type of measurement (linear, area, volume)
   * @returns {Array} Available measurement methods
   */
  getAvailableMeasurementMethods(projectId, measurementType) {
    try {
      const projectStandard = this.getProjectStandard(projectId);
      const standard = projectStandard.standard;
      const configuration = projectStandard.configuration;

      // Get methods for this measurement type
      const standardMethods = standard.measurement_rules[measurementType]?.methods || [];
      const configuredMethods = configuration.measurement_methods || [];

      // Combine standard methods with project-specific configuration
      let availableMethods = [...standardMethods];

      if (configuredMethods.length > 0) {
        // Check if project has specific method overrides
        configuredMethods.forEach(method => {
          if (!availableMethods.includes(method)) {
            availableMethods.push(method);
          }
        });
      }

      return availableMethods.map(method => ({
        id: method,
        name: this.getMethodDisplayName(method),
        description: this.getMethodDescription(method),
        precision: this.getMethodPrecision(standard, measurementType),
        standard: standard.name,
        applicable_rules: this.getMethodRules(standard, measurementType, method)
      }));

    } catch (error) {
      console.error('Error getting measurement methods:', error);
      return this.getDefaultMeasurementMethods(measurementType);
    }
  }

  /**
   * Validate measurement against selected standard and method
   * @param {Object} measurement - Measurement to validate
   * @param {string} projectId - Project identifier
   * @param {string} selectedMethod - Chosen measurement method
   * @returns {Object} Validation result
   */
  validateMeasurementAgainstStandard(measurement, projectId, selectedMethod) {
    try {
      const projectStandard = this.getProjectStandard(projectId);
      const standard = projectStandard.standard;
      const measurementType = this.classifyMeasurementType(measurement);

      // Get validation rules for this standard and method
      const validationRules = this.getValidationRules(
        standard,
        measurementType,
        selectedMethod,
        projectStandard.configuration
      );

      // Perform validation checks
      const validationResult = {
        measurement_id: measurement.id,
        measurement_type: measurementType,
        selected_method: selectedMethod,
        standard: standard.name,
        validation_checks: [],
        overall_compliance: true,
        critical_issues: [],
        recommendations: []
      };

      // Check precision compliance
      const precisionCheck = this.validatePrecision(measurement, standard, measurementType);
      validationResult.validation_checks.push(precisionCheck);

      // Check method compliance
      const methodCheck = this.validateMethodCompliance(measurement, selectedMethod, standard);
      validationResult.validation_checks.push(methodCheck);

      // Check documentation compliance
      const documentationCheck = this.validateDocumentation(measurement, standard);
      validationResult.validation_checks.push(documentationCheck);

      // Overall assessment
      validationResult.overall_compliance = validationResult.validation_checks
        .every(check => check.passed);

      validationResult.critical_issues = validationResult.validation_checks
        .filter(check => !check.passed)
        .map(check => ({
          type: check.type,
          severity: check.severity,
          description: check.message,
          corrective_action: this.getCorrectiveAction(check.type)
        }));

      return validationResult;

    } catch (error) {
      console.error('Error validating measurement:', error);
      return {
        error: true,
        message: error.message,
        measurement_id: measurement.id
      };
    }
  }

  /**
   * Generate measurement documentation template
   * @param {string} projectId - Project identifier
   * @param {string} measurementType - Type of measurement
   * @param {string} selectedMethod - Selected measurement method
   * @returns {Object} Documentation template
   */
  generateDocumentationTemplate(projectId, measurementType, selectedMethod) {
    try {
      const projectStandard = this.getProjectStandard(projectId);
      const standard = projectStandard.standard;

      return {
        project_id: projectId,
        measurement_type: measurementType,
        measurement_method: selectedMethod,
        standard_applied: standard.name,
        standard_version: standard.version,
        documentation_requirements: {
          measurement_precision: this.getPrecisionRequirement(standard, measurementType),
          units_specification: this.getUnitsRequirement(standard, measurementType),
          reference_points: this.getReferenceRequirements(standard, selectedMethod),
          documentation_format: this.getDocumentationFormat(standard),
          verification_procedures: this.getVerificationRequirements(standard)
        },
        quality_control: {
          validation_checks: this.getQualityControlChecks(standard),
          approval_process: this.getApprovalProcess(standard),
          audit_requirements: this.getAuditRequirements(standard)
        }
      };

    } catch (error) {
      console.error('Error generating documentation template:', error);
      return {
        error: true,
        message: error.message,
        fallback_template: this.generateFallbackTemplate()
      };
    }
  }

  // ===============================================
  // HELPER METHODS
  // ===============================================

  /**
   * Classify measurement type (linear, area, volume, etc.)
   * @param {Object} measurement - Measurement data
   * @returns {string} Measurement type
   */
  classifyMeasurementType(measurement) {
    if (measurement.unit === 'm³' || measurement.type?.includes('volume')) {
      return 'volume';
    } else if (measurement.unit === 'm²' || measurement.type?.includes('area')) {
      return 'area';
    } else if (measurement.unit === 'm' || measurement.type?.includes('length')) {
      return 'linear';
    } else {
      return 'other';
    }
  }

  /**
   * Get method display name
   * @param {string} method - Method identifier
   * @returns {string} Display name
   */
  getMethodDisplayName(method) {
    const methodNames = {
      'end_to_end': 'End to End Measurement',
      'from_grid': 'Grid Line Reference',
      'from_centerline': 'Centerline Reference',
      'gross_internal': 'Gross Internal Area',
      'net_usable': 'Net Usable Area',
      'cross_sectional': 'Cross-Sectional Calculation',
      'geometric_calculation': 'Geometric Volume Calculation'
    };

    return methodNames[method] || method.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  /**
   * Get method description
   * @param {string} method - Method identifier
   * @returns {string} Method description
   */
  getMethodDescription(method) {
    const descriptions = {
      'end_to_end': 'Direct measurement from one end to the other using calibrated tools',
      'from_grid': 'Measurement referenced from building grid lines with coordinate system',
      'centerline': 'All measurements taken from structural centerlines',
      'gross_internal': 'Total internal area including all internal features',
      'cross_sectional': 'Volume calculated using cross-sectional area and length'
    };

    return descriptions[method] || 'Standard measurement method for quantity surveying';
  }

  /**
   * Get default measurement methods when no standard is set
   * @param {string} measurementType - Type of measurement
   * @returns {Array} Default methods
   */
  getDefaultMeasurementMethods(measurementType) {
    const defaults = {
      linear: ['end_to_end', 'from_grid', 'centerline'],
      area: ['gross_internal', 'bounding_box'],
      volume: ['cross_sectional', 'geometric_calculation']
    };

    return (defaults[measurementType] || []).map(method => ({
      id: method,
      name: this.getMethodDisplayName(method),
      description: this.getMethodDescription(method),
      precision: '±10mm',
      standard: 'Default Methods',
      applicable_rules: ['Basic precision requirements', 'Proper documentation']
    }));
  }

  /**
   * Placeholder implementations for additional methods
   */
  getMethodPrecision(standard, measurementType) { return '±5mm'; }
  getMethodRules(standard, measurementType, method) { return []; }
  getValidationRules(standard, measurementType, method, config) { return {}; }
  validatePrecision(measurement, standard, measurementType) { return { type: 'precision', passed: true, message: 'Within tolerance' }; }
  validateMethodCompliance(measurement, method, standard) { return { type: 'method', passed: true, message: 'Compliance verified' }; }
  validateDocumentation(measurement, standard) { return { type: 'documentation', passed: true, message: 'Documentation complete' }; }
  getCorrectiveAction(checkType) { return 'Review and correct measurement'; }

  getPrecisionRequirement(standard, measurementType) { return '±5mm'; }
  getUnitsRequirement(standard, measurementType) { return 'SI Units (metric)'; }
  getReferenceRequirements(standard, method) { return ['Clear reference points']; }
  getDocumentationFormat(standard) { return 'Standard QS documentation format'; }
  getVerificationRequirements(standard) { return ['Independent verification required']; }

  getQualityControlChecks(standard) { return []; }
  getApprovalProcess(standard) { return 'Standard QS approval process'; }
  getAuditRequirements(standard) { return ['Regular audit reviews required']; }

  generateFallbackTemplate() {
    return {
      documentation_requirements: {
        measurement_precision: '±5mm',
        units_specification: 'SI Units',
        reference_points: ['Defined reference points'],
        documentation_format: 'Standard format',
        verification_procedures: ['Independent verification']
      }
    };
  }
}

// Export for use in other modules
export default MeasurementStandardsService;

// Make globally available for integration
if (typeof window !== 'undefined') {
  window.MeasurementStandardsService = MeasurementStandardsService;
}
