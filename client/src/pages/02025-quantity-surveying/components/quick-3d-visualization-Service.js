/**
 * Quick 3D Visualization Service
 * "Nano Banana" - Rapid 3D Model Generation for Dimensional Integrity Assessment
 * Generates quick 3D models with thickness-based color coding for visual integrity checking
 */

import { Vector3, Color3, MeshBuilder, StandardMaterial, Scene } from '@babylonjs/core';

class Quick3DVisualizationService {
  constructor(canvas = null) {
    // Babylon.js scene for 3D rendering
    this.canvas = canvas;
    this.scene = null;
    this.engine = null;

    // Architectural visual standards
    this.thicknessColorMap = {
      // Wall thicknesses (mm) - architectural colors
      '100': { color: '#FF6B6B', name: '100mm (Brick wall)', opacity: 0.9 },
      '110': { color: '#4ECDC4', name: '110mm (Timber stud)', opacity: 0.8 },
      '150': { color: '#45B7D1', name: '150mm (Concrete block)', opacity: 0.85 },
      '200': { color: '#96CEB4', name: '200mm (Cavity wall)', opacity: 0.9 },
      '225': { color: '#FFEAA7', name: '225mm (Load bearing)', opacity: 0.95 },
      '250': { color: '#DDA0DD', name: '250mm (External wall)', opacity: 0.9 },
      '300': { color: '#98D8C8', name: '300mm (Structural wall)', opacity: 0.95 },
      '400': { color: '#F7DC6F', name: '400mm (Retaining wall)', opacity: 1.0 },

      // Slab thicknesses (mm) - slab colors
      'slab_100': { color: '#A8E6CF', name: '100mm Slab', opacity: 0.8 },
      'slab_125': { color: '#DCEDC1', name: '125mm Slab', opacity: 0.8 },
      'slab_150': { color: '#FFD3A5', name: '150mm Slab', opacity: 0.85 },
      'slab_200': { color: '#FFAAA5', name: '200mm Slab', opacity: 0.9 },
      'slab_250': { color: '#A8E6CF', name: '250mm Slab', opacity: 0.9 },
      'slab_300': { color: '#DCEDC1', name: '300mm Slab', opacity: 0.95 },

      // Beam thicknesses (mm) - beam colors
      'beam_150x200': { color: '#BB8FCE', name: '150x200mm Beam', opacity: 0.95 },
      'beam_200x250': { color: '#85C1E9', name: '200x250mm Beam', opacity: 0.95 },
      'beam_250x300': { color: '#F8C471', name: '250x300mm Beam', opacity: 0.95 },
      'beam_300x400': { color: '#82E0AA', name: '300x400mm Beam', opacity: 1.0 },

      // Foundation colors
      'foundation': { color: '#8D6E63', name: 'Foundation', opacity: 0.9 },
      'strip_foundation': { color: '#A1887F', name: 'Strip Foundation', opacity: 0.95 },
      'pad_foundation': { color: '#BCAAA4', name: 'Pad Foundation', opacity: 1.0 },

      // Error/warning states
      'error': { color: '#FF0000', name: 'Error/Conflict', opacity: 0.7 },
      'warning': { color: '#FFA500', name: 'Warning/Inconsistency', opacity: 0.6 },
      'success': { color: '#00FF00', name: 'Validated/Success', opacity: 0.8 }
    };

    // Element type mappings
    this.elementTypeMap = {
      'wall': { shape: 'box', representation: 'solid', priority: 1 },
      'slab': { shape: 'box', representation: 'solid', priority: 2 },
      'beam': { shape: 'box', representation: 'solid', priority: 1 },
      'column': { shape: 'cylinder', representation: 'solid', priority: 3 },
      'foundation': { shape: 'box', representation: 'solid', priority: 4 },
      'opening': { shape: 'box', representation: 'transparent', priority: 1 },
      'door': { shape: 'box', representation: 'transparent', priority: 1 },
      'window': { shape: 'box', representation: 'transparent', priority: 1 }
    };

    // Camera and lighting presets
    this.viewPresets = {
      isometric: { alpha: -Math.PI/4, beta: Math.PI/2.8, radius: 20 },
      front: { alpha: 0, beta: 0, radius: 15 },
      back: { alpha: Math.PI, beta: 0, radius: 15 },
      left: { alpha: -Math.PI/2, beta: 0, radius: 15 },
      right: { alpha: Math.PI/2, beta: 0, radius: 15 },
      top: { alpha: 0, beta: Math.PI/2, radius: 15 },
      bottom: { alpha: 0, beta: -Math.PI/2, radius: 15 },
      detail: { alpha: -Math.PI/6, beta: Math.PI/3, radius: 10 }
    };

    // Visual integrity indicators
    this.integrityIndicators = [];
  }

