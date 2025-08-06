import React, { useState, useCallback, useEffect } from 'react';
import { getSupabase } from '@common/js/auth/00175-supabase-client.js';
import { AccordionComponent } from '@modules/accordion/00200-accordion-component.js';
import { AccordionProvider } from '@modules/accordion/context/00200-accordion-context.js';
import settingsManager from '@common/js/ui/00200-ui-display-settings.js';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import PathComponentPalette from './PathComponentPalette.js';
import PathBuilder from './PathBuilder.js';
import PathPreview from './PathPreview.js';
import '../css/00900-path-generation.css';

const PathGenerationPage = () => {
  // Default path components: documents/company name/organisation name/project name/project stage/discipline name/document type/file name
  const defaultComponents = [
    {
      id: 'default-company-name',
      type: 'company-name',
      label: 'Company Name',
      config: {}
    },
    {
      id: 'default-org-name',
      type: 'organization-name',
      label: 'Organization Name',
      config: {}
    },
    {
      id: 'default-project-name',
      type: 'project-name',
      label: 'Project Name',
      config: {}
    },
    {
      id: 'default-project-stage',
      type: 'project-stage',
      label: 'Project Stage',
      config: {}
    },
    {
      id: 'default-discipline-name',
      type: 'discipline-name',
      label: 'Discipline Name',
      config: {}
    },
    {
      id: 'default-doc-type',
      type: 'document-type',
      label: 'Document Type',
      config: {}
    }
  ];

  const [components, setComponents] = useState(defaultComponents);
  const [generatedPath, setGeneratedPath] = useState('');
  const [activeId, setActiveId] = useState(null);
  const [isSettingsInitialized, setIsSettingsInitialized] = useState(false);

  // Initialize settings manager and generated path when component loads
  useEffect(() => {
    const init = async () => {
      try {
        await settingsManager.initialize();
        setIsSettingsInitialized(true);
        const path = await generatePath(defaultComponents);
        setGeneratedPath(path);
      } catch (error) {
        console.error('Error initializing settings:', error);
        const path = await generatePath(defaultComponents);
        setGeneratedPath(path);
      }
    };
    init();
  }, []);

  // Listen for accordion configuration changes to update path components
  useEffect(() => {
    const handleAccordionConfigChange = (event) => {
      console.log('[PathGenerationPage] Received accordion config change:', event.detail);
      
      // Update path generation when sector or organization changes
      if (event.detail.type === 'sector' || event.detail.type === 'organization') {
        console.log('[PathGenerationPage] Regenerating path due to accordion change');
        setGeneratedPath(generatePath(components));
      }
    };

    const handlePathCompilationUpdate = (event) => {
      console.log('[PathGenerationPage] Received path compilation update:', event.detail);
      
      // Regenerate path when specifically requested
      console.log('[PathGenerationPage] Regenerating path due to specific update request');
      setGeneratedPath(generatePath(components));
    };

    // Add event listeners
    window.addEventListener('accordionConfigChanged', handleAccordionConfigChange);
    window.addEventListener('updatePathCompilationDropdowns', handlePathCompilationUpdate);

    // Cleanup event listeners
    return () => {
      window.removeEventListener('accordionConfigChanged', handleAccordionConfigChange);
      window.removeEventListener('updatePathCompilationDropdowns', handlePathCompilationUpdate);
    };
  }, [components]);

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

  const stripNumericPrefix = (str) => {
    return str.replace(/^\d+-/, '');
  };

  const fetchFromSupabase = async (component) => {
    const supabase = await getSupabase();
    
    // Map component types to actual table names
    const tableMapping = {
      'company-name': 'companies',
      'organization-name': 'organisations',
      'project-name': 'projects',
      'project-stage': 'project_phases',
      'discipline-name': 'disciplines',
      'document-type': 'document_types_by_discipline'
    };
    
    const tableName = tableMapping[component.type];
    if (!tableName) {
      console.warn(`No table mapping found for component type: ${component.type}`);
      return null;
    }
    
    const { data, error } = await supabase
      .from(tableName)
      .select('*')
      .eq('id', component.config?.id)
      .single();

    if (error) {
      console.error(`Error fetching ${component.type} from ${tableName}:`, error);
      return null;
    }
    return data;
  };

  const generatePath = async (components) => {
    const componentValues = await Promise.all(components.map(async component => {
      console.log(`Processing component: ${component.type}`, component);
      const supabaseData = await fetchFromSupabase(component);
      console.log(`Supabase data for ${component.type}:`, supabaseData);
      
      switch(component.type) {
        case 'custom-folder': return component.config?.name || 'folder';
        case 'bucket-name': return component.config?.name || 'bucket';
        case 'storage-path': return component.config?.path || 'storage';
        case 'year': return component.config?.format === 'YY' ? '25' : '2025';
        case 'month': {
          const monthFormat = component.config?.format || 'MM';
          return monthFormat === 'MM' ? '07' : monthFormat === 'MMM' ? 'Jul' : 'July';
        }
        case 'day': return component.config?.format === 'D' ? '8' : '08';
        case 'separator': {
          const sepType = component.config?.type || 'slash';
          const separators = { slash: '/', hyphen: '-', underscore: '_', dot: '.', custom: component.config?.customChar || '|' };
          return separators[sepType];
        }
        case 'document-type': {
          const docType = supabaseData?.name || component.config?.name || '';
          return docType.replace(/^\d+-/, ''); // Remove numeric prefix
        }
        case 'document-type-code': return supabaseData?.code || component.config?.code || '';
        case 'discipline-code': return supabaseData?.code || component.config?.code || '';
        case 'discipline-name': return stripNumericPrefix(supabaseData?.name || component.config?.name || '');
        case 'organization-id': return supabaseData?.id || component.config?.id || '';
        case 'organization-name': return supabaseData?.name || component.config?.name || '';
        case 'organization-code': return supabaseData?.code || component.config?.code || '';
        case 'company-id': return supabaseData?.id || component.config?.id || '';
        case 'company-name': 
          const companyName = supabaseData?.name || component.config?.name || '';
          console.log('Company name value:', companyName);
          return companyName;
        case 'project-number': return supabaseData?.number || component.config?.number || '';
        case 'project-name': return supabaseData?.name || component.config?.name || '';
        case 'project-stage': 
          const projectStage = supabaseData?.stage || component.config?.stage || '';
          console.log('Project stage value:', projectStage);
          return projectStage;
        case 'package-number': return supabaseData?.number || component.config?.number || '';
        case 'contract-number': return supabaseData?.number || component.config?.number || '';
        case 'unique-document-id': return supabaseData?.id || component.config?.id || '';
        case 'revision-number': return component.config?.format === 'alphabetic' ? 'A' : '1';
        case 'auto-increment': {
          const padding = component.config?.padding || 4;
          const prefix = component.config?.prefix || '';
          const suffix = component.config?.suffix || '';
          return `${prefix}${'1'.padStart(padding, '0')}${suffix}`;
        }
        default: return stripNumericPrefix(component.label || '');
      }
    }));
    
    return componentValues.join('/');
  };

  const handleAddComponent = async (type) => {
    const newComponent = {
      id: `component-${Date.now()}`,
      type,
      label: getComponentLabel(type),
      config: getDefaultConfig(type)
    };
    
    const updatedComponents = [...components, newComponent];
    setComponents(updatedComponents);
    try {
      const path = await generatePath(updatedComponents);
      setGeneratedPath(path);
    } catch (error) {
      console.error('Error generating path:', error);
    }
  };

  const handleUpdateComponent = async (id, updatedConfig) => {
    const updatedComponents = components.map(component => 
      component.id === id ? { ...component, config: updatedConfig } : component
    );
    setComponents(updatedComponents);
    try {
      const path = await generatePath(updatedComponents);
      setGeneratedPath(path);
    } catch (error) {
      console.error('Error generating path:', error);
    }
  };

  const handleRemoveComponent = async (id) => {
    const updatedComponents = components.filter(component => component.id !== id);
    setComponents(updatedComponents);
    try {
      const path = await generatePath(updatedComponents);
      setGeneratedPath(path);
    } catch (error) {
      console.error('Error generating path:', error);
    }
  };

  const handleClearPath = () => {
    setComponents(defaultComponents);
    setGeneratedPath('documents');
  };

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = useCallback(async (event) => {
    const { active, over } = event;
    setActiveId(null);
    
    if (!over) return;

    // Handle dropping from palette to path builder
    if (active.data.current?.type === 'palette-item' && over.id === 'path-builder') {
      const newComponent = {
        id: `${active.id}-${Date.now()}`,
        type: active.id,
        label: active.data.current.label,
        config: active.data.current.defaultConfig || {},
      };
      const updatedComponents = [...components, newComponent];
      setComponents(updatedComponents);
      try {
        const path = await generatePath(updatedComponents);
        setGeneratedPath(path);
      } catch (error) {
        console.error('Error generating path:', error);
      }
      return;
    }

    // Handle reordering within builder
    if (active.data.current?.type === 'path-component' && over.data.current?.type === 'path-component') {
      const oldIndex = components.findIndex(item => item.id === active.id);
      const newIndex = components.findIndex(item => item.id === over.id);

      if (oldIndex !== newIndex) {
        const updatedItems = arrayMove(components, oldIndex, newIndex);
        setComponents(updatedItems);
        try {
          const path = await generatePath(updatedItems);
          setGeneratedPath(path);
        } catch (error) {
          console.error('Error generating path:', error);
        }
      }
    }
  }, [components]);

  const getComponentLabel = (type) => {
    switch(type) {
      case 'custom-folder': return 'Custom Folder';
      case 'bucket-name': return 'Bucket Name';
      case 'storage-path': return 'Storage Path';
      case 'year': return 'Year';
      case 'month': return 'Month';
      case 'day': return 'Day';
      case 'separator': return 'Separator';
      case 'document-type': return 'Document Type';
      case 'document-type-code': return 'Document Type Code';
      case 'discipline-code': return 'Discipline Code';
      case 'discipline-name': return 'Discipline Name';
      case 'organization-id': return 'Organization ID';
      case 'organization-name': return 'Organization Name';
      case 'organization-code': return 'Organization Code';
      case 'company-id': return 'Company ID';
      case 'company-name': return 'Company Name';
      case 'project-number': return 'Project Number';
      case 'project-name': return 'Project Name';
      case 'project-stage': return 'Project Stage';
      case 'package-number': return 'Package Number';
      case 'contract-number': return 'Contract Number';
      case 'unique-document-id': return 'Unique Document ID';
      case 'revision-number': return 'Revision Number';
      case 'auto-increment': return 'Auto Increment';
      default: return type.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
  };

  const getDefaultConfig = (type) => {
    switch(type) {
      case 'custom-folder': return { name: '' };
      case 'bucket-name': return { name: '' };
      case 'storage-path': return { path: '' };
      case 'year': return { format: 'YYYY' };
      case 'month': return { format: 'MM' };
      case 'day': return { format: 'DD' };
      case 'separator': return { type: 'slash' };
      case 'auto-increment': return { padding: 4, startFrom: 1, prefix: '', suffix: '' };
      case 'revision-number': return { format: 'numeric', startFrom: 1 };
      case 'unique-document-id': return { format: 'uuid' };
      default: return {};
    }
  };

  return (
    <div className="path-generation-page">
      <h2>Document Storage Path Generator</h2>
      <p className="page-description">
        Build and configure paths for storing documents in Supabase storage
      </p>

      <DndContext 
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        modifiers={[restrictToVerticalAxis]}
      >
        <div className="path-generation-container">
          <PathComponentPalette onAddComponent={handleAddComponent} />

          <SortableContext 
            items={components.map(comp => comp.id)}
            strategy={verticalListSortingStrategy}
          >
            <PathBuilder
              components={components}
              onUpdateComponent={handleUpdateComponent}
              onRemoveComponent={handleRemoveComponent}
              onClearPath={handleClearPath}
            />
          </SortableContext>

          <PathPreview 
            path={generatedPath}
            components={components}
          />
        </div>
      </DndContext>

      {/* Accordion Component */}
      {isSettingsInitialized ? (
        <AccordionProvider>
          <AccordionComponent settingsManager={settingsManager} />
        </AccordionProvider>
      ) : (
        <p>Loading Accordion...</p>
      )}
    </div>
  );
};

export default PathGenerationPage;
