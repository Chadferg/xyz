import React, { useState, useEffect, useCallback } from 'react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import PatternBuilder from './PatternBuilder.js';
import ComponentPalette from './ComponentPalette.js';
import PatternPreview from './PatternPreview.js';
import DocumentTypeManager from './DocumentTypeManager.js';
import SavedPatterns from './SavedPatterns.js';
import documentNumberingService from '../../../../services/documentNumberingService.js';
import '../css/02050-document-numbering.css';

const DocumentNumberingPage = () => {
  // State management
  const [documentTypes, setDocumentTypes] = useState([]);
  const [selectedDocumentType, setSelectedDocumentType] = useState(null);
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
    loadDocumentTypes();
    loadSavedPatterns();
  }, []);

  // Load document types
  const loadDocumentTypes = async () => {
    try {
      setLoading(true);
      const response = await documentNumberingService.getDocumentTypesForCurrentContext({});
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
      const newComponent = {
        id: `${active.id}-${Date.now()}`,
        type: active.id,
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
                <div className="document-type-selector">
                  <label htmlFor="document-type-select">Document Type:</label>
                  <select
                    id="document-type-select"
                    value={selectedDocumentType?.document_type_code || ''}
                    onChange={(e) => {
                      const docType = documentTypes.find(dt => dt.document_type_code === e.target.value);
                      setSelectedDocumentType(docType);
                    }}
                  >
                    <option value="">Select Document Type</option>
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