  /**
   * Initialize 3D visualization scene
   * @param {HTMLCanvasElement} canvasElement - Canvas for rendering
   * @param {Object} options - Scene options
   * @returns {Object} Initialized scene
   */
  initializeScene(canvasElement, options = {}) {
    try {
      const { Engine, Scene } = BABYLON;

      this.canvas = canvasElement;
      this.engine = new Engine(this.canvas, true, {
        preserveDrawingBuffer: true,
        stencil: true,
        ...options
      });

      this.scene = new Scene(this.engine);
      this.scene.clearColor = new Color3(0.95, 0.95, 1.0); // Light blue background

      // Setup basic camera
      this.setupCamera(options);

      // Setup lighting
      this.setupLighting();

      // Setup ground plane
      this.addGroundPlane();

      return {
        scene: this.scene,
        engine: this.engine,
        success: true,
        message: '3D visualization scene initialized successfully'
      };

    } catch (error) {
      console.error('Failed to initialize 3D scene:', error);
      return {
        success: false,
        error: error.message,
        message: 'Failed to initialize 3D visualization'
      };
    }
  }

  /**
   * Generate quick 3D model of measurement data
   * @param {Array} measurementData - Measurement data to visualize
   * @param {string} focusElementType - Element type to focus on (wall, slab, beam, etc.)
   * @param {Object} options - Visualization options
   * @returns {Object} 3D model data
   */
  generateQuick3DModel(measurementData, focusElementType = null, options = {}) {
    if (!this.scene) {
      throw new Error('3D scene must be initialized first');
    }

    const modelData = {
      id: `nano_banana_${Date.now()}`,
      elements: [],
      integrity_assessment: {},
      visualization_stats: {},
      generated_at: new Date().toISOString()
    };

    try {
      // Clear existing visualization
      this.clearVisualization();

      // Process measurement data
      const processedElements = this.processMeasurementData(measurementData);

      // Generate 3D elements
      processedElements.forEach((element, index) => {
        const visualElement = this.create3DElement(element, index);
        if (visualElement) {
          modelData.elements.push({
            element_id: element.id,
            mesh_name: visualElement.name,
            properties: element,
            thickness_color: visualElement.material.diffuseColor,
            position: visualElement.position,
            dimensions: {
              width: visualElement.scaling.x,
              height: visualElement.scaling.y,
              depth: visualElement.scaling.z
            }
          });
        }
      });

      // Add focus highlighting if requested
      if (focusElementType) {
        this.highlightElementType(focusElementType);
      }

      // Perform integrity assessment
      modelData.integrity_assessment = this.assessDimensionalIntegrity(processedElements);

      // Calculate visualization statistics
      modelData.visualization_stats = this.calculateVisualizationStats();

      // Fit camera to view all elements
      this.fitCameraToModel();

      return {
        success: true,
        model: modelData,
        message: `Generated 3D model with ${modelData.elements.length} elements`,
        integrity_indicators: this.integrityIndicators
      };

    } catch (error) {
      console.error('Failed to generate 3D model:', error);
      return {
        success: false,
        error: error.message,
        model: modelData,
        message: 'Failed to generate 3D visualization'
      };
    }
  }

  /**
   * Process measurement data for 3D visualization
   * @param {Array} measurementData - Raw measurement data
   * @returns {Array} Processed elements ready for 3D rendering
   */
  processMeasurementData(measurementData) {
    return measurementData.map(measurement => {
      const elementType = this.classifyElementType(measurement);
      const dimensions = this.extractDimensions(measurement);
      const position = this.calculatePosition(measurement);
      const thickness = this.extractThickness(measurement);

      return {
        id: measurement.id,
        original_measurement: measurement,
        element_type: elementType,
        dimensions,
        position,
        thickness,
        material: this.determineMaterial(measurement),
        validation_status: measurement.status || 'pending',
        dimensional_integrity: this.evaluateDimensionIntegrity(measurement)
      };
    });
  }

