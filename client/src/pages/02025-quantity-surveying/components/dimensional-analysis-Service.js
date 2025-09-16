/**
 * Dimensional Analysis Service
 * Advanced chainage and coordinate analysis system for construction drawings
 * Handles complex building element relationships and grid line intersections
 */

class DimensionalAnalysisService {
  constructor() {
    // Discipline-specific building element configurations
    this.disciplineElements = {
      architectural: {
        // Category: Structural Elements
        structural_walls: {
          types: ['load_bearing_wall', 'shear_wall', 'party_wall', 'retaining_wall'],
          measurement_positions: ['centerline', 'inner_face', 'outer_face'],
          materials: ['concrete', 'brick', 'block', 'steel']
        },

        // Category: Enclosure Elements
        exterior_walls: {
          types: ['curtain_wall', 'cladding', 'brickwork', 'rendering'],
          measurement_positions: ['outer_face', 'inside_face', 'intermediate_lines'],
          features: ['windows', 'doors', 'openings', 'control_joints']
        },

        // Category: Interior Elements
        interior_walls: {
          types: ['partition_wall', 'demising_wall', 'drywall', 'glass_partition'],
          measurement_positions: ['finished_face', 'stud_center', 'framing_lines']
        },

        // Category: Floor Elements
        floor_slabs: {
          types: ['ground_floor', 'intermediate_floor', 'roof_slab'],
          measurement_positions: ['top_surface', 'bottom_surface', 'center_of_depth']
        }
      },

      civil: {
        // Category: Foundation Elements
        foundations: {
          types: ['strip_foundation', 'pad_foundation', 'raft_foundation', 'pile_foundation'],
          measurement_positions: ['centerline', 'edge_of_concrete', 'ground_level'],
          materials: ['concrete', 'masonry', 'steel']
        },

        // Category: Structural Framing
        structural_framing: {
          types: ['columns', 'beams', 'trusses', 'load_transfer_elements'],
          measurement_positions: ['centerline', 'face_of_concrete', 'face_of_steel']
        },

        // Category: Retaining Structures
        retaining_structures: {
          types: ['basement_walls', 'retaining_walls', 'embankments'],
          measurement_positions: ['inner_face', 'outer_face', 'center_of_wall']
        }
      },

      mechanical: {
        // Category: HVAC Elements
        hvac_systems: {
          types: ['ductwork', 'piping', 'equipment', 'terminals'],
          measurement_positions: ['centerline', 'outer_dimension', 'clearance_zones']
        },

        // Category: Plumbing Elements
        plumbing_systems: {
          types: ['water_supply', 'drainage', 'fire_protection', 'sewerage'],
          measurement_positions: ['pipe_centerline', 'outer_diameter', 'insulation_limits']
        }
      },

      electrical: {
        // Category: Power Distribution
        power_systems: {
          types: ['cabling', 'conduits', 'switchgear', 'transformers'],
          measurement_positions: ['centerline', 'outer_sheath', 'clearance_spaces']
        },

        // Category: Lighting and Controls
        lighting_systems: {
          types: ['lighting_fixtures', 'control_devices', 'cabling'],
          measurement_positions: ['fixture_center', 'mounting_plane', 'ceiling_grid']
        }
      },

      process_engineering: {
        // Category: Process Equipment
        process_equipment: {
          types: ['tanks', 'vessels', 'columns', 'heat_exchangers'],
          measurement_positions: ['centerline', 'outer_shell', 'foundation_limits']
        },

        // Category: Piping Systems
        process_piping: {
          types: ['process_pipes', 'utility_pipes', 'instrument_lines'],
          measurement_positions: ['pipe_centerline', 'insulation_limits', 'clearance_zones']
        }
      }
    };

    // Chainage measurement systems
    this.chainageSystems = {
      building_grid: {
        type: 'orthogonal',
        units: 'meters',
        precision: 0.001,
        origin_reference: 'building_corner',
        grid_spacing: { horizontal: 6.0, vertical: 6.0 } // 6m grid typical
      },

      highway_chainage: {
        type: 'linear',
        units: 'meters',
        precision: 0.01,
        origin_reference: 'road_intersection',
        station_interval: 20.0 // 20m chainage stations
      },

      elevation_chainage: {
        type: 'elevation',
        units: 'meters',
        precision: 0.001,
        origin_reference: 'datum_level',
        level_interval: 2.5 // 2.5m floor heights
      }
    };
  }

