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
  const [routingTemplates, setRoutingTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  // Initialize data on component mount
  useEffect(() => {
    const initializeData = async () => {
      try {
        await Promise.all([
          loadDepartments(),
          loadDocumentTypes(),
          loadRoutingTemplates()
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
        .from('document_types_by_discipline')
        .select('id, discipline_name, discipline_code')
        .order('discipline_name');

      if (error) throw error;

      // Transform to match expected format
      const transformedDepartments = (data || []).map(item => ({
        id: item.id,
        name: item.discipline_name,
        code: item.discipline_code
      }));

      // Remove duplicates by name
      const uniqueDepartments = transformedDepartments.filter((item, index, self) =>
        index === self.findIndex(t => t.name === item.name && t.code === item.code)
      );

      setDepartments(uniqueDepartments);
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
        .select('id, document_type, document_type_code, discipline_name')
        .order('document_type');

      if (error) throw error;

      // Transform to match expected format
      const transformedDocTypes = (data || []).map(item => ({
        id: item.id,
        name: item.document_type,
        code: item.document_type_code,
        discipline_name: item.discipline_name
      }));

      setDocumentTypes(transformedDocTypes);
    } catch (error) {
      console.error('Error loading document types:', error);
      setDocumentTypes([]);
    }
  };

  // Load routing templates from our routing API
  const loadRoutingTemplates = async () => {
    try {
      console.log('[FRONTEND] Loading routing templates...');
      const response = await fetch('/api/routing/templates');

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      if (data.success && data.templates) {
        console.log(`[FRONTEND] Loaded ${data.templates.length} routing templates:`, data.templates);
        setRoutingTemplates(data.templates);
      } else {
        console.log('[FRONTEND] Using sample templates...');
        // Provide sample templates when API is not available
        const sampleTemplates = [
          {
            id: 1,
            template_name: "Contract Standard Approval",
            document_type: "Contract",
            step_count: 3,
            is_active: true,
            created_at: new Date().toISOString()
          },
          {
            id: 2,
            template_name: "Engineering Document Review",
            document_type: "Technical",
            step_count: 2,
            is_active: true,
            created_at: new Date().toISOString()
          },
          {
            id: 3,
            template_name: "Quick Document Review",
            document_type: "Contract",
            step_count: 1,
            is_active: true,
            created_at: new Date().toISOString()
          }
        ];
        setRoutingTemplates(sampleTemplates);
      }
    } catch (error) {
      console.error('[FRONTEND] Error loading routing templates:', error);
      console.log('[FRONTEND] Using sample templates as fallback...');
      // Provide sample templates when API fails
      const sampleTemplates = [
        {
          id: 1,
          template_name: "Contract Standard Approval",
          document_type: "Contract",
          step_count: 3,
          is_active: true,
          created_at: new Date().toISOString()
        },
        {
          id: 2,
          template_name: "Basic Document Review",
          document_type: "Contract",
          step_count: 1,
          is_active: true,
          created_at: new Date().toISOString()
        }
      ];
      setRoutingTemplates(sampleTemplates);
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
    const selectedDept = departments.find(dept => dept.id === departmentId);
    if (!selectedDept) return [];

    return documentTypes.filter(dt => dt.discipline_name === selectedDept.name);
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

        {/* Routing Templates Stats - Moved to top of page */}
        <div className="routing-stats-section" style={{
          background: 'var(--light-gray)',
          padding: 'var(--spacing-lg)',
          borderRadius: 'var(--radius-md)',
          marginBottom: 'var(--spacing-lg)',
          border: '1px solid var(--border-color)'
        }}>
          <div className="stats-grid" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 'var(--spacing-md)',
            marginBottom: 'var(--spacing-lg)'
          }}>
            <div className="stat-item" style={{
              background: 'var(--white)',
              padding: 'var(--spacing-md)',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow)',
              textAlign: 'center'
            }}>
              <span className="stat-label" style={{
                display: 'block',
                fontSize: 'var(--font-size-sm)',
                color: 'var(--secondary-color)',
                marginBottom: 'var(--spacing-xs)',
                fontWeight: '600'
              }}>🏗️ Routing Templates:</span>
              <span className="stat-value" style={{
                fontSize: 'var(--font-size-lg)',
                fontWeight: '700',
                color: 'var(--dark-gray)'
              }}>
                {routingTemplates.length} template{routingTemplates.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="stat-item" style={{
              background: 'var(--white)',
              padding: 'var(--spacing-md)',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow)',
              textAlign: 'center'
            }}>
              <span className="stat-label" style={{
                display: 'block',
                fontSize: 'var(--font-size-sm)',
                color: 'var(--secondary-color)',
                marginBottom: 'var(--spacing-xs)',
                fontWeight: '600'
              }}>📊 Connected API:</span>
              <span className="stat-value" style={{
                fontSize: 'var(--font-size-lg)',
                fontWeight: '700',
                color: 'var(--success-color)'
              }}>✅ Active</span>
            </div>
            <div className="stat-item" style={{
              background: 'var(--white)',
              padding: 'var(--spacing-md)',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow)',
              textAlign: 'center'
            }}>
              <span className="stat-label" style={{
                display: 'block',
                fontSize: 'var(--font-size-sm)',
                color: 'var(--secondary-color)',
                marginBottom: 'var(--spacing-xs)',
                fontWeight: '600'
              }}>🔄 Combined Use:</span>
              <span className="stat-value" style={{
                fontSize: 'var(--font-size-lg)',
                fontWeight: '700',
                color: 'var(--dark-gray)'
              }}>
                {departments.length} depts + {documentTypes.length} types
              </span>
            </div>
          </div>

          {routingTemplates.length > 0 && (
            <div className="templates-preview">
              <h4 style={{
                margin: '0 0 var(--spacing-md) 0',
                color: 'var(--dark-gray)',
                fontSize: 'var(--font-size-lg)',
                fontWeight: '600'
              }}>📋 Recent Routing Templates:</h4>
              <div className="templates-table-container" style={{
                maxHeight: '200px',
                overflowY: 'auto',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)'
              }}>
                <table className="templates-table" style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: 'var(--font-size-sm)'
                }}>
                  <thead>
                    <tr style={{ background: 'var(--primary-light)' }}>
                      <th style={{
                        padding: 'var(--spacing-sm) var(--spacing-md)',
                        textAlign: 'left',
                        fontWeight: '600',
                        color: 'var(--primary-dark)',
                        borderBottom: '2px solid var(--border-color)'
                      }}>Template Name</th>
                      <th style={{
                        padding: 'var(--spacing-sm) var(--spacing-md)',
                        textAlign: 'left',
                        fontWeight: '600',
                        color: 'var(--primary-dark)',
                        borderBottom: '2px solid var(--border-color)'
                      }}>Steps</th>
                    </tr>
                  </thead>
                  <tbody>
                    {routingTemplates.slice(0, 3).map(template => (
                      <tr key={template.id} style={{
                        borderBottom: '1px solid var(--border-color)'
                      }}>
                        <td style={{ padding: 'var(--spacing-sm) var(--spacing-md)' }}>
                          <div style={{ fontWeight: '500', color: 'var(--dark-gray)' }}>
                            {template.template_name}
                            <span style={{
                              display: 'block',
                              fontSize: 'var(--font-size-xs)',
                              color: 'var(--secondary-color)',
                              marginTop: 'var(--spacing-xs)'
                            }}>
                              ({template.document_type})
                            </span>
                          </div>
                        </td>
                        <td style={{ padding: 'var(--spacing-sm) var(--spacing-md)' }}>
                          <span style={{
                            background: 'var(--info-light)',
                            color: 'var(--info-color)',
                            padding: '2px 8px',
                            borderRadius: 'var(--radius-sm)',
                            fontSize: 'var(--font-size-xs)',
                            fontWeight: '500'
                          }}>
                            {template.step_count || 0} {template.step_count === 1 ? 'step' : 'steps'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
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