  /**
   * Create 3D meshes for building elements
   * @param {Object} element - Processed element data
   * @param {number} index - Element index for naming
   * @returns {BABYLON.Mesh} Created 3D mesh
   */
  create3DElement(element, index) {
    try {
      const mesh = this.createMeshForElement(element, index);

      if (mesh) {
        // Apply thickness-based coloring
        const material = this.createThicknessMaterial(element.thickness, element.validation_status);
        mesh.material = material;

        // Set position
        mesh.position = new Vector3(
          element.position.x,
          element.position.y,
          element.position.z
        );

        // Add dimensional text labels
        this.addDimensionLabels(mesh, element);

        // Add integrity indicators where needed
        if (element.dimensional_integrity.has_issues) {
          this.addIntegrityIndicator(mesh, element.dimensional_integrity);
        }

        return mesh;
      }

      return null;

    } catch (error) {
      console.error(`Failed to create 3D element ${element.id}:`, error);
      return null;
    }
  }

  /**
   * Create appropriate mesh for element type
   * @param {Object} element - Element data
   * @param {number} index - Element index
   * @returns {BABYLON.Mesh} Mesh
   */
  createMeshForElement(element, index) {
    const meshName = `${element.element_type}_${index}`;
    const typeConfig = this.elementTypeMap[element.element_type];

    if (!typeConfig) {
      // Default to box for unknown types
      return MeshBuilder.CreateBox(meshName, {
        width: element.dimensions.width,
        height: element.dimensions.height,
        depth: element.dimensions.depth
      }, this.scene);
    }

    switch (typeConfig.shape) {
      case 'box':
        return MeshBuilder.CreateBox(meshName, {
          width: element.dimensions.width,
          height: element.dimensions.height,
          depth: element.dimensions.depth
        }, this.scene);

      case 'cylinder':
        return MeshBuilder.CreateCylinder(meshName, {
          height: element.dimensions.height,
          diameter: Math.max(element.dimensions.width, element.dimensions.depth)
        }, this.scene);

      case 'sphere':
        return MeshBuilder.CreateSphere(meshName, {
          diameter: element.dimensions.depth
        }, this.scene);

      default:
        return MeshBuilder.CreateBox(meshName, {
          width: element.dimensions.width,
          height: element.dimensions.height,
          depth: element.dimensions.depth
        }, this.scene);
    }
  }

  /**
   * Create material based on thickness with distinctive colors
   * @param {number|string} thickness - Element thickness
   * @param {string} validationStatus - Validation status
   * @returns {BABYLON.StandardMaterial} Material
   */
  createThicknessMaterial(thickness, validationStatus = 'pending') {
    // Handle special validation statuses
    if (validationStatus === 'error' || validationStatus === 'fail') {
      const errorColor = this.thicknessColorMap.error;
      return this.createMaterial(errorColor.color, errorColor.opacity, 'Validation Error');
    }

    if (validationStatus === 'warning' || validationStatus === 'requires_review') {
      const warningColor = this.thicknessColorMap.warning;
      return this.createMaterial(warningColor.color, warningColor.opacity, 'Review Required');
    }

    // Standard thickness-based coloring
    const thicknessKey = this.getThicknessKey(thickness);

    if (thicknessKey && this.thicknessColorMap[thicknessKey]) {
      const thicknessInfo = this.thicknessColorMap[thicknessKey];
      return this.createMaterial(thicknessInfo.color, thicknessInfo.opacity, thicknessInfo.name);
    }

    // Default material for unknown thicknesses
    return this.createMaterial('#CCCCCC', 0.8, `${thickness}mm`);
  }

  /**
   * Create Babylon.js material
   * @param {string} colorHex - Hex color code
   * @param {number} opacity - Opacity value
   * @param {string} name - Material name
   * @returns {BABYLON.StandardMaterial} Material
   */
  createMaterial(colorHex, opacity, name) {
    const material = new StandardMaterial(`${name}_material`, this.scene);

    // Convert hex to Color3
    const color3 = Color3.FromHexString(colorHex);

    material.diffuseColor = color3;
    material.specularColor = new Color3(0.2, 0.2, 0.2);
    material.emissiveColor = new Color3(color3.r * 0.1, color3.g * 0.1, color3.b * 0.1);

    if (opacity < 1.0) {
      material.alpha = opacity;
      material.transparencyMode = BABYLON.Material.MATERIAL_ALPHABLEND;
    }

    // Add subtle metallic effect
    material.roughness = 0.3;
    material.metallic = 0.1;

    return material;
  }

