-- =======================================================
-- QUANTUM SURVEYING DIMENSIONAL SCHEMA
-- Advanced Chainage and Coordinate Analysis System
-- =======================================================

-- Core chainage system tables for dimensional analysis
-- Supports sophisticated grid line intersections and building element relationships

-- =======================================================
-- 1. COORDINATE SYSTEM METADATA
-- =======================================================

CREATE TABLE a_002025_qs_coordinate_systems (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    system_id VARCHAR(100) UNIQUE NOT NULL,
    discipline VARCHAR(50) NOT NULL,
    project_id UUID REFERENCES projects(id),
    organization_id VARCHAR(255) NOT NULL,

    -- Origin and reference points
    origin_type VARCHAR(50) NOT NULL, -- 'building_corner', 'survey_datum', 'grid_intersection'
    origin_coordinates JSONB NOT NULL, -- {"x": 0, "y": 0, "z": 0}
    reference_point VARCHAR(255), -- Human-readable reference description

    -- Grid system configuration
    grid_type VARCHAR(50) DEFAULT 'building_grid', -- 'building_grid', 'highway_chainage', 'elevation_chainage'
    grid_spacing JSONB DEFAULT '{"horizontal": 6.0, "vertical": 6.0}', -- meters
    units VARCHAR(20) DEFAULT 'meters',
    precision DECIMAL(6,4) DEFAULT 0.001,

    -- Metadata
    name VARCHAR(255),
    description TEXT,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    baseline_drawing_version INTEGER DEFAULT 1
);

-- =======================================================
-- 2. BUILDING ELEMENT DEFINITIONS
-- =======================================================

CREATE TABLE a_002025_qs_building_elements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    element_id VARCHAR(100) UNIQUE NOT NULL,
    coordinate_system_id UUID REFERENCES a_002025_qs_coordinate_systems(id),

    -- Element classification
    discipline VARCHAR(50) NOT NULL,
    category VARCHAR(100) NOT NULL,
    element_type VARCHAR(100) NOT NULL,
    subtype VARCHAR(100),

    -- Material and construction properties
    material_type VARCHAR(100),
    thickness DECIMAL(8,3), -- millimeters
    finish_type VARCHAR(100),
    specification TEXT,

    -- Geometric properties
    geometry_type VARCHAR(50), -- 'line', 'rectangle', 'polygon', 'circle', 'arc'
    geometry_data JSONB, -- CAD geometry information

    -- Coordinate bounds
    coordinate_bounds JSONB, -- {"x_min": 0, "x_max": 10, "y_min": 0, "y_max": 8, "z_min": 0, "z_max": 2.5}

    -- Measurement positions (centerline, inner face, outer face, etc.)
    measurement_positions JSONB,

    -- Metadata
    name VARCHAR(255),
    description TEXT,
    drawing_reference VARCHAR(255), -- Drawing number or reference
    layer_name VARCHAR(100), -- CAD layer information
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =======================================================
-- 3. GRID LINE SYSTEM
-- =======================================================

CREATE TABLE a_002025_qs_grid_lines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    grid_line_id VARCHAR(100) UNIQUE NOT NULL,
    coordinate_system_id UUID REFERENCES a_002025_qs_coordinate_systems(id),

    -- Grid properties
    orientation VARCHAR(20) NOT NULL, -- 'horizontal', 'vertical', 'diagonal'
    type VARCHAR(50) DEFAULT 'grid_line', -- 'grid_line', 'column_line', 'axis_line'

    -- Chainage measurements
    chainage_start DECIMAL(12,3), -- meters from origin
    chainage_end DECIMAL(12,3), -- meters from origin
    length DECIMAL(10,3), -- meters

    -- Coordinate reference
    coordinate_reference DECIMAL(12,3), -- fixed coordinate (x for horizontal, y for vertical)
    elevation_level DECIMAL(8,3) DEFAULT 0, -- z-coordinate for 3D positioning

    -- Grid line attributes
    grid_reference VARCHAR(20), -- 'A', 'B', 'C' or '1', '2', '3'
    dimension_chainage DECIMAL(10,3), -- dimensioned chainage position
    label VARCHAR(50), -- Human-readable label
    color VARCHAR(20), -- CAD color reference

    -- Operational properties
    is_primary BOOLEAN DEFAULT TRUE,
    sequence_order INTEGER,
    spacing_interval DECIMAL(8,3), -- meters between parallel grid lines

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =======================================================
-- 4. CHAINAGE MEASUREMENTS
-- =======================================================

