import React, { useState, useCallback, useEffect } from 'react';
import { getSupabase } from '@common/js/auth/00175-supabase-client.js';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import ApprovalWorkflowPalette from './components/ApprovalWorkflowPalette.js';
import WorkflowBuilder from './components/WorkflowBuilder.js';
import WorkflowPreview from './components/WorkflowPreview.js';
import './css/01300-approval-workflow-builder.css';

const ApprovalWorkflowBuilderPage = () => {
  const [components, setComponents] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [templateDescription, setTemplateDescription] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedDocumentType, setSelectedDocumentType] = useState('');
  const [departments, setDepartments] = useState([]);
  const [documentTypes, setDocumentTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  // Initialize data on component mount
  useEffect(() => {
    const initializeData = async () => {
      try {
        await Promise.all([
          loadDepartments(),
          loadDocumentTypes()
        ]);
      } catch (error) {
        console.error('Error initializing workflow builder:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeData();
  }, []);

  // Load departments from database
  const loadDepartments = async () => {
    try {
      const supabase = await getSupabase();
      const { data, error } = await supabase
        .from('departments')
        .select('id, name, code')
        .order('name');

      if (error) throw error;
      setDepartments(data || []);
    } catch (error) {
      console.error('Error loading departments:', error);
      setDepartments([]);
    }
  };

  // Load document types from database
  const loadDocumentTypes = async () => {
    try {
      const supabase = await getSupabase();
      const { data, error } = await supabase
        .from('document_types_by_discipline')
        .select('id, name, code, discipline_id')
        .order('name');

      if (error) throw error;
      setDocumentTypes(data || []);
    } catch (error) {
      console.error('Error loading document types:', error);
      setDocumentTypes([]);
    }
  };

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

  // Handle drag start
  const handleDragStart = useCallback((event) => {
    setActiveId(event.active.id);
  }, []);

  // Handle drag end - add components to workflow
  const handleDragEnd = useCallback(
    async (event) => {
      const { active, over } = event;
      setActiveId(null);

      if (!over) return;

      // Handle dropping from palette to workflow builder
      if (
        active.data.current?.type === 'palette-item' &&
        over.id === 'workflow-builder'
      ) {
        const newComponent = {
          id: `${active.id}-${Date.now()}`,
          type: active.id,
          label: active.data.current.label,
          config: active.data.current.defaultConfig || {},
          validationErrors: []
        };

        setComponents(prevComponents => [...prevComponents, newComponent]);
        return;
      }

      // Handle reordering within workflow
      if (
        active.data.current?.type === 'workflow-step' &&
        over.data.current?.type === 'workflow-step'
      ) {
        const oldIndex = components.findIndex((item) => item.id === active.id);
        const newIndex = components.findIndex((item) => item.id === over.id);

        if (oldIndex !== newIndex) {
          const updatedComponents = arrayMove(components, oldIndex, newIndex);
          setComponents(updatedComponents);
        }
      }
    },
    [components]
  );

  // Update component configuration
  const handleUpdateComponent = useCallback((id, updatedConfig) => {
    setComponents(prevComponents =>
      prevComponents.map(component =>
        component.id === id
          ? { ...component, config: updatedConfig, validationErrors: [] }
          : component
      )
    );
  }, []);

  // Remove component from workflow
  const handleRemoveComponent = useCallback((id) => {
    setComponents(prevComponents =>
      prevComponents.filter(component => component.id !== id)
    );
  }, []);

  // Clear entire workflow
  const handleClearWorkflow = useCallback(() => {
    setComponents([]);
  }, []);

  // Validate workflow configuration
  const handleValidateWorkflow = useCallback(() => {
    const updatedComponents = components.map(component => {
      const errors = validateComponent(component);
      return { ...component, validationErrors: errors };
    });

    setComponents(updatedComponents);

    const hasErrors = updatedComponents.some(comp => comp.validationErrors.length > 0);
    if (hasErrors) {
      alert('Workflow validation failed. Please fix the highlighted issues.');
    } else {
      alert('Workflow validation passed!');
    }
  }, [components]);

  // Validate individual component
  const validateComponent = (component) => {
    const errors = [];

    switch (component.type) {
      case 'amount-threshold':
        if (!component.config?.threshold || component.config.threshold <= 0) {
          errors.push('Amount threshold must be greater than 0');
        }
        if (!component.config?.condition) {
          errors.push('Condition must be specified');
        }
        break;

      case 'department-filter':
        if (!component.config?.departments?.length) {
          errors.push('At least one department must be selected');
        }
        break;

      case 'escalation-trigger':
        if (!component.config?.triggerHours || component.config.triggerHours <= 0) {
          errors.push('Escalation trigger hours must be greater than 0');
        }
        break;

      case 'parallel-approval':
        if (component.config?.minimumApprovals <= 0) {
          errors.push('Minimum approvals must be greater than 0');
        }
        break;

      case 'reminder-notification':
        if (!component.config?.channels?.length) {
          errors.push('At least one notification channel must be selected');
        }
        break;

      default:
        // Validate approver roles
        if (component.type.includes('manager') || component.type.includes('director') || component.type.includes('officer')) {
          if (component.config?.required && !component.config?.timeoutHours) {
            errors.push('Required approvals must have a timeout');
          }
        }
        break;
    }

    return errors;
  };

  // Save workflow template
  const handleSaveWorkflow = async () => {
    if (!templateName.trim()) {
      alert('Please enter a template name');
      return;
    }

    if (components.length === 0) {
      alert('Please add at least one component to the workflow');
      return;
    }

    setSaving(true);

    try {
      const workflowConfig = {
        name: templateName.trim(),
        description: templateDescription.trim(),
        department: selectedDepartment,
        documentType: selectedDocumentType,
        components: components,
        metadata: {
          createdBy: 'governance-user', // Should come from auth context
          createdAt: new Date().toISOString(),
          version: 1
        }
      };

      const response = await fetch('/api/approval-workflows/templates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(workflowConfig),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save template');
      }

      const result = await response.json();
      alert('Workflow template saved successfully!');
      console.log('Saved template:', result);

      // Reset form
      setTemplateName('');
      setTemplateDescription('');
      setSelectedDepartment('');
      setSelectedDocumentType('');
      setComponents([]);

    } catch (error) {
      console.error('Error saving workflow:', error);
      alert('Failed to save workflow: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  // Export workflow configuration
  const handleExportWorkflow = () => {
    const exportData = {
      name: templateName || 'Unnamed Workflow',
      description: templateDescription,
      department: selectedDepartment,
      documentType: selectedDocumentType,
      components: components,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json'
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${exportData.name.replace(/\s+/g, '_')}_workflow.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Get unique document types for selected department
  const getDocumentTypesForDepartment = (departmentId) => {
    return documentTypes.filter(dt => dt.discipline_id === departmentId);
  };

  if (loading) {
    return (
      <div className="approval-workflow-builder-page">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading workflow builder...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="approval-workflow-builder-page">
      {/* Page Header */}
      <div className="page-header">
        <div className="header-content">
          <h1>Approval Workflow Builder</h1>
          <p>Design custom approval workflows for your governance documents</p>
        </div>

        {/* Template Configuration */}
        <div className="template-config-section">
          <div className="config-group">
            <label>Template Name *</label>
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="e.g., Procurement Approval Matrix"
              className="template-input"
            />
          </div>

          <div className="config-group">
            <label>Description</label>
            <textarea
              value={templateDescription}
              onChange={(e) => setTemplateDescription(e.target.value)}
              placeholder="Describe this approval workflow..."
              rows={3}
              className="template-textarea"
            />
          </div>

          <div className="config-row">
            <div className="config-group">
              <label>Department</label>
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="template-select"
              >
                <option value="">Select Department</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name} ({dept.code})
                  </option>
                ))}
              </select>
            </div>

            {selectedDepartment && (
              <div className="config-group">
                <label>Document Type</label>
                <select
                  value={selectedDocumentType}
                  onChange={(e) => setSelectedDocumentType(e.target.value)}
                  className="template-select"
                >
                  <option value="">Select Document Type</option>
                  {getDocumentTypesForDepartment(selectedDepartment).map(docType => (
                    <option key={docType.id} value={docType.id}>
                      {docType.name} ({docType.code})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="header-actions">
          <button
            onClick={handleExportWorkflow}
            disabled={components.length === 0}
            className="export-action"
          >
            📊 Export
          </button>
          <button
            onClick={handleSaveWorkflow}
            disabled={!templateName.trim() || saving || components.length === 0}
            className="save-action"
          >
            {saving ? '💾 Saving...' : '💾 Save Template'}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        modifiers={[restrictToVerticalAxis]}
      >
        <div className="workflow-builder-container">
          <div className="left-panel">
            <ApprovalWorkflowPalette />
          </div>

          <div className="center-panel">
            <SortableContext
              items={components.map((comp) => comp.id)}
              strategy={verticalListSortingStrategy}
            >
              <WorkflowBuilder
                components={components}
                onUpdateComponent={handleUpdateComponent}
                onRemoveComponent={handleRemoveComponent}
                onClearWorkflow={handleClearWorkflow}
                onValidateWorkflow={handleValidateWorkflow}
              />
            </SortableContext>
          </div>

          <div className="right-panel">
            <WorkflowPreview
              components={components}
              workflowConfig={{
                name: templateName,
                department: selectedDepartment,
                documentType: selectedDocumentType
              }}
              onExport={handleExportWorkflow}
              onSave={handleSaveWorkflow}
            />
          </div>
        </div>
      </DndContext>

      {/* Footer */}
      <div className="page-footer">
        <div className="footer-info">
          <p>Built using drag-and-drop workflow builder technology</p>
          <p><small>💡 Tip: Drag components from the palette to build your approval flow</small></p>
        </div>
      </div>
    </div>
  );
};

export default ApprovalWorkflowBuilderPage;