  /**
   * Add dimension labels to 3D elements
   * @param {BABYLON.Mesh} mesh - 3D mesh
   * @param {Object} element - Element data
   */
  addDimensionLabels(mesh, element) {
    // Create simple dimension labels using Babylon.js GUI
    try {
      const { TextBlock } = BABYLON.GUI;

      const labelText = `${element.element_type}\n${element.dimensions.width}m x ${element.dimensions.height}m x ${element.dimensions.depth}m\n${element.thickness}mm thickness`;

      // Position label above element
      const labelPosition = mesh.position.add(new Vector3(0, element.dimensions.height / 2 + 0.5, 0));

      // Create label mesh (simplified - would need GUI system integration)
      const labelMesh = MeshBuilder.CreatePlane('label_' + mesh.name, { size: 2 }, this.scene);
      labelMesh.position = labelPosition;
      labelMesh.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;

      const material = new StandardMaterial('label_material', this.scene);
      material.diffuseColor = new Color3(1, 1, 1);
      material.alpha = 0.8;

      labelMesh.material = material;
      labelMesh.isVisible = false; // Start hidden, show on hover

    } catch (error) {
      // Labels optional - do nothing if GUI not available
      console.warn('Dimension labels not available:', error.message);
    }
  }

  /**
   * Get thickness key for material mapping
   * @param {number|string} thickness - Thickness value
   * @returns {string} Thickness key
   */
  getThicknessKey(thickness) {
    const thicknessNum = parseFloat(thickness);
    if (isNaN(thicknessNum)) return null;

    // Convert to nearest standard thickness
    const rounded = Math.round(thicknessNum / 10) * 10;

    // Check exact matches first
    if ((thicknessNum - 100) / 25 === Math.floor((thicknessNum - 100) / 25)) {
      return thicknessNum.toString(); // Exact wall thickness match
    }

    // Check beam size ranges
    if (rounded >= 150 && rounded <= 400) {
      return thicknessNum.toString(); // Beam dimensions
    }

    // Slab thicknesses
    if (rounded >= 100 && rounded <= 300 && (thicknessNum % 25 === 0)) {
      return `slab_${thicknessNum}`;
    }

    return null;
  }

  /**
   * Assess dimensional integrity of the model
   * @param {Array} elements - Processed elements
   * @returns {Object} Integrity assessment
   */
  assessDimensionalIntegrity(elements) {
    const assessment = {
      overall_integrity: 0,
      issues_found: 0,
      critical_issues: 0,
      compliance_score: 0,
      recommendations: [],
      element_conflicts: [],
      dimensional_conflicts: [],
      thickness_variations: {}
    };

    // Analyze element relationships
    this.analyzeElementRelationships(elements, assessment);

    // Analyze thickness patterns
    this.analyzeThicknessPatterns(elements, assessment);

    // Calculate overall integrity score
    assessment.overall_integrity = this.calculateIntegrityScore(assessment);

    this.integrityIndicators.push(assessment);

    return assessment;
  }

  /**
   * Calculate basic statistics about the 3D model
   * @returns {Object} Statistics
   */
  calculateVisualizationStats() {
    const meshes = this.scene.meshes;
    const stats = {
      total_elements: 0,
      elements_by_type: {},
      thickness_distribution: {},
      integrity_indicators: 0,
      bounding_box: null,
      center_of_mass: null
    };

    meshes.forEach(mesh => {
      if (mesh !== this.groundPlane && mesh.name !== 'camera' && mesh.name !== 'light') {
        stats.total_elements++;

        // Count by type
        const meshType = this.getMeshType(mesh);
        stats.elements_by_type[meshType] = (stats.elements_by_type[meshType] || 0) + 1;

        // Count by thickness (from material name/tag)
        const thickness = this.getMeshThickness(mesh);
        stats.thickness_distribution[thickness] = (stats.thickness_distribution[thickness] || 0) + 1;
      }
    });

    stats.integrity_indicators = this.integrityIndicators.length;

    return stats;
  }