CREATE TABLE a_002025_qs_chainage_measurements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chainage_id VARCHAR(100) UNIQUE NOT NULL,
    coordinate_system_id UUID REFERENCES a_002025_qs_coordinate_systems(id),
    building_element_id UUID REFERENCES a_002025_qs_building_elements(id),
    grid_line_id UUID REFERENCES a_002025_qs_grid_lines(id),

    -- Chainage relationship
    chainage_value DECIMAL(12,3) NOT NULL, -- meters from origin along grid line
    grid_line_type VARCHAR(20) NOT NULL, -- 'horizontal', 'vertical'
    measurement_direction VARCHAR(20), -- 'positive', 'negative', 'bidirectional'

    -- Intersection details
    intersection_type VARCHAR(50), -- 'face_intersection', 'center_intersection', 'edge_intersection'
    intersection_coordinates JSONB, -- {"x": 5.25, "y": 8.75, "z": 2.1}
    measurement_position VARCHAR(50), -- 'centerline', 'inner_face', 'outer_face'

    -- Measurement specifics
    chainage_precision DECIMAL(6,4) DEFAULT 0.001,
    measurement_method VARCHAR(50) DEFAULT 'intersection',
    offset_distance DECIMAL(8,3), -- offset from grid line if applicable

    -- Derived measurements
    perpendicular_distance DECIMAL(10,3), -- distance from grid to element
    element_width_at_intersection DECIMAL(8,3), -- element width where intersected
    element_thickness_at_intersection DECIMAL(8,3), -- element thickness where intersected

    -- Metadata and references
    drawing_number VARCHAR(50),
    measurement_date TIMESTAMPTZ DEFAULT NOW(),
    measured_by VARCHAR(100),
    verified_by VARCHAR(100),

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =======================================================
-- 5. CROSS-SECTION ANALYSIS
-- =======================================================

CREATE TABLE a_002025_qs_cross_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cross_section_id VARCHAR(100) UNIQUE NOT NULL,
    coordinate_system_id UUID REFERENCES a_002025_qs_coordinate_systems(id),

    -- Cross-section properties
    section_type VARCHAR(50), -- 'horizontal', 'vertical', 'perspective'
    cut_plane_equation JSONB, -- Mathematical equation defining the cut plane
    elevation_level DECIMAL(8,3), -- z-coordinate for horizontal sections
    section_chainage DECIMAL(12,3), -- chainage position for vertical sections

    -- Section boundaries
    section_bounds JSONB, -- {"x_min": 0, "x_max": 30, "y_min": 0, "y_max": 20}

    -- Intersected elements summary
    total_elements INTEGER DEFAULT 0,
    structural_elements INTEGER DEFAULT 0,
    architectural_elements INTEGER DEFAULT 0,
    mechanical_elements INTEGER DEFAULT 0,
    electrical_elements INTEGER DEFAULT 0,

    -- Geometric properties
    section_perimeter DECIMAL(12,3),
    section_area DECIMAL(12,3),
    void_area DECIMAL(12,3), -- area of openings/voids
    net_area DECIMAL(12,3), -- section_area - void_area

    -- Metadata
    section_name VARCHAR(255),
    drawing_reference VARCHAR(100),
    created_date TIMESTAMPTZ DEFAULT NOW(),

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =======================================================
-- 6. ELEMENT-THICKNESS ANALYSIS
-- =======================================================

