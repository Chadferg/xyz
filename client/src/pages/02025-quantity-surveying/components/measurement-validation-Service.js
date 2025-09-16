/**
 * Measurement Validation Service
 * Provides automated verification, cross-reference checking, tolerance validation,
 * and audit trail capabilities for quantity surveying measurements
 */

class MeasurementValidationService {
  constructor() {
    // Industry-specific tolerance thresholds (SANS 1200 compliant)
    this.toleranceThresholds = {
      length: { minor: 0.005, major: 0.01, critical: 0.02 }, // meters
      area: { minor: 0.01, major: 0.05, critical: 0.1 }, // square meters
      volume: { minor: 0.02, major: 0.05, critical: 0.1 }, // cubic meters
      angle: { minor: 0.5, major: 1.0, critical: 2.0 }, // degrees
      percentage: { minor: 1, major: 5, critical: 10 } // percentage difference
    };

    // Industry compliance standards
    this.complianceStandards = {
      'SANS-1200': {
        description: 'Standardized Specifications for Civil Engineering Construction',
        tolerances: { length: 0.01, area: 0.05, volume: 0.1 }
      },
      'CIDB-BPG-QS': {
        description: 'CIDB Best Practice Guidelines for Quantity Surveying',
        tolerances: { length: 0.005, area: 0.02, volume: 0.05 }
      }
    };
  }

  /**
   * Validate measurement against tolerance thresholds
   * @param {Object} measurement - Measurement object to validate
   * @param {string} standard - Compliance standard to use ('SANS-1200', 'CIDB-BPG-QS')
   * @returns {Object} Validation result with status and details
   */
  validateMeasurement(measurement, standard = 'SANS-1200') {
    const { type, value, unit, expectedValue, tolerance } = measurement;
    const thresholds = this.complianceStandards[standard]?.tolerances;

    if (!thresholds || !value || !expectedValue) {
      return {
        valid: false,
        status: 'error',
        message: 'Insufficient data for validation or invalid standard',
        details: { measurement, standard }
      };
    }

    const diff = Math.abs(value - expectedValue);
    const percentDiff = (diff / expectedValue) * 100;

    let tolerance_level = 'critical';
    if (percentDiff <= thresholds[type] * 0.3) tolerance_level = 'minor';
    else if (percentDiff <= thresholds[type] * 0.7) tolerance_level = 'major';

    const withinTolerance = percentDiff <= thresholds[type];

    return {
      valid: withinTolerance,
      status: withinTolerance ? 'pass' : 'fail',
      tolerance_level,
      measurement,
      standard,
      actual_difference: diff,
      percentage_difference: percentDiff,
      threshold_used: thresholds[type],
      message: withinTolerance
        ? `Measurement within ${tolerance_level} tolerance`
        : `Measurement exceeds ${tolerance_level} tolerance by ${percentDiff.toFixed(2)}%`
    };
  }

  /**
   * Perform cross-reference validation between related measurements
   * @param {Array} measurements - Array of measurements to cross-validate
   * @returns {Object} Cross-validation results
   */
  performCrossValidation(measurements) {
    const results = {
      validations: [],
      inconsistencies: [],
      recommendations: [],
      overall_status: 'valid'
    };

    // Group measurements by drawing/project for cross-referencing
    const groupedMeasurements = this.groupMeasurementsByProject(measurements);

    Object.keys(groupedMeasurements).forEach(projectId => {
      const projectMeasurements = groupedMeasurements[projectId];

      // Check for duplicate measurements of same element
      const duplicates = this.findDuplicateMeasurements(projectMeasurements);
      results.validations.push(...duplicates.map(d => ({
        type: 'duplication_check',
        item: d,
        status: d.duplicates.length > 1 ? 'warning' : 'pass',
        message: `Found ${d.duplicates.length} measurements for ${d.description}`
      })));

      // Validate area calculations against linear dimensions
      const areaValidations = this.validateAreaCalculations(projectMeasurements);
      results.validations.push(...areaValidations);

      // Check for measurement consistency between related elements
      const consistencyChecks = this.validateMeasurementConsistency(projectMeasurements);
      results.validations.push(...consistencyChecks);
    });

    // Overall status determination
    const failedValidations = results.validations.filter(v => v.status === 'fail');
    if (failedValidations.length > 0) {
      results.overall_status = 'fail';
      results.recommendations.push('Review failed validations before finalizing quantities');
    } else if (results.validations.some(v => v.status === 'warning')) {
      results.overall_status = 'warning';
      results.recommendations.push('Address warnings to ensure measurement accuracy');
    }

    return results;
  }