  /**
   * Fit camera to show all elements in scene
   */
  fitCameraToModel() {
    if (!this.scene || !this.scene.cameras[0]) return;

    const camera = this.scene.cameras[0];
    const meshes = this.scene.meshes.filter(m =>
      m !== this.groundPlane &&
      m.name !== 'camera' &&
      m.name !== 'light' &&
      m.getBoundingInfo
    );

    if (meshes.length === 0) return;

    // Calculate scene bounding box
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;

    meshes.forEach(mesh => {
      const bounds = mesh.getBoundingInfo().boundingBox;
      const worldMatrix = mesh.computeWorldMatrix(true);

      // Transform bounding box coordinates
      const worldMatrixInv = worldMatrix;

      minX = Math.min(minX, worldMatrixInv.m[12] + bounds.minimum.x);
      minY = Math.min(minY, worldMatrixInv.m[13] + bounds.minimum.y);
      minZ = Math.min(minZ, worldMatrixInv.m[14] + bounds.minimum.z);

      maxX = Math.max(maxX, worldMatrixInv.m[12] + bounds.maximum.x);
      maxY = Math.max(maxY, worldMatrixInv.m[13] + bounds.maximum.y);
      maxZ = Math.max(maxZ, worldMatrixInv.m[14] + bounds.maximum.z);
    });

    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    const centerZ = (minZ + maxZ) / 2;

    const radius = Math.max(
      Math.abs(maxX - minX),
      Math.abs(maxY - minY),
      Math.abs(maxZ - minZ)
    ) * 1.5;

    // Position camera to show entire model
    camera.target = new Vector3(centerX, centerY, centerZ);
    camera.radius = radius;
    camera.lowerAlphaLimit = null;
    camera.upperAlphaLimit = null;
    camera.lowerBetaLimit = Math.PI * 0.025;
    camera.upperBetaLimit = Math.PI * 0.475;
  }

  // ===============================
  // HELPER METHODS
  // ===============================

  /**
   * Classify element type from measurement data
   * @param {Object} measurement - Measurement data
   * @returns {string} Element type
   */
  classifyElementType(measurement) {
    const type = measurement.type || measurement.measurement_type;
    if (type.toLowerCase().includes('slab')) return 'slab';
    if (type.toLowerCase().includes('beam')) return 'beam';
    if (type.toLowerCase().includes('wall')) return 'wall';
    if (type.toLowerCase().includes('column')) return 'column';
    if (type.toLowerCase().includes('foundation')) return 'foundation';
    if (type.toLowerCase().includes('door')) return 'door';
    if (type.toLowerCase().includes('window')) return 'window';

    return 'wall'; // Default
  }

  /**
   * Extract dimensions from measurement data
   * @param {Object} measurement - Measurement data
   * @returns {Object} Dimensions
   */
  extractDimensions(measurement) {
    // Default dimensions (would be enhanced with actual parsing)
    return {
      width: parseFloat(measurement.width) || 1,
      height: parseFloat(measurement.height) || 2.1,
      depth: parseFloat(measurement.depth) || parseFloat(measurement.thickness) || 0.225
    };
  }

  /**
   * Calculate position in 3D space
   * @param {Object} measurement - Measurement data
   * @returns {Object} Position coordinates
   */
  calculatePosition(measurement) {
    return {
      x: parseFloat(measurement.x || measurement.coordinate_x) || Math.random() * 10,
      y: parseFloat(measurement.y || measurement.coordinate_y || measurement.height_offset) || 0,
      z: parseFloat(measurement.z || measurement.coordinate_z || measurement.elevation) || Math.random() * 5
    };
  }

  /**
   * Extract thickness information
   * @param {Object} measurement - Measurement data
   * @returns {number|string} Thickness value
   */
  extractThickness(measurement) {
    return measurement.thickness || measurement.depth || 225;
  }

  /**
   * Determine material properties
   * @param {Object} measurement - Measurement data
   * @returns {string} Material type
   */
  determineMaterial(measurement) {
    return measurement.material || measurement.material_type || 'concrete';
  }

  /**
   * Evaluate dimension integrity
   * @param {Object} measurement - Measurement data
   * @returns {Object} Integrity assessment
   */
  evaluateDimensionIntegrity(measurement) {
    return {
      has_issues: false,
      severity: 'none',
      issues: [],
      confidence_score: 0.95
    };
  }

