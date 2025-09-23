/**
 * Enhanced Building Chainage Service
 * Advanced chainage calculations passing through rooms at different elevations
 * Supports dynamic gridline creation and room-based navigation
 */

class BuildingChainagePathfinder {

  constructor(dimensionalService) {
    this.dimensionalService = dimensionalService;
    this.buildingGeometry = {};
    this.roomNetwork = {};
    this.gridlineSystem = {};
    this.chainagePaths = [];
  }

  /**
   * Create a dynamic gridline through rooms at different coordinates
   * @param {Object} gridlineSpec - Gridline specification
   * @returns {Object} Created gridline with room navigation
   */
  createDynamicGridline(gridlineSpec) {
    const {
      type = 'through_rooms',
      room_sequence = [],
      measurement_method = '3d_chainage',
      name = 'Dynamic Room Chainage'
    } = gridlineSpec;

    console.log(`🏗️ Creating dynamic gridline: ${name} through ${room_sequence.length} rooms`);

    const dynamicGridline = {
      id: `dyn_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      type,
      name,
      room_sequence,
      measurement_method,
      created_at: new Date().toISOString(),

      // Room navigation path
      path_segments: this.generateRoomPathSegments(room_sequence),
      total_length: this.calculateTotalPathLength(room_sequence),

      // Coordinate system
      coordinate_system: {
        reference_point: this.calculateReferencePoint(room_sequence),
        elevation_range: this.calculateElevationRange(room_sequence),
        orientation: this.determinePathOrientation(room_sequence)
      },

      // Chainage data
      chainage_data: {
        start_chainage: 0,
        end_chainage: this.calculateTotalPathLength(room_sequence),
        room_chainages: this.calculateRoomChainagePositions(room_sequence),
        elevation_profile: this.generateElevationProfile(room_sequence),
        directional_vectors: this.calculateDirectionVectors(room_sequence)
      }
    };

    // Store in system
    this.gridlineSystem[dynamicGridline.id] = dynamicGridline;

    return dynamicGridline;
  }

  /**
   * Generate path segments between rooms
   * @param {Array} roomSequence - Array of room IDs in order
   * @returns {Array} Path segments with coordinates and measurements
   */
  generateRoomPathSegments(roomSequence) {
    const segments = [];

    for (let i = 0; i < roomSequence.length - 1; i++) {
      const currentRoomId = roomSequence[i];
      const nextRoomId = roomSequence[i + 1];

      const currentRoom = this.getRoomById(currentRoomId);
      const nextRoom = this.getRoomById(nextRoomId);

      if (!currentRoom || !nextRoom) continue;

      // Calculate optimal path between room centers
      const segment = this.calculateRoomToRoomSegment(currentRoom, nextRoom);

      segments.push({
        from_room: currentRoomId,
        to_room: nextRoomId,
        start_coordinates: segment.start,
        end_coordinates: segment.end,
        segment_length: segment.length,
        elevation_change: segment.elevation_change,
        navigation_type: this.determineNavigationType(currentRoom, nextRoom),
        chainage_range: {
          start: segments.reduce((sum, s) => sum + s.segment_length, 0),
          end: segments.reduce((sum, s) => sum + s.segment_length, 0) + segment.length
        }
      });
    }

    return segments;
  }

  /**
   * Calculate optimal segment between two rooms
   * @param {Object} roomA - Starting room data
   * @param {Object} roomB - Ending room data
   * @returns {Object} Segment data with coordinates and measurements
   */
  calculateRoomToRoomSegment(roomA, roomB) {
    // Calculate distance between room centers
    const start = roomA.center_coordinate;
    const end = roomB.center_coordinate;

    const deltaX = end.x - start.x;
    const deltaY = end.y - start.y;
    const deltaZ = (end.z || roomB.elevation_level || 0) - (start.z || roomA.elevation_level || 0);

    // Calculate segment length (3D distance)
    const length = Math.sqrt(deltaX * deltaX + deltaY * deltaY + deltaZ * deltaZ);

    return {
      start: { ...start },
      end: { ...end },
      length,
      elevation_change: deltaZ,
      directional_vector: {
        x: deltaX / length,
        y: deltaY / length,
        z: deltaZ / length
      }
    };
  }

  /**
   * Calculate total path length through all rooms
   * @param {Array} roomSequence - Room IDs in sequence
   * @returns {number} Total path length in meters
   */
  calculateTotalPathLength(roomSequence) {
    let totalLength = 0;

    for (let i = 0; i < roomSequence.length - 1; i++) {
      const currentRoom = this.getRoomById(roomSequence[i]);
      const nextRoom = this.getRoomById(roomSequence[i + 1]);

      if (currentRoom && nextRoom) {
        const segment = this.calculateRoomToRoomSegment(currentRoom, nextRoom);
        totalLength += segment.length;
      }
    }

    return totalLength;
  }

  /**
   * Calculate chainage positions for each room in the sequence
   * @param {Array} roomSequence - Room IDs in order
   * @returns {Array} Room chainage positions
   */
  calculateRoomChainagePositions(roomSequence) {
    const roomChainages = [];
    let cumulativeChainage = 0;

    roomChainages.push({
      room_id: roomSequence[0],
      chainage_position: 0,
      description: `Entry at ${this.getRoomById(roomSequence[0])?.name || roomSequence[0]}`
    });

    for (let i = 0; i < roomSequence.length - 1; i++) {
      const currentRoom = this.getRoomById(roomSequence[i]);
      const nextRoom = this.getRoomById(roomSequence[i + 1]);

      if (currentRoom && nextRoom) {
        const segmentLength = this.calculateRoomToRoomSegment(currentRoom, nextRoom).length;
        cumulativeChainage += segmentLength;

        roomChainages.push({
          room_id: roomSequence[i + 1],
          chainage_position: cumulativeChainage,
          description: `Passage to ${nextRoom.name} (${cumulativeChainage.toFixed(2)}m)`
        });
      }
    }

    return roomChainages;
  }

  /**
   * Calculate reference point for the path
   * @param {Array} roomSequence - Room IDs
   * @returns {Object} Reference coordinates
   */
  calculateReferencePoint(roomSequence) {
    if (!roomSequence.length) return { x: 0, y: 0, z: 0 };

    const firstRoom = this.getRoomById(roomSequence[0]);
    return firstRoom ? { ...firstRoom.center_coordinate } : { x: 0, y: 0, z: 0 };
  }

  /**
   * Calculate elevation range across all rooms
   * @param {Array} roomSequence - Room IDs
   * @returns {Object} Elevation range data
   */
  calculateElevationRange(roomSequence) {
    const elevations = roomSequence
      .map(roomId => {
        const room = this.getRoomById(roomId);
        return room ? (room.elevation_level || room.center_coordinate.z || 0) : 0;
      })
      .filter(elev => elev !== null);

    if (!elevations.length) return { min: 0, max: 0, range: 0 };

    return {
      min: Math.min(...elevations),
      max: Math.max(...elevations),
      range: Math.max(...elevations) - Math.min(...elevations),
      levels: [...new Set(elevations)] // Unique elevation levels
    };
  }

  /**
   * Determine the primary orientation of the path
   * @param {Array} roomSequence - Room IDs
   * @returns {string} Orientation description
   */
  determinePathOrientation(roomSequence) {
    const firstRoom = this.getRoomById(roomSequence[0]);
    const lastRoom = this.getRoomById(roomSequence[roomSequence.length - 1]);

    if (!firstRoom || !lastRoom) return 'unknown';

    const deltaX = lastRoom.center_coordinate.x - firstRoom.center_coordinate.x;
    const deltaY = lastRoom.center_coordinate.y - firstRoom.center_coordinate.y;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      return deltaX > 0 ? 'eastbound' : 'westbound';
    } else {
      return deltaY > 0 ? 'northbound' : 'southbound';
    }
  }

  /**
   * Generate elevation profile for the path
   * @param {Array} roomSequence - Room IDs
   * @returns {Array} Elevation profile data points
   */
  generateElevationProfile(roomSequence) {
    const profile = [];

    roomSequence.forEach((roomId, index) => {
      const room = this.getRoomById(roomId);
      if (room) {
        const chainagePosition = this.calculateRoomChainagePositions(roomSequence)[index].chainage_position;

        profile.push({
          chainage: chainagePosition,
          elevation: room.elevation_level || room.center_coordinate.z || 0,
          room_name: room.name,
          room_type: room.type
        });
      }
    });

    return profile;
  }

  /**
   * Calculate directional vectors between rooms
   * @param {Array} roomSequence - Room IDs
   * @returns {Array} Directional vectors
   */
  calculateDirectionVectors(roomSequence) {
    const vectors = [];

    for (let i = 0; i < roomSequence.length - 1; i++) {
      const currentRoom = this.getRoomById(roomSequence[i]);
      const nextRoom = this.getRoomById(roomSequence[i + 1]);

      if (currentRoom && nextRoom) {
        const segment = this.calculateRoomToRoomSegment(currentRoom, nextRoom);
        vectors.push({
          from_room: roomSequence[i],
          to_room: roomSequence[i + 1],
          vector: segment.directional_vector,
          magnitude: segment.length
        });
      }
    }

    return vectors;
  }

  /**
   * Determine navigation type between rooms
   * @param {Object} roomA - First room
   * @param {Object} roomB - Second room
   * @returns {string} Navigation type
   */
  determineNavigationType(roomA, roomB) {
    const elevationDiff = Math.abs(
      (roomA.elevation_level || 0) - (roomB.elevation_level || 0)
    );

    if (elevationDiff > 0.1) {
      return elevationDiff > 3 ? 'extended_vertical' : 'level_transition';
    } else if (roomA.type === 'corridor' || roomB.type === 'corridor') {
      return 'corridor_navigation';
    } else {
      return 'direct_passage';
    }
  }

  /**
   * Load building geometry for chainage calculations
   * @param {Object} buildingGeometry - Complete building data
   */
  loadBuildingGeometry(buildingGeometry) {
    this.buildingGeometry = buildingGeometry;

    console.log(`🏛️ Loaded building geometry with ${Object.keys(buildingGeometry.rooms || {}).length} rooms`);

    // Build room connectivity network
    this.buildRoomNetwork();
  }

  /**
   * Build network of room connections for path finding
   */
  buildRoomNetwork() {
    const rooms = this.buildingGeometry.rooms || {};

    this.roomNetwork = {};

    Object.entries(rooms).forEach(([roomId, roomData]) => {
      this.roomNetwork[roomId] = {
        ...roomData,
        connections: [],
        accessibility_score: this.calculateAccessibilityScore(roomData)
      };

      // Find connections to other rooms (simplified - would analyze doorways, openings)
      Object.entries(rooms).forEach(([otherRoomId, otherRoomData]) => {
        if (roomId !== otherRoomId) {
          const distance = this.calculateDistance(roomData.center_coordinate, otherRoomData.center_coordinate);

          // Rooms within 15m are considered connected
          if (distance <= 15) {
            this.roomNetwork[roomId].connections.push({
              room_id: otherRoomId,
              distance,
              connection_type: this.determineConnectionType(roomData, otherRoomData),
              accessibility_cost: this.calculateAccessibilityCost(roomData, otherRoomData)
            });
          }
        }
      });
    });

    console.log(`🔗 Built room network with ${Object.keys(this.roomNetwork).length} interconnected spaces`);
  }

  /**
   * Calculate distance between room centers
   * @param {Object} coordA - First coordinates
   * @param {Object} coordB - Second coordinates
   * @returns {number} Distance in meters
   */
  calculateDistance(coordA, coordB) {
    const dx = coordA.x - coordB.x;
    const dy = coordA.y - coordB.y;
    const dz = (coordA.z || 0) - (coordB.z || 0);

    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  /**
   * Determine connection type between rooms
   * @param {Object} roomA - Room A data
   * @param {Object} roomB - Room B data
   * @returns {string} Connection type
   */
  determineConnectionType(roomA, roomB) {
    if (Math.abs((roomA.elevation_level || 0) - (roomB.elevation_level || 0)) > 0.1) {
      return 'vertical';
    } else if (roomA.type === 'corridor' || roomB.type === 'corridor') {
      return 'corridor';
    } else {
      return 'direct';
    }
  }

  /**
   * Calculate accessibility cost for path finding
   * @param {Object} roomA - From room
   * @param {Object} roomB - To room
   * @returns {number} Cost score (lower is better)
   */
  calculateAccessibilityCost(roomA, roomB) {
    const baseCost = this.calculateDistance(roomA.center_coordinate, roomB.center_coordinate);
    const elevationChange = Math.abs((roomA.elevation_level || 0) - (roomB.elevation_level || 0));

    // Add penalties for level changes
    const verticalCost = elevationChange > 3 ? 10 : elevationChange > 0 ? 2 : 0;

    // Add bonuses for corridors (easier navigation)
    const corridorBonus = (roomA.type === 'corridor' ? 0.5 : 0) + (roomB.type === 'corridor' ? 0.5 : 0);

    return Math.max(0.1, baseCost + verticalCost - corridorBonus);
  }

  /**
   * Calculate accessibility score for a room
   * @param {Object} roomData - Room data
   * @returns {number} Score (0-1, higher is better)
   */
  calculateAccessibilityScore(roomData) {
    let score = 1.0;

    // Reduce score for small rooms
    if (roomData.dimensions.area < 4) score *= 0.8;

    // Reduce score for rooms without direct connections
    if (roomData.type === 'corridor') score *= 1.2;

    // Reduce score for high elevation rooms
    if (roomData.elevation_level > 6) score *= 0.9;

    return Math.max(0.1, Math.min(1.0, score));
  }

  /**
   * Get room data by ID
   * @param {string} roomId - Room identifier
   * @returns {Object|null} Room data or null if not found
   */
  getRoomById(roomId) {
    return this.buildingGeometry.rooms?.[roomId] || null;
  }

  /**
   * Generate comprehensive chainage report
   * @param {Object} chainagePath - Chainage path data
   * @returns {Object} Detailed report
   */
  generateChainageReport(chainagePath) {
    const report = {
      report_id: `chainage_rpt_${Date.now()}`,
      path_name: chainagePath.name || 'Building Chainage Path',
      generated_at: new Date().toISOString(),

      // Path Summary
      summary: {
        total_rooms: chainagePath.room_sequence?.length || 0,
        total_length: chainagePath.total_length || 0,
        orientation: chainagePath.coordinate_system?.orientation || 'unknown',
        elevation_range: chainagePath.coordinate_system?.elevation_range || { min: 0, max: 0 }
      },

      // Room-by-Room Breakdown
      room_analysis: chainagePath.room_chainages?.map(roomChainage => {
        const room = this.getRoomById(roomChainage.room_id);

        return {
          room_id: roomChainage.room_id,
          room_name: room?.name || `Room ${roomChainage.room_id}`,
          chainage_position: roomChainage.chainage_position,
          room_type: room?.type || 'unknown',
          accessibility_score: this.calculateAccessibilityScore(room || {}),
          connectivity_count: this.roomNetwork[roomChainage.room_id]?.connections?.length || 0
        };
      }) || [],

      // Navigation Analysis
      navigation_analysis: {
        primary_directions: chainagePath.directional_vectors || [],
        elevation_changes: this.analyzeElevationChanges(chainagePath),
        accessibility_issues: this.identifyAccessibilityIssues(chainagePath),
        coordination_requirements: this.analyzeCoordinationRequirements(chainagePath)
      },

      // Compliance and Standards
      compliance: {
        applicable_standards: ['ASAQS', 'SANS_1200', 'CIDB_BPG_QS'],
        measurement_precisions: {
          linear: '±5mm',
          angular: '±0.1°',
          elevation: '±3mm'
        },
        certification_requirements: 'Professional QS verification required'
      },

      // Visualization Data
      visualization: {
        path_coordinates: this.extractPathCoordinates(chainagePath),
        room_colors: this.generateRoomColorScheme(chainagePath),
        elevation_profile: chainagePath.elevation_profile || []
      }
    };

    console.log(`📊 Generated enhanced chainage report for path through ${chainagePath.room_sequence?.length || 0} rooms`);
    return report;
  }

  // ===============================================
  // ANALYSIS METHODS
  // ===============================================

  /**
   * Analyze elevation changes in the path
   * @param {Object} chainagePath - Path data
   * @returns {Array} Elevation change analysis
   */
  analyzeElevationChanges(chainagePath) {
    return chainagePath.elevation_profile?.map((point, index) => {
      if (index === 0) return { ...point, change: 0, type: 'baseline' };

      const prevElevation = chainagePath.elevation_profile[index - 1].elevation;
      const change = point.elevation - prevElevation;

      return {
        ...point,
        change,
        type: this.classifyElevationChange(change),
        accessibility_cost: Math.abs(change) > 3 ? 'high' : Math.abs(change) > 1 ? 'medium' : 'low'
      };
    }) || [];
  }

  /**
   * Classify elevation change type
   * @param {number} change - Elevation change in meters
   * @returns {string} Change type classification
   */
  classifyElevationChange(change) {
    const absChange = Math.abs(change);

    if (absChange < 0.1) return 'negligible';
    if (absChange <= 0.5) return 'minor_step';
    if (absChange <= 1.5) return 'stair_accessible';
    if (absChange <= 3) return 'stairs_required';
    return 'extended_vertical_transport';
  }

  /**
   * Identify accessibility issues
   * @param {Object} chainagePath - Path data
   * @returns {Array} Accessibility issues
   */
  identifyAccessibilityIssues(chainagePath) {
    const issues = [];

    chainagePath.path_segments?.forEach((segment, index) => {
      // Check segment length
      if (segment.segment_length < 1.2) {
        issues.push({
          type: 'narrow_passage',
          severity: 'medium',
          location: segment.from_room,
          description: `Passage through ${segment.from_room} is only ${segment.segment_length.toFixed(2)}m wide`
        });
      }

      // Check elevation changes
      if (Math.abs(segment.elevation_change) > 1) {
        issues.push({
          type: 'vertical_transition',
          severity: Math.abs(segment.elevation_change) > 2 ? 'high' : 'medium',
          location: segment.from_room,
          description: `Elevation change of ${segment.elevation_change.toFixed(2)}m at ${segment.from_room}`
        });
      }
    });

    return issues;
  }

  /**
   * Analyze coordination requirements
   * @param {Object} chainagePath - Path data
   * @returns {Array} Coordination requirements
   */
  analyzeCoordinationRequirements(chainagePath) {
    return chainagePath.room_sequence?.map(roomId => {
      const room = this.getRoomById(roomId);

      return {
        room_id: roomId,
        mep_clearances: this.analyzeMEPClearances(room),
        structural_requirements: this.analyzeStructuralRequirements(room),
        accessibility_requirements: this.analyzeAccessibilityRequirements(room),
        fire_safety_requirements: this.analyzeFireSafetyRequirements(room)
      };
    }) || [];
  }

  // ===============================================
  // UTILITY METHODS
  // ===============================================

  /**
   * Extract 3D coordinates from path
   * @param {Object} chainagePath - Path data
   * @returns {Array} Array of coordinate points
   */
  extractPathCoordinates(chainagePath) {
    const coordinates = [];

    chainagePath.room_sequence?.forEach(roomId => {
      const room = this.getRoomById(roomId);
      if (room && room.center_coordinate) {
        coordinates.push({
          room_id: roomId,
          ...room.center_coordinate
        });
      }
    });

    return coordinates;
  }

  /**
   * Generate color scheme for rooms
   * @param {Object} chainagePath - Path data
   * @returns {Object} Room color mapping
   */
  generateRoomColorScheme(chainagePath) {
    const colors = [
      '#FFEAA7', // Yellow - living areas
      '#A29BFE', // Purple - bedrooms
      '#FD79A8', // Pink - bathrooms
      '#55EFC4', // Teal - service areas
      '#FDCB6E', // Orange - corridors
      '#BB8FCE', // Light purple - specialized spaces
      '#85C1E9'  // Light blue - circulation
    ];

    const colorScheme = {};

    chainagePath.room_sequence?.forEach((roomId, index) => {
      const colorIndex = index % colors.length;
      colorScheme[roomId] = colors[colorIndex];
    });

    return colorScheme;
  }

  /**
   * Analysis helper methods (placeholder implementations)
   */
  analyzeMEPClearances = (room) => ({
    electrical: '200mm clearance zones required',
    plumbing: '150mm clearance zones required',
    hvac: '300mm clearance zones required'
  });

  analyzeStructuralRequirements = (room) => ({
    load_bearing_paths: room?.type === 'structural' ? 'high' : 'normal',
    deflection_limits: 'as per design specifications'
  });

  analyzeAccessibilityRequirements = (room) => ({
    accessible_route: room?.accessibility_score || 0,
    minimum_width: '1200mm',
    headroom_height: '2100mm'
  });

  analyzeFireSafetyRequirements = (room) => ({
    emergency_access: 'must maintain clear egress paths',
    compartmentalization: room?.fire_compartment || 'standard'
  });
}

// Enhanced Dimensional Analysis Service with building chainage
class EnhancedDimensionalAnalysisService {

  constructor() {
    this.buildingPathfinder = new BuildingChainagePathfinder(this);
  }

  /**
   * Enhanced dimensional position calculations with building navigation
   * @param {Object} measurement - Measurement data
   * @param {Array} gridLines - Grid lines data
   * @param {Object} buildingGeometry - Optional building geometry for room navigation
   * @returns {Object} Enhanced dimensional positions
   */
  calculateEnhancedDimensionalPositions(measurement, gridLines, buildingGeometry = null) {
    // Load building geometry if provided
    if (buildingGeometry && this.buildingPathfinder) {
      this.buildingPathfinder.loadBuildingGeometry(buildingGeometry);
    }

    // Base dimensional calculations
    const basePositions = {
      standard_grid_intersections: [],
      chainage_values: [],
      coordinate_mappings: {}
    };

    // Calculate intersections with grid lines
    gridLines.forEach(grid => {
      if (this.isMeasurementNearGridLine(measurement, grid)) {
        basePositions.standard_grid_intersections.push({
          grid_line_id: grid.id || grid.name,
          intersection_point: this.calculateIntersectionPoint(measurement, grid),
          chainage_value: this.calculateChainageAlongGrid(measurement, grid),
          perpendicular_distance: this.calculatePerpendicularDistance(measurement, grid),
          intersection_type: this.determineIntersectionType(measurement, grid)
        });
      }
    });

    // Enhanced calculations when building geometry is available
    const enhancedFeatures = {
      room_navigation_paths: [],
      multi_level_chainage: [],
      spatial_navigation: {}
    };

    if (buildingGeometry && measurement.room_id) {
      enhancedFeatures.room_navigation_paths = this.calculateRoomNavigationPaths(measurement, buildingGeometry);
      enhancedFeatures.multi_level_chainage = this.calculateMultiLevelChainage(measurement, buildingGeometry);
      enhancedFeatures.spatial_navigation = this.analyzeSpatialConnectivity(measurement, buildingGeometry);
    }

    return {
      ...basePositions,
      enhanced_features: enhancedFeatures,
      measurement_context: {
        room_placement: measurement.room_id || 'unknown',
        elevation_context: this.determineElevationContext(measurement, buildingGeometry),
        building_integration: this.analyzeBuildingIntegration(measurement, buildingGeometry)
      },
      precision_analysis: this.calculatePrecisionMetrics(measurement, gridLines)
    };
  }

  /**
   * Create dynamic gridline through building rooms
   * @param {Array} roomSequence - Sequence of room IDs (e.g., ['living_room', 'kitchen', 'bedroom'])
   * @param {Object} buildingGeometry - Building data with room coordinates
   * @param {Object} options - Gridline creation options
   * @returns {Object} Dynamic gridline data with room navigation
   */
  createDynamicGridlineThroughRooms(roomSequence, buildingGeometry, options = {}) {
    // Load building geometry
    this.buildingPathfinder.loadBuildingGeometry(buildingGeometry);

    // Create dynamic gridline specification
    const gridlineSpec = {
      type: 'through_rooms',
      room_sequence: roomSequence,
      measurement_method: options.measurement_method || '3d_room_grid_system',
      name: `Dynamic Gridline: ${roomSequence.join(' → ')}`,
      ...options
    };

    // Generate the dynamic gridline
    const dynamicGridline = this.buildingPathfinder.createDynamicGridline(gridlineSpec);

    console.log(`✅ Created dynamic gridline through ${roomSequence.length} rooms via chainage system`);

    return {
      ...dynamicGridline,
      visualization_ready: true,
      navchainageation_data: this.extractNavigationData(dynamicGridline),
      measurement_points: this.generateMeasurementPoints(dynamicGridline)
    };
  }

  /**
   * Generate comprehensive chainage path analysis
   * @param {Object} pathData - Path specification
   * @param {Object} buildingGeometry - Building data
   * @returns {Object} Complete chainage analysis
   */
  generateChainagePathAnalysis(pathData, buildingGeometry) {
    // Load building data
    this.buildingPathfinder.loadBuildingGeometry(buildingGeometry);

    // Create complete chainage path
    const chainagePath = {
      id: `chainpath_${Date.now()}`,
      name: pathData.name || 'Building Chainage Analysis',
      room_sequence: pathData.room_sequence,
      analysis_type: 'comprehensive_3d_navigation',
      created_at: new Date().toISOString()
    };

    // Generate the actual path through rooms
    this.buildingPathfinder.generateBuildingChainagePath(
      pathData.room_sequence,
      pathData.start_point || { x: 0, y: 0, z: 0 },
      pathData.primary_direction || { x: 1, y: 0, z: 0 }
    );

    // Copy path data from pathfinder
    Object.assign(chainagePath, {
      total_length: this.buildingPathfinder.chainagePaths[0]?.total_length || 0,
      path_segments: this.buildingPathfinder.chainagePaths[0]?.path_segments || [],
      elevation_profile: this.buildingPathfinder.generateElevationProfile(pathData.room_sequence),
      coordinate_system: this.buildingPathfinder.calculateElevationRange(pathData.room_sequence)
    });

    // Generate comprehensive report
    const analysisReport = this.buildingPathfinder.generateChainageReport(chainagePath);

    console.log(`📊 Generated comprehensive chainage analysis: ${chainagePath.total_length.toFixed(2)}m through ${pathData.room_sequence.length} rooms`);

    return {
      chainage_path: chainagePath,
      analysis_report: analysisReport,
      recommendations: this.generateImprovementRecommendations(analysisReport),
      visualization_data: this.prepareVisualizationData(chainagePath)
    };
  }

  // ===============================================
  // UTILITY METHODS
  // ===============================================

  /**
   * Calculate intersection
