import React, { useState, useEffect, useCallback } from 'react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import PatternBuilder from './PatternBuilder.js';
import ComponentPalette from './ComponentPalette.js';
import PatternPreview from './PatternPreview.js';
import DocumentTypeManager from './DocumentTypeManager.js';
import SavedPatterns from './SavedPatterns.js';
import documentNumberingService from '../../../../../services/documentNumberingService.js';
import sectorConfig from '../../../../../common/js/config/00200-sector-config.js';
import { getAvailableDisciplines } from '../../../../../config/00200-discipline-configs.js';
import settingsManager from '../../../../../common/js/ui/00200-ui-display-settings.js';
import { AccordionComponent } from '../../../../../modules/accordion/00200-accordion-component.js';
import '../css/00900-document-numbering.css';

const DocumentNumberingPage = () => {
  // State management
  const [documentTypes, setDocumentTypes] = useState([]);
  const [selectedDocumentType, setSelectedDocumentType] = useState(null);
  const [selectedDiscipline, setSelectedDiscipline] = useState('');
  const [availableDisciplines, setAvailableDisciplines] = useState([]);
  const [patternComponents, setPatternComponents] = useState([]);
  const [previewData, setPreviewData] = useState(null);
  const [savedPatterns, setSavedPatterns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('pattern-builder');

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Load initial data
  useEffect(() => {
    loadSavedPatterns();
    const loadDisciplines = async () => {
      const disciplines = await loadAvailableDisciplines();
      console.log('[DOC-NUM] Loaded disciplines:', disciplines);
    };
    loadDisciplines();
  }, []);

  // Load available disciplines from pages table, including shared and active organization pages
  const loadAvailableDisciplines = async () => {
    try {
      console.log('[DOC-NUM] ========== ENHANCED LOGGING START ==========');
      console.log('[DOC-NUM] Starting loadAvailableDisciplines...');
      console.log('[DOC-NUM] Current timestamp:', new Date().toISOString());
      
      // Ensure sector config is initialized
      if (!sectorConfig.isInitialized) {
        console.log('[DOC-NUM] Initializing sector config...');
        await sectorConfig.initialize();
        console.log('[DOC-NUM] Sector config initialized successfully');
      } else {
        console.log('[DOC-NUM] Sector config already initialized');
      }

      // Get current context to determine active organization
      console.log('[DOC-NUM] Getting current context...');
      let context;
      try {
        context = await documentNumberingService.getCurrentContext();
        console.log('[DOC-NUM] Context retrieved successfully:', JSON.stringify(context, null, 2));
      } catch (contextError) {
        console.error('[DOC-NUM] Error getting current context:', contextError);
        console.log('[DOC-NUM] Proceeding without context...');
        context = { organizationId: null, companyId: null };
      }
      
      const activeOrganizationId = context.organizationId;
      console.log('[DOC-NUM] Active organization ID:', activeOrganizationId);
      console.log('[DOC-NUM] Active company ID:', context.companyId);

      // Get all pages from the API
      console.log('[DOC-NUM] Fetching pages hierarchy...');
      console.log('[DOC-NUM] API endpoint: /api/pages/hierarchy');
      console.log('[DOC-NUM] Request timestamp:', new Date().toISOString());
      
      let response;
      let responseText;
      try {
        response = await fetch('/api/pages/hierarchy', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          }
        });
        
        console.log('[DOC-NUM] Response received:', {
          status: response.status,
          statusText: response.statusText,
          ok: response.ok,
          headers: Object.fromEntries(response.headers.entries()),
          url: response.url
        });
        
        if (!response.ok) {
          responseText = await response.text();
          console.error('[DOC-NUM] Failed to fetch pages hierarchy:', {
            status: response.status,
            statusText: response.statusText,
            headers: Object.fromEntries(response.headers.entries()),
            error: responseText,
            url: response.url
          });
          throw new Error(`Failed to fetch pages hierarchy: ${response.status} ${response.statusText} - ${responseText}`);
        }
        
        responseText = await response.text();
        console.log('[DOC-NUM] Raw response text:', responseText);
        console.log('[DOC-NUM] Response text length:', responseText.length);
        
        let result;
        try {
          result = JSON.parse(responseText);
          console.log('[DOC-NUM] Parsed JSON result:', result);
          console.log('[DOC-NUM] Result type:', typeof result);
          console.log('[DOC-NUM] Result keys:', Object.keys(result || {}));
        } catch (parseError) {
          console.error('[DOC-NUM] JSON parse error:', parseError);
          console.error('[DOC-NUM] Failed to parse response as JSON:', responseText);
          throw new Error(`Invalid JSON response: ${parseError.message}`);
        }
        
        // Handle both {data: pages} and {pages} response formats
        let pages;
        if (result && result.data) {
          pages = result.data;
          console.log('[DOC-NUM] Using result.data format');
        } else if (result && result.pages) {
          pages = result.pages;
          console.log('[DOC-NUM] Using result.pages format');
        } else if (Array.isArray(result)) {
          pages = result;
          console.log('[DOC-NUM] Using direct array format');
        } else {
          console.error('[DOC-NUM] Invalid API response format - missing data/pages:', result);
          console.error('[DOC-NUM] Available keys in result:', Object.keys(result || {}));
          throw new Error('Invalid API response format - missing data/pages');
        }
        
        console.log('[DOC-NUM] Extracted pages:', pages);
        console.log('[DOC-NUM] Pages type:', typeof pages);
        console.log('[DOC-NUM] Pages is array:', Array.isArray(pages));
        console.log('[DOC-NUM] Pages length:', pages?.length);
        
        if (!Array.isArray(pages)) {
          console.error('[DOC-NUM] Pages data is not an array:', pages);
          console.error('[DOC-NUM] Pages type:', typeof pages);
          throw new Error('Pages data is not an array');
        }
        
        if (pages.length === 0) {
          console.warn('[DOC-NUM] Pages array is empty - no pages returned from API');
          setAvailableDisciplines([]);
          return [];
        }
        
        console.log('[DOC-NUM] Pages API response - total count:', pages.length);
        
        // Debug: Log the first few pages to see their structure
        console.log('[DOC-NUM] First 5 pages structure:', pages.slice(0, 5));
        
        // Log all unique organization IDs in the pages
        const uniqueOrgIds = [...new Set(pages.map(p => p.organization_id).filter(Boolean))];
        console.log('[DOC-NUM] Unique organization IDs in pages:', uniqueOrgIds);
        
        // Log all unique page prefixes
        const uniquePrefixes = [...new Set(pages.map(p => p.page_prefix).filter(Boolean))];
        console.log('[DOC-NUM] Unique page prefixes:', uniquePrefixes.sort());

        // Filter pages that belong to either:
        // 1. The active organization
        // 2. Shared organizations (like "Organisations - Shared")
        // 3. Pages with null organization_id (global pages)
        console.log('[DOC-NUM] Starting page filtering...');
        console.log('[DOC-NUM] Active organization ID for filtering:', activeOrganizationId);
        
        const sharedOrgIds = [
          '02477804-5d5b-416f-9068-33db504807b9', // Shared org ID
          '08e53dd8-2a7f-470d-8d5f-9c97d24a53af'  // Another shared org ID
        ];
        console.log('[DOC-NUM] Shared organization IDs:', sharedOrgIds);
        
        const filteredPages = pages.filter((page, index) => {
          console.log(`[DOC-NUM] Filtering page ${index + 1}/${pages.length}: ${page.page_prefix} - ${page.page_name} (org: ${page.organization_id})`);
          
          // Exclude pages with prefixes starting with "D" or "E"
          const pagePrefix = page.page_prefix ? page.page_prefix.toString().toUpperCase() : '';
          if (pagePrefix.startsWith('D') || pagePrefix.startsWith('E')) {
            console.log(`[DOC-NUM] ✗ Excluding page with D/E prefix: ${page.page_prefix} - ${page.page_name}`);
            return false;
          }
          
          // Include pages from the active organization
          if (page.organization_id === activeOrganizationId) {
            console.log(`[DOC-NUM] ✓ Including page from active org: ${page.page_prefix} - ${page.page_name}`);
            return true;
          }

          // Include pages from shared organizations
          if (sharedOrgIds.includes(page.organization_id)) {
            console.log(`[DOC-NUM] ✓ Including page from shared org: ${page.page_prefix} - ${page.page_name}`);
            return true;
          }
          
          // Include pages with null organization_id (global pages)
          if (!page.organization_id || page.organization_id === null) {
            console.log(`[DOC-NUM] ✓ Including global page (null org): ${page.page_prefix} - ${page.page_name}`);
            return true;
          }

          console.log(`[DOC-NUM] ✗ Excluding page: ${page.page_prefix} - ${page.page_name} (org: ${page.organization_id})`);
          return false;
        });

        console.log('[DOC-NUM] Filtered pages count:', filteredPages.length);
        console.log('[DOC-NUM] Filtered pages:', filteredPages);

        if (filteredPages.length === 0) {
          console.warn('[DOC-NUM] No pages passed filtering - disciplines dropdown will be empty');
          console.warn('[DOC-NUM] Consider checking:');
          console.warn('[DOC-NUM] 1. Organization ID matching');
          console.warn('[DOC-NUM] 2. Shared organization IDs');
          console.warn('[DOC-NUM] 3. Database page data');
          setAvailableDisciplines([]);
          return [];
        }

        // Create discipline options
        console.log('[DOC-NUM] Creating discipline options...');
        const disciplines = filteredPages.map((page, index) => {
          const paddedCode = page.page_prefix ? page.page_prefix.toString().padStart(5, '0') : '00000';
          const discipline = {
            code: paddedCode,
            name: page.page_name || 'Unknown Page',
            fullName: `${paddedCode} - ${page.page_name || 'Unknown Page'}`,
            value: paddedCode,  // Explicit value for dropdown
            label: `${paddedCode} - ${page.page_name || 'Unknown Page'}`,  // Explicit label for dropdown
            originalPage: page // Keep reference to original page data
          };
          console.log(`[DOC-NUM] Created discipline ${index + 1}/${filteredPages.length}:`, discipline);
          return discipline;
        });

        console.log('[DOC-NUM] Total disciplines created:', disciplines.length);

        // Remove duplicates and sort
        console.log('[DOC-NUM] Removing duplicates and sorting...');
        const uniqueDisciplines = disciplines.filter((discipline, index, self) => {
          const isUnique = index === self.findIndex(d => d.code === discipline.code);
          if (!isUnique) {
            console.log(`[DOC-NUM] Removing duplicate discipline: ${discipline.code} - ${discipline.name}`);
          }
          return isUnique;
        }).sort((a, b) => a.code.localeCompare(b.code));

        console.log('[DOC-NUM] Final unique disciplines count:', uniqueDisciplines.length);
        console.log('[DOC-NUM] Final unique disciplines:', uniqueDisciplines);
        
        if (uniqueDisciplines.length === 0) {
          console.error('[DOC-NUM] No unique disciplines after processing - this will result in empty dropdown');
        }
        
        console.log('[DOC-NUM] Setting available disciplines in state...');
        setAvailableDisciplines(uniqueDisciplines);
        
        console.log('[DOC-NUM] ========== ENHANCED LOGGING END ==========');
        return uniqueDisciplines; // Return for testing
        
      } catch (fetchError) {
        console.error('[DOC-NUM] Error in fetch operation:', {
          error: fetchError.message,
          stack: fetchError.stack,
          response: response ? {
            status: response.status,
            statusText: response.statusText,
            headers: Object.fromEntries(response.headers.entries()),
            url: response.url
          } : 'No response object',
          responseText: responseText || 'No response text'
        });
        throw fetchError;
      }
    } catch (error) {
      console.error('[DOC-NUM] ========== ERROR IN loadAvailableDisciplines ==========');
      console.error('[DOC-NUM] Error loading available disciplines:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });
      console.error('[DOC-NUM] Setting empty disciplines array due to error');
      setAvailableDisciplines([]);
      console.error('[DOC-NUM] ========== ERROR LOGGING END ==========');
      return []; // Return empty array on error
    }
  };

  // Get discipline name from code
  const getDisciplineName = (code) => {
    const disciplineMap = {
      '00100': 'Home',
      '00102': 'Administration',
      '00155': 'User Management',
      '00165': 'Settings',
      '00170': 'Modal Management',
      '00200': 'Commercial',
      '00300': 'Construction',
      '00425': 'Contracts Pre-Award',
      '00435': 'Contracts Post-Award',
      '00825': 'Architectural',
      '00835': 'Chemical Engineering',
      '00850': 'Civil Engineering',
      '00860': 'Electrical Engineering',
      '00870': 'Mechanical Engineering',
      '00872': 'Developer',
      '00875': 'Sales',
      '00877': 'Sundry',
      '00880': 'Board of Directors',
      '00882': 'Director Construction',
      '00883': 'Director Contracts',
      '00884': 'Director Engineering',
      '00885': 'Director HSE',
      '00886': 'Director Logistics',
      '00888': 'Director Procurement',
      '00889': 'Director Finance',
      '00890': 'Director Projects',
      '00895': 'Director Project',
      '00900': 'Document Control',
      '01000': 'Environmental',
      '01100': 'Ethics',
      '01200': 'Finance',
      '01300': 'Governance',
      '01400': 'Health',
      '01500': 'Human Resources',
      '01600': 'Local Content',
      '01700': 'Logistics',
      '01750': 'Legal',
      '01800': 'Operations',
      '01850': 'Other Parties',
      '01900': 'Procurement',
      '02025': 'Quantity Surveying',
      '02035': 'Scheduling',
      '02050': 'Information Technology',
      '02075': 'Inspection',
      '02100': 'Public Relations',
      '02200': 'Quality Assurance',
      '02250': 'Quality Control',
      '02400': 'Safety',
      '02500': 'Security',
      '03000': 'Landscaping',
      '20095': 'Project Controls',
      '30145': 'Durban'
    };
    
    return disciplineMap[code] || null;
  };

  // Load document types when discipline is selected
  useEffect(() => {
    if (selectedDiscipline) {
      loadDocumentTypes();
    } else {
      setDocumentTypes([]);
      setSelectedDocumentType(null);
    }
  }, [selectedDiscipline]);

  // Load document types
  const loadDocumentTypes = async () => {
    if (!selectedDiscipline) {
      setDocumentTypes([]);
      return;
    }

    try {
      setLoading(true);
      const context = await documentNumberingService.getCurrentContext();
      const response = await documentNumberingService.getDocumentTypes(
        selectedDiscipline,
        context.organizationId,
        context.companyId
      );
      setDocumentTypes(response || []);
    } catch (err) {
      setError('Failed to load document types');
      console.error('Error loading document types:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load saved patterns
  const loadSavedPatterns = async () => {
    try {
      const response = await documentNumberingService.getPatterns();
      setSavedPatterns(response.data || []);
    } catch (err) {
      console.error('Error loading saved patterns:', err);
    }
  };

  // Handle drag end for pattern components
  const handleDragEnd = useCallback((event) => {
    const { active, over } = event;

    if (!over) return;

    // Handle dropping from palette to pattern builder
    if (active.data.current?.type === 'palette-item' && over.id === 'pattern-builder') {
      const componentType = active.data.current.componentType;
      const newComponent = {
        id: `${componentType}-${Date.now()}`,
        type: componentType,
        label: active.data.current.label,
        config: active.data.current.defaultConfig || {},
      };
      setPatternComponents(prev => [...prev, newComponent]);
      return;
    }

    // Handle reordering within pattern builder
    if (active.data.current?.type === 'pattern-component' && over.data.current?.type === 'pattern-component') {
      const oldIndex = patternComponents.findIndex(item => item.id === active.id);
      const newIndex = patternComponents.findIndex(item => item.id === over.id);

      if (oldIndex !== newIndex) {
        setPatternComponents(prev => arrayMove(prev, oldIndex, newIndex));
      }
    }
  }, [patternComponents]);

  // Handle component configuration update
  const handleComponentConfigUpdate = useCallback((componentId, newConfig) => {
    setPatternComponents(prev => 
      prev.map(comp => 
        comp.id === componentId 
          ? { ...comp, config: { ...comp.config, ...newConfig } }
          : comp
      )
    );
  }, []);

  // Handle component removal
  const handleComponentRemove = useCallback((componentId) => {
    setPatternComponents(prev => prev.filter(comp => comp.id !== componentId));
  }, []);

  // Generate preview
  const generatePreview = async () => {
    if (!selectedDocumentType || patternComponents.length === 0) {
      setPreviewData(null);
      return;
    }

    try {
      const pattern = patternComponents.map(comp => ({
        type: comp.type,
        config: comp.config
      }));

      const response = await documentNumberingService.previewPattern({
        documentTypeId: selectedDocumentType.document_type_code,
        pattern
      });

      setPreviewData(response.data);
    } catch (err) {
      console.error('Error generating preview:', err);
      setError('Failed to generate preview');
    }
  };

  // Save pattern
  const savePattern = async (patternName) => {
    if (!selectedDocumentType || patternComponents.length === 0) {
      setError('Please select a document type and add pattern components');
      return;
    }

    try {
      setLoading(true);
      const pattern = {
        name: patternName,
        documentTypeId: selectedDocumentType.id,
        components: patternComponents.map(comp => ({
          type: comp.type,
          config: comp.config,
          order: patternComponents.indexOf(comp)
        }))
      };

      await documentNumberingService.savePattern(pattern);
      await loadSavedPatterns();
      setError(null);
    } catch (err) {
      setError('Failed to save pattern');
      console.error('Error saving pattern:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load pattern
  const loadPattern = async (patternId) => {
    try {
      const response = await documentNumberingService.getPattern(patternId);
      const pattern = response.data;
      
      setSelectedDocumentType(documentTypes.find(dt => dt.id === pattern.documentTypeId));
      setPatternComponents(pattern.components.map((comp, index) => ({
        id: `${comp.type}-${Date.now()}-${index}`,
        type: comp.type,
        label: getComponentLabel(comp.type),
        config: comp.config
      })));
    } catch (err) {
      setError('Failed to load pattern');
      console.error('Error loading pattern:', err);
    }
  };

  // Get component label helper
  const getComponentLabel = (type) => {
    const labels = {
      'document-type': 'Document Type',
      'document-type-code': 'Document Type Code',
      'discipline-code': 'Discipline Code',
      'discipline-name': 'Discipline Name',
      'organization-id': 'Organization ID',
      'organization-name': 'Organization Name',
      'organization-code': 'Organization Code',
      'project-number': 'Project Number',
      'project-name': 'Project Name',
      'project-stage': 'Project Stage',
      'auto-increment': 'Auto-increment Number',
      'year': 'Year',
      'month': 'Month',
      'package-number': 'Package Number',
      'contract-number': 'Contract Number',
      'unique-document-id': 'Unique Document ID',
      'revision-number': 'Revision Number',
      'separator': 'Separator'
    };
    return labels[type] || type;
  };

  // Update preview when pattern changes
  useEffect(() => {
    generatePreview();
  }, [selectedDocumentType, patternComponents]);

  return (
    <div className="document-numbering-page">
      {/* Accordion Navigation */}
      <AccordionComponent settingsManager={settingsManager} />
      
      <div className="page-header">
        <h1>Document Numbering System</h1>
        <p>Configure custom document numbering patterns using drag-and-drop components</p>
      </div>

      {error && (
        <div className="error-message">
          <span className="error-icon">⚠️</span>
          {error}
          <button onClick={() => setError(null)} className="error-close">×</button>
        </div>
      )}

      <div className="tab-navigation">
        <button 
          className={`tab-button ${activeTab === 'pattern-builder' ? 'active' : ''}`}
          onClick={() => setActiveTab('pattern-builder')}
        >
          Pattern Builder
        </button>
        <button 
          className={`tab-button ${activeTab === 'document-types' ? 'active' : ''}`}
          onClick={() => setActiveTab('document-types')}
        >
          Document Types
        </button>
        <button 
          className={`tab-button ${activeTab === 'saved-patterns' ? 'active' : ''}`}
          onClick={() => setActiveTab('saved-patterns')}
        >
          Saved Patterns
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'pattern-builder' && (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
            modifiers={[restrictToVerticalAxis]}
          >
            <div className="pattern-builder-layout">
              <div className="left-panel">
                <ComponentPalette />
              </div>
              
              <div className="center-panel">
                <div className="discipline-selector">
                  <label htmlFor="discipline-select">Discipline:</label>
                  <select
                    id="discipline-select"
                    value={selectedDiscipline}
                    onChange={(e) => setSelectedDiscipline(e.target.value)}
                  >
                    <option value="">
                      {availableDisciplines.length === 0 ? 'Loading disciplines...' : 'Select Discipline'}
                    </option>
                    {availableDisciplines.length > 0 ? (
                      availableDisciplines.map((discipline) => (
                        <option key={discipline.code} value={discipline.value}>
                          {discipline.label}
                        </option>
                      ))
                    ) : (
                      <option value="" disabled>
                        No disciplines available
                      </option>
                    )}
                  </select>
                  <div className="debug-info">
                    Loaded {availableDisciplines.length} disciplines
                  </div>
                </div>

                <div className="document-type-selector">
                  <label htmlFor="document-type-select">Document Type:</label>
                  <select
                    id="document-type-select"
                    value={selectedDocumentType?.document_type_code || ''}
                    onChange={(e) => {
                      const docType = documentTypes.find(dt => dt.document_type_code === e.target.value);
                      setSelectedDocumentType(docType);
                    }}
                    disabled={!selectedDiscipline || documentTypes.length === 0}
                  >
                    <option value="">
                      {!selectedDiscipline ? 'Select Discipline First' : 
                       documentTypes.length === 0 ? 'No Document Types Available' : 
                       'Select Document Type'}
                    </option>
                    {documentTypes.map((docType, index) => (
                      <option key={docType.document_type_code || index} value={docType.document_type_code}>
                        {docType.document_type} ({docType.document_type_code})
                      </option>
                    ))}
                  </select>
                </div>

                <SortableContext 
                  items={patternComponents.map(comp => comp.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <PatternBuilder
                    components={patternComponents}
                    onComponentConfigUpdate={handleComponentConfigUpdate}
                    onComponentRemove={handleComponentRemove}
                  />
                </SortableContext>

                <div className="pattern-actions">
                  <button 
                    onClick={() => {
                      const name = prompt('Enter pattern name:');
                      if (name) savePattern(name);
                    }}
                    disabled={!selectedDocumentType || patternComponents.length === 0 || loading}
                    className="save-pattern-btn"
                  >
                    {loading ? 'Saving...' : 'Save Pattern'}
                  </button>
                  <button 
                    onClick={() => setPatternComponents([])}
                    className="clear-pattern-btn"
                  >
                    Clear Pattern
                  </button>
                </div>
              </div>
              
              <div className="right-panel">
                <PatternPreview 
                  previewData={previewData}
                  selectedDocumentType={selectedDocumentType}
                  patternComponents={patternComponents}
                />
              </div>
            </div>
          </DndContext>
        )}

        {activeTab === 'document-types' && (
          <DocumentTypeManager
            documentTypes={documentTypes}
            onDocumentTypesChange={loadDocumentTypes}
          />
        )}

        {activeTab === 'saved-patterns' && (
          <SavedPatterns
            patterns={savedPatterns}
            onLoadPattern={loadPattern}
            onPatternsChange={loadSavedPatterns}
          />
        )}
      </div>
    </div>
  );
};

export default DocumentNumberingPage;