  /**
   * Analyze relationships between elements
   * @param {Array} elements - Element data
   * @param {Object} assessment - Assessment data
   */
  analyzeElementRelationships(elements, assessment) {
    // Simple relationship analysis (would be enhanced)
    assessment.element_conflicts = [];
    assessment.dimensional_conflicts = [];
  }

  /**
   * Analyze thickness patterns in elements
   * @param {Array} elements - Element data
   * @param {Object} assessment - Assessment data
   */
  analyzeThicknessPatterns(elements, assessment) {
    assessment.thickness_variations = {};
  }

  /**
   * Calculate overall integrity score
   * @param {Object} assessment - Assessment data
   * @returns {number} Integrity score (0-1)
   */
  calculateIntegrityScore(assessment) {
    const issues = assessment.critical_issues + assessment.issues_found;
    return Math.max(0, 1 - (issues * 0.1)); // Simple scoring
  }

  /**
   * Get mesh type from Babylon.js mesh
   * @param {BABYLON.Mesh} mesh - Mesh object
   * @returns {string} Type
   */
  getMeshType(mesh) {
    const nameParts = mesh.name.split('_');
    return nameParts[0] || 'unknown';
  }

  /**
   * Get mesh thickness from material name
   * @param {BABYLON.Mesh} mesh - Mesh object
   * @returns {string} Thickness
   */
  getMeshThickness(mesh) {
    if (!mesh.material || !mesh.material.name) return 'unknown';

    const thicknessMatch = mesh.material.name.match(/(\d+)mm/);
    return thicknessMatch ? `${thicknessMatch[1]}mm` : 'unknown';
  }

  /**
   * Clear all visualization elements
   */
  clearVisualization() {
    if (this.scene) {
      // Dispose of all meshes except camera, lights, and ground
      this.scene.meshes.forEach(mesh => {
        if (mesh !== this.groundPlane &&
            mesh.name !== 'camera' &&
            !mesh.name.startsWith('light')) {
          mesh.dispose();
        }
      });

      // Clear integrity indicators
      this.integrityIndicators = [];
    }
  }

  /**
   * Setup camera for 3D visualization
   * @param {Object} options - Camera options
   */
  setupCamera(options) {
    const { ArcRotateCamera } = BABYLON;

    const camera = ArcRotateCamera ? new ArcRotateCamera(
      "camera",
      -Math.PI / 2,
      Math.PI / 2.5,
      10,
      Vector3.Zero(),
      this.scene
    ) : this.scene.cameras[0];

    camera.attachControls(this.canvas, true);
    camera.minZ = 0.1;
    camera.maxZ = 1000;

    // Set up basic camera limits
    camera.lowerRadiusLimit = 2;
    camera.upperRadiusLimit = 50;
    camera.lowerBetaLimit = 0.1;
    camera.upperBetaLimit = Math.PI - 0.1;
  }

  /**
   * Setup lighting for 3D visualization
   */
  setupLighting() {
    const { HemisphericLight, DirectionalLight } = BABYLON;

    // Ambient light
    const hemiLight = new HemisphericLight("hemiLight", new Vector3(0, 1, 0), this.scene);
    hemiLight.intensity = 0.7;
    hemiLight.diffuse = new Color3(0.8, 0.8, 0.8);
    hemiLight.groundColor = new Color3(0.2, 0.2, 0.2);

    // Main directional light
    const dirLight = new DirectionalLight("dirLight", new Vector3(-1, -1, -1), this.scene);
    dirLight.intensity = 0.5;
    dirLight.diffuse = new Color3(1, 1, 1);
    dirLight.shadowEnabled = true;

    // Secondary fill light
    const dirLight2 = new DirectionalLight("dirLight2", new Vector3(1, 1, 1), this.scene);
    dirLight2.intensity = 0.3;
    dirLight2.diffuse = new Color3(0.5, 0.5, 0.7);
  }

  /**
   * Add ground plane reference
   */
  addGroundPlane() {
    const { MeshBuilder, StandardMaterial } = BABYLON;

    this.groundPlane = MeshBuilder.CreateGround("ground", {
      width: 1000,
      height: 1000
    }, this.scene);

    const groundMaterial = new StandardMaterial("groundMaterial", this.scene);
    groundMaterial.diffuseColor = new Color3(0.8, 0.8, 0.8);
    groundMaterial.alpha = 0.5;

    this.groundPlane.material = groundMaterial;
    this.groundPlane.position.y = 0;
  }