  /**
   * Create coordinate system from grid lines and building elements
   * @param {Object} drawingData - Drawing information with grid lines
   * @param {string} discipline - Discipline type (architectural, civil, mechanical, etc.)
   * @returns {Object} Coordinate system with chainages and element relationships
   */
  createCoordinateSystem(drawingData, discipline = 'architectural') {
    const coordinateSystem = {
      id: `coord_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      discipline,
      origin: this.establishOrigin(drawingData),
      grid_lines: this.analyzeGridLines(drawingData),
      building_elements: [],
      chainages: [],
      cross_sections: [],
      intersections: []
    };

    // Process discipline-specific elements
    const disciplineConfig = this.disciplineElements[discipline] || this.disciplineElements.architectural;

    Object.keys(disciplineConfig).forEach(category => {
      const categoryElements = this.analyzeCategoryElements(
        drawingData,
        category,
        disciplineConfig[category]
      );

      coordinateSystem.building_elements.push({
        category,
        elements: categoryElements,
        measurement_positions: disciplineConfig[category].measurement_positions
      });

      // Generate chainages for this category
      const categoryChainages = this.generateChainages(
        categoryElements,
        coordinateSystem.grid_lines,
        discipline
      );

      coordinateSystem.chainages.push(...categoryChainages);
    });

    // Analyze cross-sections
    coordinateSystem.cross_sections = this.analyzeCrossSections(
      coordinateSystem,
      drawingData
    );

    // Find intersection points
    coordinateSystem.intersections = this.findIntersectionPoints(
      coordinateSystem.building_elements,
      coordinateSystem.grid_lines
    );

    return coordinateSystem;
  }

  /**
   * Establish coordinate system origin
   * @param {Object} drawingData - Drawing information
   * @returns {Object} Origin coordinates
   */
  establishOrigin(drawingData) {
    // Try to find building corner or reference point
    const buildingCorner = this.findBuildingCorner(drawingData);
    const surveyDatum = this.findSurveyDatum(drawingData);

    return {
      type: buildingCorner ? 'building_corner' : 'survey_datum',
      coordinates: buildingCorner || surveyDatum,
      reference_point: buildingCorner ? 'building_grid_origin' : 'survey_monument'
    };
  }

  /**
   * Analyze grid lines from drawing
   * @param {Object} drawingData - Drawing information
   * @returns {Object} Grid line system
   */
  analyzeGridLines(drawingData) {
    const gridLines = {
      horizontal: [],
      vertical: [],
      diagonal: []
    };

    // Analyze drawing for grid line patterns
    const drawings = drawingData.layers || drawingData.entities || [];

    drawings.forEach(entity => {
      if (this.isGridLine(entity)) {
        const orientation = this.determineOrientation(entity);

        if (orientation === 'horizontal') {
          gridLines.horizontal.push({
            id: `grid_h_${gridLines.horizontal.length}`,
            chainage_start: entity.start.x,
            chainage_end: entity.end.x,
            elevation_y: entity.start.y,
            length: Math.abs(entity.end.x - entity.start.x),
            type: 'grid_line'
          });
        } else if (orientation === 'vertical') {
          gridLines.vertical.push({
            id: `grid_v_${gridLines.vertical.length}`,
            chainage_start: entity.start.y,
            chainage_end: entity.end.y,
            elevation_x: entity.start.x,
            length: Math.abs(entity.end.y - entity.start.y),
            type: 'grid_line'
          });
        }
      }
    });

    return gridLines;
  }

  /**
   * Analyze building elements by category
   * @param {Object} drawingData - Drawing data
   * @param {string} category - Element category
   * @param {Object} categoryConfig - Category configuration
   * @returns {Array} Analyzed elements
   */
  analyzeCategoryElements(drawingData, category, categoryConfig) {
    const elements = [];
    const drawings = drawingData.entities || [];

    drawings.forEach(entity => {
      const elementType = this.classifyElement(entity, categoryConfig.types);

      if (elementType) {
        const element = {
          id: `elem_${category}_${elements.length}`,
          type: elementType,
          category,
          geometry: this.extractGeometry(entity),
          coordinate_system: this.extractCoordinateSystem(entity),
          material_properties: this.extractMaterialProperties(entity),
          measurement_positions: this.calculateMeasurementPositions(
            entity,
            categoryConfig.measurement_positions
          )
        };

        elements.push(element);
      }
    });

    return elements;
  }

  /**
   * Generate chainage measurements for building elements
   * @param {Array} elements - Building elements
   * @param {Object} gridLines - Grid line system
   * @param {string} discipline - Discipline type
   * @returns {Array} Chainage measurements
   */
  generateChainages(elements, gridLines, discipline) {
    const chainages = [];

    elements.forEach(element => {
      // Calculate chainages along horizontal grid lines
      gridLines.horizontal.forEach(gridLine => {
        if (this.elementIntersectsGridLine(element, gridLine)) {
          const chainagePoints = this.calculateChainagePoints(
            element,
            gridLine,
            'horizontal'
          );

          chainages.push({
            id: `chain_${element.id}_${gridLine.id}`,
            element_id: element.id,
            element_type: element.type,
            grid_line_id: gridLine.id,
            grid_line_type: 'horizontal',
            chainage_points: chainagePoints,
            measurement_method: 'intersection',
            precision: 0.001,
            units: 'meters'
          });
        }
      });

      // Calculate chainages along vertical grid lines
      gridLines.vertical.forEach(gridLine => {
        if (this.elementIntersectsGridLine(element, gridLine)) {
          const chainagePoints = this.calculateChainagePoints(
            element,
            gridLine,
            'vertical'
          );

          chainages.push({
            id: `chain_${element.id}_${gridLine.id}`,
            element_id: element.id,
            element_type: element.type,
            grid_line_id: gridLine.id,
            grid_line_type: 'vertical',
            chainage_points: chainagePoints,
            measurement_method: 'intersection',
            precision: 0.001,
            units: 'meters'
          });
        }
      });
    });

    return chainages;
  }

  /**
   * Analyze cross-sections through the building
   * @param {Object} coordinateSystem - Coordinate system data
   * @param {Object} drawingData - Original drawing data
   * @returns {Array} Cross-section data
   */
  analyzeCrossSections(coordinateSystem, drawingData) {
    const crossSections = [];

    // Get all unique elevation levels
    const elevationLevels = this.extractUniqueElevations(
      coordinateSystem.building_elements
    );

    // Create cross-section at each elevation
    elevationLevels.forEach(elevation => {
      const sectionElements = this.getElementsAtElevation(
        coordinateSystem.building_elements,
        elevation
      );

      const crossSection = {
        id: `section_z_${elevation}`,
        elevation_z: elevation,
        cut_plane: 'horizontal',
        elements_intersected: sectionElements,
        intersections: [],
        chainages_at_level: this.getChainagesAtElevation(
          coordinateSystem.chainages,
          elevation
        ),
        thickness_analysis: this.analyzeElementThicknesses(
          sectionElements,
          elevation
        )
      };

      crossSections.push(crossSection);
    });

    return crossSections;
  }

  /**
   * Find intersection points between elements and grids
   * @param {Array} buildingElements - Building elements array
   * @param {Object} gridLines - Grid system
   * @returns {Array} Intersection points
   */
  findIntersectionPoints(buildingElements, gridLines) {
    const intersections = [];

    buildingElements.forEach(categoryGroup => {
      categoryGroup.elements.forEach(element => {
        // Find intersections with horizontal grids
        gridLines.horizontal.forEach(grid => {
          const elementIntersections = this.findElementGridIntersections(
            element,
            grid,
            'horizontal'
          );

          intersections.push(...elementIntersections.map(point => ({
            id: `intersect_${element.id}_${grid.id}`,
            element_id: element.id,
            element_type: element.type,
            grid_line_id: grid.id,
            grid_type: 'horizontal',
            coordinates: point.coordinates,
            intersection_type: point.intersection_type,
            measurement_position: point.measurement_position
          })));
        });

        // Find intersections with vertical grids
        gridLines.vertical.forEach(grid => {
          const elementIntersections = this.findElementGridIntersections(
            element,
            grid,
            'vertical'
          );

          intersections.push(...elementIntersections.map(point => ({
            id: `intersect_${element.id}_${grid.id}`,
            element_id: element.id,
            element_type: element.type,
            grid_line_id: grid.id,
            grid_type: 'vertical',
            coordinates: point.coordinates,
            intersection_type: point.intersection_type,
            measurement_position: point.measurement_position
          })));
        });
      });
    });

    return intersections;
  }

  /**
   * Calculate measurement positions for element
   * @param {Object} geometry - Element geometry
   * @param {Array} positionTypes - Types of measurement positions
   * @returns {Object} Measurement positions with coordinates
   */
  calculateMeasurementPositions(geometry, positionTypes) {
    const positions = {};

    positionTypes.forEach(positionType => {
      switch (positionType) {
        case 'centerline':
          positions.centerline = this.calculateCenterline(geometry);
          break;
        case 'inner_face':
        case 'inside_face':
        case 'finished_face':
          positions.inner = this.calculateInnerFace(geometry);
          break;
        case 'outer_face':
          positions.outer = this.calculateOuterFace(geometry);
          break;
        case 'intermediate_lines':
          positions.intermediate = this.calculateIntermediateLines(geometry);
          break;
      }
    });

    return positions;
  }

  /**
   * Calculate centerline of geometry
   * @param {Object} geometry - Element geometry
   * @returns {Object} Centerline coordinates
   */
  calculateCenterline(geometry) {
    if (geometry.type === 'line') {
      return {
        start: {
          x: geometry.start.x,
          y: geometry.start.y,
          z: geometry.start.z
        },
        end: {
          x: geometry.end.x,
          y: geometry.end.y,
          z: geometry.end.z
        }
      };
    }

    // For other geometry types, calculate geometric center
    return this.calculateGeometricCenter(geometry);
  }

  /**
   * Calculate geometric center of complex geometry
   * @param {Object} geometry - Element geometry
   * @returns {Object} Center coordinates
   */
  calculateGeometricCenter(geometry) {
    // Handle different geometry types
    switch (geometry.type) {
      case 'rectangle':
        return {
          x: (geometry.x + geometry.x + geometry.width) / 2,
          y: (geometry.y + geometry.y + geometry.height) / 2,
          z: geometry.z || 0
        };

      case 'polygon':
        const bounds = this.calculateBoundingBox(geometry.points);
        return {
          x: (bounds.minX + bounds.maxX) / 2,
          y: (bounds.minY + bounds.maxY) / 2,
          z: geometry.z || 0
        };

      case 'circle':
        return {
          x: geometry.center.x,
          y: geometry.center.y,
          z: geometry.center.z || 0
        };

      default:
        return { x: 0, y: 0, z: 0 };
    }
  }

  /**
   * Calculate inner face coordinates
   * @param {Object} geometry - Element geometry
   * @returns {Object} Inner face coordinates
   */
  calculateInnerFace(geometry) {
    // For walls, this is the finished face toward the interior
    const offset = geometry.thickness / 2 || 0.1; // Default offset
    const centerline = this.calculateCenterline(geometry);

    return this.offsetGeometry(centerline, { x: -offset, y: -offset });
  }

  /**
   * Calculate outer face coordinates
   * @param {Object} geometry - Element geometry
   * @returns {Object} Outer face coordinates
   */
  calculateOuterFace(geometry) {
    // For walls, this is the exterior face
    const offset = geometry.thickness / 2 || 0.1;
    const centerline = this.calculateCenterline(geometry);

    return this.offsetGeometry(centerline, { x: offset, y: offset });
  }

  /**
   * Utility: Offset geometry coordinates
   * @param {Object} geometry - Original geometry
   * @param {Object} offset - Offset coordinates
   * @returns {Object} Offset geometry
   */
  offsetGeometry(geometry, offset) {
    if (geometry.start && geometry.end) {
      return {
        start: {
          x: geometry.start.x + offset.x,
          y: geometry.start.y + offset.y,
          z: geometry.start.z || 0
        },
        end: {
          x: geometry.end.x + offset.x,
          y: geometry.end.y + offset.y,
          z: geometry.end.z || 0
        }
      };
    }

    // For point geometry
    return {
      x: geometry.x + offset.x,
      y: geometry.y + offset.y,
      z: (geometry.z || 0)
    };
  }

  /**
   * Calculate bounding box for geometry
   * @param {Array} points - Geometry points
   * @returns {Object} Bounding box
   */
  calculateBoundingBox(points) {
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;
    let minZ = Infinity, maxZ = -Infinity;

    points.forEach(point => {
      minX = Math.min(minX, point.x);
      maxX = Math.max(maxX, point.x);
      minY = Math.min(minY, point.y);
      maxY = Math.max(maxY, point.y);
      minZ = Math.min(minZ, point.z || 0);
      maxZ = Math.max(maxZ, point.z || 0);
    });

    return { minX, maxX, minY, maxY, minZ, maxZ };
  }

  /**
   * Check if entity is a grid line
   * @param {Object} entity - Drawing entity
   * @returns {boolean} True if grid line
   */
  isGridLine(entity) {
    // Check entity properties for grid line characteristics
    const isLine = entity.type === 'line';
    const isContinuous = entity.lineType === 'continuous' || entity.lineType === 'grid';
    const hasGridAttributes = entity.layer === 'grid' || entity.attributes?.grid === true;

    return isLine && (isContinuous || hasGridAttributes);
  }

  /**
   * Determine orientation of line entity
   * @param {Object} entity - Line entity
   * @returns {string} Orientation type
   */
  determineOrientation(entity) {
    if (Math.abs(entity.start.x - entity.end.x) < 0.1) {
      return 'vertical'; // Vertical line
    } else if (Math.abs(entity.start.y - entity.end.y) < 0.1) {
      return 'horizontal'; // Horizontal line
    } else {
      return 'diagonal'; // Diagonal line
    }
  }

  /**
   * Classify element by type
   * @param {Object} entity - Drawing entity
   * @param {Array} typeList - Possible types for category
   * @returns {string|null} Element type or null
   */
  classifyElement(entity, typeList) {
    // Simple classification based on entity properties
    // This could be enhanced with AI/ML classification

    if (entity.layer === typeList[0]) return typeList[0];
    if (entity.attributes?.element_type && typeList.includes(entity.attributes.element_type)) {
      return entity.attributes.element_type;
    }

    // Fallback classification based on geometry and size
    if (entity.type === 'line' && entity.thickness > 0.15) {
      return 'structural_walls'; // Thick lines likely walls
    }

    return null;
  }

  /**
   * Extract geometry information from entity
   * @param {Object} entity - Drawing entity
   * @returns {Object} Geometry data
   */
  extractGeometry(entity) {
    return {
      type: entity.type,
      start: entity.start,
      end: entity.end,
      center: entity.center,
      radius: entity.radius,
      points: entity.points,
      area: entity.area,
      perimeter: entity.perimeter,
      dimensions: entity.dimensions
    };
  }

  /**
   * Extract coordinate system from entity
   * @param {Object} entity - Drawing entity
   * @returns {Object} Coordinate system info
   */
  extractCoordinateSystem(entity) {
    return {
      x_min: entity.bounds?.minX || entity.x,
      x_max: entity.bounds?.maxX || (entity.x + entity.width),
      y_min: entity.bounds?.minY || entity.y,
      y_max: entity.bounds?.maxY || (entity.y + entity.height),
      z_min: entity.bounds?.minZ || entity.z || 0,
      z_max: entity.bounds?.maxZ || entity.z || 0
    };
  }

  /**
   * Extract material properties from entity
   * @param {Object} entity - Drawing entity
   * @returns {Object} Material properties
   */
  extractMaterialProperties(entity) {
    return {
      material_type: entity.material || entity.attributes?.material,
      thickness: entity.thickness || entity.attributes?.thickness,
      finish_type: entity.finish || entity.attributes?.finish,
      specification: entity.specification || entity.attributes?.spec
    };
  }

  /**
   * Placeholder implementations (would be expanded in full implementation)
   */
  findBuildingCorner(drawingData) {
    // Implementation would analyze drawing for building corners
    return { x: 0, y: 0, z: 0 };
  }

  findSurveyDatum(drawingData) {
    // Implementation would look for benchmark points
    return { x: 0, y: 0, z: 0 };
  }

  elementIntersectsGridLine(element, gridLine, direction) {
    // Implementation would check for intersection
    return true; // Placeholder
  }

  calculateChainagePoints(element, gridLine, direction) {
    // Implementation would calculate intersection points
    return [{ x: 0, y: 0, distance: 0 }]; // Placeholder
  }

  extractUniqueElevations(buildingElements) {
    // Implementation would extract elevation levels
    return [0, 2.5, 5.0, 7.5]; // Placeholder
  }

  getElementsAtElevation(buildingElements, elevation) {
    // Implementation would return elements at elevation
    return []; // Placeholder
  }

  getChainagesAtElevation(chainages, elevation) {
    // Implementation would return chainages at elevation
    return []; // Placeholder
  }

  analyzeElementThicknesses(elements, elevation) {
    // Implementation would analyze element thicknesses
    return []; // Placeholder
  }

  findElementGridIntersections(element, grid, direction) {
    // Implementation would find intersections
    return []; // Placeholder
  }

  calculateIntermediateLines(geometry) {
    // Implementation would calculate intermediate measurement lines
    return {}; // Placeholder
  }
}

// Export for use in other modules
export default DimensionalAnalysisService;

// Make globally available for integration
if (typeof window !== 'undefined') {
  window.DimensionalAnalysisService = DimensionalAnalysisService;
}