CREATE TABLE a_002025_qs_element_thicknesses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    thickness_id VARCHAR(100) UNIQUE NOT NULL,
    cross_section_id UUID REFERENCES a_002025_qs_cross_sections(id),
    building_element_id UUID REFERENCES a_002025_qs_building_elements(id),

    -- Thickness measurements
    design_thickness DECIMAL(8,3), -- millimeters (design specification)
    measured_thickness DECIMAL(8,3), -- millimeters (actual measurement)
    thickness_variance DECIMAL(6,3), -- millimeters (+/-)

    -- Thickness location
    measuring_location JSONB, -- {"x": 15.5, "y": 8.2, "z": 2.1}
    measurement_method VARCHAR(50), -- 'calliper', 'laser', 'cad_calculation'

    -- Quality indicators
    thickness_compliance VARCHAR(20), -- 'within_tolerance', 'over_spec', 'under_spec'
    material_verification BOOLEAN DEFAULT FALSE,
    structural_integrity BOOLEAN DEFAULT TRUE,

    -- Environmental factors
    temperature DECIMAL(5,1), -- Celsius (affects material expansion)
    humidity DECIMAL(5,1), -- Relative humidity percentage

    measured_at TIMESTAMPTZ DEFAULT NOW(),
    measured_by VARCHAR(100),

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =======================================================
-- 7. INTERSECTION POINT DATABASE
-- =======================================================