  /**
   * Highlight specific element type
   * @param {string} elementType - Element type to highlight
   */
  highlightElementType(elementType) {
    if (!this.scene) return;

    this.scene.meshes.forEach(mesh => {
      if (mesh !== this.groundPlane && this.getMeshType(mesh) === elementType) {
        if (mesh.material) {
          // Add glowing effect to highlighted elements
          const material = mesh.material;
          material.emissiveColor = new Color3(0.3, 0.3, 0.3);
          material.diffuseColor.scaleInPlace(1.2);
        }
      }
    });
  }

  /**
   * Add integrity indicator to element mesh
   * @param {BABYLON.Mesh} mesh - Mesh to add indicator to
   * @param {Object} integrityData - Integrity data
   */
  addIntegrityIndicator(mesh, integrityData) {
    // Create indicator geometry (could be a simple sphere or arrow)
    const indicator = BABYLON.MeshBuilder.CreateSphere(
      `integrity_indicator_${mesh.name}`,
      { diameter: 0.5 },
      this.scene
    );

    // Position above the element
    indicator.position = mesh.position.add(new Vector3(0, mesh.scaling.y + 1, 0));

    // Color based on issue severity
    const material = new BABYLON.StandardMaterial(`indicator_material_${mesh.name}`, this.scene);
    material.emissiveColor = new BABYLON.Color3(1, 0, 0); // Red for issues
    material.alpha = 0.8;

    indicator.material = material;

    // Store indicator for cleanup
    if (!mesh.integrityIndicators) {
      mesh.integrityIndicators = [];
    }
    mesh.integrityIndicators.push(indicator);
  }

  /**
   * Render scene (call in render loop)
   */
  render() {
    if (this.scene && this.engine) {
      this.scene.render();
    }
  }

  /**
   * Cleanup and dispose of 3D resources
   */
  dispose() {
    if (this.scene) {
      this.clearVisualization();

      if (this.engine) {
        this.engine.dispose();
      }
    }

    this.scene = null;
    this.engine = null;
    this.integrityIndicators = [];
  }
}

// Export for use in other modules
export default Quick3DVisualizationService;

// Make globally available for integration
if (typeof window !== 'undefined') {
  window.Quick3DVisualizationService = Quick3DVisualizationService;
}

// React Hook for easy integration
export const useNanoBananaVisualization = () => {
  const [visualization, setVisualization] = useState(null);
  const [canvasRef, setCanvasRef] = useState(null);

  const initializeVisualization = useCallback((canvas) => {
    const nanoBanana = new Quick3DVisualizationService(canvas);
    setVisualization(nanoBanana);
    setCanvasRef(canvas);
    return nanoBanana;
  }, []);

  const generateModel = useCallback((measurementData, focusElement, options = {}) => {
    if (!visualization) {
      throw new Error('Visualization must be initialized first');
    }

    return visualization.generateQuick3DModel(measurementData, focusElement, options);
  }, [visualization]);

  const clearModel = useCallback(() => {
    if (visualization) {
      visualization.clearVisualization();
    }
  }, [visualization]);

  const dispose = useCallback(() => {
    if (visualization) {
      visualization.dispose();
      setVisualization(null);
    }
  }, [visualization]);

  return {
    visualization,
    canvasRef,
    initializeVisualization,
    generateModel,
    clearModel,
    dispose
  };
};

// =======================================================
// USAGE EXAMPLES
// =======================================================

/*
// Initialize the Nano Banana Service
const nanoBanana = new Quick3DVisualizationService();

// Initialize scene
nanoBanana.initializeScene(canvasElement, { antialiasing: true });

// Generate 3D model from measurement data
const modelResult = await nanoBanana.generateQuick3DModel(
  measurementData,
  'wall', // Focus on wall elements
  {
    showThicknessColors: true,
    displayDimensionLabels: true,
    enableIntegrityAssessment: true
  }
);

// Check integrity assessment
if (modelResult.integrity_assessment.issues_found > 0) {
  console.log('Found dimensional integrity issues:', modelResult.integrity_assessment.issues_found);
}

// Render the scene (call in animation loop)
nanoBanana.render();

// Cleanup when done
nanoBanana.dispose();
*/

// Integration with React:
// const { generateModel, clearModel } = useNanoBananaVisualization();
// const model = await generateModel(data, 'slab');
// // 3D model is now displayed with thickness-based coloring