  /**
   * Group measurements by project/drawing for organized validation
   * @param {Array} measurements - Array of measurements
   * @returns {Object} Grouped measurements by project
   */
  groupMeasurementsByProject(measurements) {
    return measurements.reduce((groups, measurement) => {
      const projectId = measurement.project_id || measurement.drawing_id || 'unknown';
      if (!groups[projectId]) groups[projectId] = [];
      groups[projectId].push(measurement);
      return groups;
    }, {});
  }

  /**
   * Find duplicate measurements for same elements
   * @param {Array} measurements - Measurements array to check
   * @returns {Array} Duplicate measurement groups
   */
  findDuplicateMeasurements(measurements) {
    const measurementGroups = {};

    measurements.forEach(measurement => {
      const key = `${measurement.element_type}-${measurement.location}-${measurement.description}`;
      if (!measurementGroups[key]) {
        measurementGroups[key] = {
          description: measurement.description,
          locations: [measurement.location],
          duplicates: [measurement]
        };
      } else {
        measurementGroups[key].locations.push(measurement.location);
        measurementGroups[key].duplicates.push(measurement);
      }
    });

    return Object.values(measurementGroups).filter(group => group.duplicates.length > 1);
  }

  /**
   * Validate area calculations against linear dimensions
   * @param {Array} measurements - Measurements to validate
   * @returns {Array} Area validation results
   */
  validateAreaCalculations(measurements) {
    const validations = [];

    // Group by room/area for validation
    const areaGroups = {};
    measurements.forEach(m => {
      if (m.location) {
        if (!areaGroups[m.location]) areaGroups[m.location] = [];
        areaGroups[m.location].push(m);
      }
    });

    Object.keys(areaGroups).forEach(location => {
      const locationMeasurements = areaGroups[location];

      // Find linear dimensions and area measurements
      const linearMeasurements = locationMeasurements.filter(m =>
        ['length', 'width'].includes(m.measurement_type) && m.length > 0
      );

      const areaMeasurements = locationMeasurements.filter(m =>
        m.measurement_type === 'area' && m.area > 0
      );

      if (linearMeasurements.length >= 2 && areaMeasurements.length > 0) {
        linearMeasurements.forEach(length => {
          linearMeasurements.forEach(width => {
            if (length.id !== width.id) {
              const calculatedArea = length.length * width.length;

              areaMeasurements.forEach(area => {
                const diff = Math.abs(calculatedArea - area.area);
                const percentDiff = (diff / area.area) * 100;

                validations.push({
                  type: 'area_calculation',
                  item: { location, length: length.length, width: width.length, calculatedArea, measuredArea: area.area },
                  status: percentDiff <= 5 ? 'pass' : percentDiff <= 15 ? 'warning' : 'fail',
                  message: `Area calculation: measured ${area.area}m², calculated ${calculatedArea.toFixed(2)}m² (${percentDiff.toFixed(1)}% difference)`
                });
              });
            }
          });
        });
      }
    });

    return validations;
  }

  /**
   * Validate measurement consistency between related elements
   * @param {Array} measurements - Measurements to check for consistency
   * @returns {Array} Consistency validation results
   */
  validateMeasurementConsistency(measurements) {
    const validations = [];

    // Check for consistent units within same measurement type
    const typeGroups = {};
    measurements.forEach(m => {
      if (!typeGroups[m.measurement_type]) typeGroups[m.measurement_type] = [];
      typeGroups[m.measurement_type].push(m);
    });

    Object.keys(typeGroups).forEach(type => {
      const group = typeGroups[type];
      const units = [...new Set(group.map(m => m.unit))];

      if (units.length > 1) {
        validations.push({
          type: 'unit_consistency',
          item: { type, measurements: group.length, units },
          status: 'warning',
          message: `Inconsistent units for ${type}: ${units.join(', ')}`
        });
      }
    });

    // Check for reasonable value ranges based on measurement type
    measurements.forEach(measurement => {
      const { measurement_type, value, unit } = measurement;
      let valid = true;
      let message = '';

      switch (measurement_type) {
        case 'length':
          if (value > 1000 && unit === 'm') {
            valid = false;
            message = 'Unusually long length measurement';
          }
          break;
        case 'area':
          if (value > 10000 && unit === 'm²') {
            valid = false;
            message = 'Unusually large area measurement';
          }
          break;
        case 'volume':
          if (value > 100000 && unit === 'm³') {
            valid = false;
            message = 'Unusually large volume measurement';
          }
          break;
      }

      if (!valid) {
        validations.push({
          type: 'range_validation',
          item: measurement,
          status: 'warning',
          message
        });
      }
    });

    return validations;
  }