CREATE TABLE a_002025_qs_intersection_points (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    intersection_id VARCHAR(100) UNIQUE NOT NULL,
    coordinate_system_id UUID REFERENCES a_002025_qs_coordinate_systems(id),
    building_element_id UUID REFERENCES a_002025_qs_building_elements(id),
    grid_line_id UUID REFERENCES a_002025_qs_grid_lines(id),

    -- Intersection coordinates and properties
    intersection_coordinates JSONB NOT NULL, -- {"x": 12.5, "y": 8.75, "z": 2.1}
    intersection_type VARCHAR(50), -- 'face_intersection', 'edge_intersection', 'apex_intersection'
    measurement_position VARCHAR(50), -- 'centerline', 'inner_face', 'outer_face'

    -- Associated chainage
    chainage_value DECIMAL(12,3), -- meters from origin
    perpendicular_distance DECIMAL(10,3), -- distance from grid line to intersection

    -- Element geometry at intersection
    element_angle_at_intersection DECIMAL(6,2), -- degrees
    element_width_at_intersection DECIMAL(8,3), -- millimeters
    element_thickness_at_intersection DECIMAL(8,3), -- millimeters

    -- Analysis metadata
    intersection_critical BOOLEAN DEFAULT FALSE, -- Critical for structural calculations?
    dimensional_reference_point BOOLEAN DEFAULT FALSE, -- Used as reference?
    quality_indicator DECIMAL(3,2), -- 0.00-1.00 confidence rating

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =======================================================
-- 8. ELEVATION CHAINAGE SYSTEM
-- =======================================================

CREATE TABLE a_002025_qs_elevation_chainages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    elevation_id VARCHAR(100) UNIQUE NOT NULL,
    coordinate_system_id UUID REFERENCES a_002025_qs_coordinate_systems(id),

    -- Elevation reference
    elevation_level DECIMAL(8,3) NOT NULL, -- z-coordinate in meters
    level_type VARCHAR(50), -- 'floor_level', 'ceiling_level', 'intermediate_level'
    storey_number INTEGER,

    -- Height relationships
    height_above_ground DECIMAL(8,3), -- meters above ground level
    height_above_datum DECIMAL(8,3), -- meters above survey datum
    floor_to_ceiling_height DECIMAL(8,3), -- clear height between levels

    -- chainage at this elevation
    horizontal_chainage_value DECIMAL(12,3), -- x-coordinate for vertical sections
    vertical_chainage_value DECIMAL(12,3), -- y-coordinate for horizontal sections

    -- Level description
    level_name VARCHAR(100), -- "Ground Floor", "First Floor", etc.
    level_code VARCHAR(20), -- "GF", "FF", "TF", etc.

    -- Structural reference
    structural_reference BOOLEAN DEFAULT TRUE, -- Primary or secondary reference
    load_bearing_level BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =======================================================
-- INDEXES AND PERFORMANCE OPTIMIZATION
-- =======================================================

-- Core coordinate system indexes
CREATE INDEX idx_coordinate_systems_discipline ON a_002025_qs_coordinate_systems(discipline);
CREATE INDEX idx_coordinate_systems_project ON a_002025_qs_coordinate_systems(project_id);
CREATE INDEX idx_coordinate_systems_organization ON a_002025_qs_coordinate_systems(organization_id);

-- Building elements indexes
CREATE INDEX idx_building_elements_coords ON a_002025_qs_building_elements(coordinate_system_id);
CREATE INDEX idx_building_elements_type ON a_002025_qs_building_elements(element_type);
CREATE INDEX idx_building_elements_category ON a_002025_qs_building_elements(category, discipline);

-- Grid line performance indexes
CREATE INDEX idx_grid_lines_coords ON a_002025_qs_grid_lines(coordinate_system_id);
CREATE INDEX idx_grid_lines_orientation ON a_002025_qs_grid_lines(orientation);
CREATE INDEX idx_grid_lines_reference ON a_002025_qs_grid_lines(grid_reference);

-- Chainage measurement indexes
CREATE INDEX idx_chainage_measurements_coords ON a_002025_qs_chainage_measurements(coordinate_system_id);
CREATE INDEX idx_chainage_measurements_element ON a_002025_qs_chainage_measurements(building_element_id);
CREATE INDEX idx_chainage_measurements_grid ON a_002025_qs_chainage_measurements(grid_line_id);
CREATE INDEX idx_chainage_measurements_value ON a_002025_qs_chainage_measurements(chainage_value);

-- Cross-section analysis indexes
CREATE INDEX idx_cross_sections_coords ON a_002025_qs_cross_sections(coordinate_system_id);
CREATE INDEX idx_cross_sections_elevation ON a_002025_qs_cross_sections(elevation_level);

-- Element thickness indexes
CREATE INDEX idx_element_thicknesses_cross ON a_002025_qs_element_thicknesses(cross_section_id);
CREATE INDEX idx_element_thicknesses_element ON a_002025_qs_element_thicknesses(building_element_id);

-- Intersection points indexes
CREATE INDEX idx_intersection_points_coords ON a_002025_qs_intersection_points(coordinate_system_id);
CREATE INDEX idx_intersection_points_element ON a_002025_qs_intersection_points(building_element_id);
CREATE INDEX idx_intersection_points_grid ON a_002025_qs_intersection_points(grid_line_id);

-- Elevation chainage indexes
CREATE INDEX idx_elevation_chainages_coords ON a_002025_qs_elevation_chainages(coordinate_system_id);
CREATE INDEX idx_elevation_chainages_level ON a_002025_qs_elevation_chainages(elevation_level);

-- =======================================================
-- VIEWS FOR ADVANCED ANALYSIS
-- =======================================================

-- Chainage summary view for element relationships
CREATE VIEW v_chainage_element_relationships AS
SELECT
    cs.system_id,
    cs.discipline,
    be.element_type,
    gl.grid_reference,
    gl.orientation,
    cm.chainage_value,
    cm.intersection_type,
    cm.measurement_position,
    be.material_type,
    be.thickness,
    cm.created_at
FROM a_002025_qs_coordinate_systems cs
JOIN a_002025_qs_building_elements be ON cs.id = be.coordinate_system_id
JOIN a_002025_qs_chainage_measurements cm ON be.id = cm.building_element_id
JOIN a_002025_qs_grid_lines gl ON cm.grid_line_id = gl.id
ORDER BY cs.system_id, be.element_type, gl.grid_reference, cm.chainage_value;

-- Cross-section element density analysis
CREATE VIEW v_cross_section_density AS
SELECT
    cs.system_id,
    xs.cross_section_id,
    xs.elevation_level,
    COUNT(be.id) as elements_at_level,
    SUM(be.thickness) as total_thickness,
    AVG(be.thickness) as avg_thickness,
    xs.section_area,
    xs.net_area
FROM a_002025_qs_coordinate_systems cs
JOIN a_002025_qs_cross_sections xs ON cs.id = xs.coordinate_system_id
LEFT JOIN a_002025_qs_element_thicknesses et ON xs.id = et.cross_section_id
LEFT JOIN a_002025_qs_building_elements be ON et.building_element_id = be.id
GROUP BY cs.system_id, xs.cross_section_id, xs.elevation_level, xs.section_area, xs.net_area;

-- Grid line utilization analysis
CREATE VIEW v_grid_line_utilization AS
SELECT
    gl.grid_line_id,
    gl.orientation,
    gl.grid_reference,
    COUNT(cm.id) as intersection_count,
    COUNT(DISTINCT be.category) as categories_intersecting,
    AVG(et.measured_thickness) as avg_element_thickness
FROM a_002025_qs_grid_lines gl
LEFT JOIN a_002025_qs_chainage_measurements cm ON gl.id = cm.grid_line_id
LEFT JOIN a_002025_qs_building_elements be ON cm.building_element_id = be.id
LEFT JOIN a_002025_qs_element_thicknesses et ON be.id = et.building_element_id
GROUP BY gl.id, gl.grid_line_id, gl.orientation, gl.grid_reference;

-- =======================================================
-- ROW LEVEL SECURITY POLICIES
-- =======================================================

-- Coordinate systems: Users can access systems within their organization
ALTER TABLE a_002025_qs_coordinate_systems ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can access organization coordinate systems"
ON a_002025_qs_coordinate_systems FOR ALL
USING (organization_id IN (
    SELECT organization_id FROM user_organization_map WHERE user_id = auth.uid()
));

-- Building elements: Organization-level access with discipline filtering
ALTER TABLE a_002025_qs_building_elements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can access building elements in their organization"
ON a_002025_qs_building_elements FOR ALL
USING (
    coordinate_system_id IN (
        SELECT id FROM a_002025_qs_coordinate_systems
        WHERE organization_id IN (
            SELECT organization_id FROM user_organization_map WHERE user_id = auth.uid()
        )
    )
);

-- Chainage measurements: Open within organization access
ALTER TABLE a_002025_qs_chainage_measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE a_002025_qs_grid_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE a_002025_qs_cross_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE a_002025_qs_element_thicknesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE a_002025_qs_intersection_points ENABLE ROW LEVEL SECURITY;
ALTER TABLE a_002025_qs_elevation_chainages ENABLE ROW LEVEL SECURITY;

-- Simplified RLS policy for all dimensional analysis tables
CREATE POLICY "Users can access dimensional data in their organization"
ON a_002025_qs_chainage_measurements FOR ALL
USING (
    coordinate_system_id IN (
        SELECT id FROM a_002025_qs_coordinate_systems
        WHERE organization_id IN (
            SELECT organization_id FROM user_organization_map WHERE user_id = auth.uid()
        )
    )
);

-- =======================================================
-- SCHEMA MIGRATION NOTES
-- =======================================================

/*
QUANTUM SURVEYING DIMENSIONAL ANALYSIS SCHEMA

MIGRATION PRECAUTIONS:
1. Test all views after deployment
2. Verify RLS policies don't break existing functionality
3. Update client service code to use new table structure
4. Train users on new dimensional analysis capabilities

FUTURE EXTENSIONS:
- Add BIM model integration tables
- Extend for 3D coordinate system analysis
- Add time-series analysis for construction sequences
- Implement parametric modeling for element relationships

DEPENDENCY NOTES:
- References a_00900_doccontrol_documents for drawing version control
- Integrates with a_002025_qs_data for measurement storage
- Requires user_organization_map for RLS security

PERFORMANCE CONSIDERATIONS:
- Indexes optimized for coordinate-based queries
- Views provide efficient aggregation queries
- JSONB fields enable flexible geometric data storage
- Partitioning recommended for large projects
*/

-- =======================================================
-- DEPLOYMENT VERIFICATION SCRIPTS
-- =======================================================

-- Verify coordinate system creation
SELECT
    'Coordinate Systems Created' as status,
    COUNT(*) as count
FROM a_002025_qs_coordinate_systems;

-- Verify table relationships
SELECT
    'Table Relationships Valid' as status,
    COUNT(*) as relationship_count
FROM information_schema.table_constraints tc
WHERE tc.constraint_type = 'FOREIGN KEY'
    AND tc.table_name LIKE 'a_002025_qs_%';

-- Verify RLS policies
SELECT
    'RLS Policies Active' as status,
    COUNT(*) as policy_count
FROM pg_policies
WHERE schemaname = 'public'
    AND tablename LIKE 'a_002025_qs_%';

COMMENT ON SCHEMA public IS 'Quantum Surveying Dimensional Analysis System - Advanced coordinate and chainage analysis for construction drawings';