  /**
   * Generate audit trail for measurement validation
   * @param {Object} validationResults - Results from validation process
   * @param {string} userId - ID of user performing validation
   * @returns {Object} Audit trail record
   */
  generateAuditTrail(validationResults, userId) {
    return {
      id: `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
      user_id: userId,
      validation_type: 'measurement_validation',
      total_measurements: validationResults.total_measurements || 0,
      validations_performed: validationResults.validations?.length || 0,
      failed_validations: validationResults.validations?.filter(v => v.status === 'fail').length || 0,
      warning_validations: validationResults.validations?.filter(v => v.status === 'warning').length || 0,
      overall_status: validationResults.overall_status,
      compliance_standard: validationResults.standard || 'default',
      recommendations: validationResults.recommendations || [],
      validation_details: validationResults,
      system_version: '1.0.0'
    };
  }

  /**
   * Apply tolerance adjustments to measurements
   * @param {Array} measurements - Measurements to adjust
   * @param {string} standard - Standard to apply ('SANS-1200', 'CIDB-BPG-QS')
   * @returns {Array} Adjusted measurements with tolerance information
   */
  applyToleranceAdjustments(measurements, standard = 'SANS-1200') {
    return measurements.map(measurement => {
      const tolerances = this.complianceStandards[standard]?.tolerances;
      const type = measurement.measurement_type;

      if (!tolerances || !tolerances[type]) {
        return {
          ...measurement,
          tolerance_adjusted: false,
          tolerance_standard: standard,
          message: 'No tolerance standard available for this measurement type'
        };
      }

      const toleranceValue = tolerances[type];
      const adjustmentRange = measurement.value * (toleranceValue / 100);

      return {
        ...measurement,
        tolerance_adjusted: true,
        tolerance_standard: standard,
        tolerance_value: toleranceValue,
        tolerance_range: adjustmentRange,
        min_acceptable: measurement.value - adjustmentRange,
        max_acceptable: measurement.value + adjustmentRange,
        message: `Tolerance applied: ±${toleranceValue.toFixed(2)}% (${adjustmentRange.toFixed(3)} ${measurement.unit})`
      };
    });
  }

  /**
   * Generate validation summary report
   * @param {Object} validationResults - Validation results to summarize
   * @returns {Object} Formatted summary report
   */
  generateValidationSummary(validationResults) {
    const summary = {
      timestamp: new Date().toISOString(),
      total_measurements: validationResults.total_measurements || 0,
      validation_status: validationResults.overall_status,
      compliance_standard: validationResults.standard || 'default',

      statistics: {
        validations_performed: validationResults.validations?.length || 0,
        passed_validations: validationResults.validations?.filter(v => v.status === 'pass').length || 0,
        failed_validations: validationResults.validations?.filter(v => v.status === 'fail').length || 0,
        warning_validations: validationResults.validations?.filter(v => v.status === 'warning').length || 0
      },

      critical_issues: validationResults.validations?.filter(v => v.status === 'fail') || [],
      recommendations: validationResults.recommendations || [],

      quality_metrics: {
        pass_rate: 0,
        warning_rate: 0,
        failure_rate: 0
      }
    };

    // Calculate quality metrics
    if (summary.statistics.validations_performed > 0) {
      summary.quality_metrics = {
        pass_rate: (summary.statistics.passed_validations / summary.statistics.validations_performed) * 100,
        warning_rate: (summary.statistics.warning_validations / summary.statistics.validations_performed) * 100,
        failure_rate: (summary.statistics.failed_validations / summary.statistics.validations_performed) * 100
      };
    }

    return summary;
  }
}

// Export the service for use in other modules
export default MeasurementValidationService;

// Make globally available for legacy integration
if (typeof window !== 'undefined') {
  window.MeasurementValidationService = MeasurementValidationService;
}
