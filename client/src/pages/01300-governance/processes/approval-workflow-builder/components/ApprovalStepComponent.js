import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const ApprovalStepComponent = ({ component, index, onUpdate, onRemove }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: component.id,
    data: {
      type: 'workflow-step',
      component,
      index
    }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const getComponentCategory = () => {
    if (component.type.includes('manager') || component.type.includes('director') || component.type.includes('officer')) {
      return 'approver';
    }
    if (component.type.includes('threshold') || component.type.includes('filter') || component.type.includes('risk')) {
      return 'condition';
    }
    if (component.type.includes('routing') || component.type.includes('approval') || component.type.includes('escalation')) {
      return 'routing';
    }
    if (component.type.includes('notification') || component.type.includes('handling')) {
      return 'notification';
    }
    return 'specialized';
  };

  const getIcon = () => {
    const type = component.type;
    const iconMap = {
      'procurement-manager': '📋',
      'safety-officer': '🛡️',
      'finance-director': '💰',
      'quality-manager': '✅',
      'project-director': '🎯',
      'compliance-officer': '⚖️',
      'amount-threshold': '💵',
      'risk-level': '⚠️',
      'department-filter': '🏢',
      'document-type': '📄',
      'sequential-approval': '➡️',
      'parallel-approval': '⏸️',
      'conditional-routing': '🔀',
      'escalation-trigger': '⏰',
      'multi-department': '🏛️',
      'external-approval': '🌐',
      'committee-approval': '👥',
      'technical-review': '🔬',
      'reminder-notification': '🔔',
      'approval-completion': '🎉',
      'rejection-handling': '❌'
    };
    return iconMap[type] || '🔧';
  };

  const getStepTitle = () => {
    const config = component.config || {};
    switch (component.type) {
      case 'amount-threshold':
        return `Amount ${config.condition === 'greater-than-equal' ? '≥' : config.condition === 'greater-than' ? '>' : '<='} £${config.threshold?.toLocaleString() || config.defaultThreshold}`;
      case 'risk-level':
        return `Risk Level: ${config.riskLevel || 'Medium'}`;
      case 'department-filter':
        return config.departments?.length > 0 ? `Departments: ${config.departments.join(', ')}` : 'Department Filter';
      case 'escalation-trigger':
        return `Escalate after ${config.triggerHours || 48}h`;
      case 'parallel-approval':
        return `Parallel Approval (${config.minimumApprovals || 2} required)`;
      case 'sequential-approval':
        return 'Sequential Approval';
      default:
        return component.label;
    }
  };

  const getValidationStatus = () => {
    const errors = component.validationErrors || [];
    if (errors.length > 0) {
      return { status: 'error', message: errors[0], icon: '❌' };
    }

    // Check for specific validation requirements
    switch (component.type) {
      case 'amount-threshold':
        if (!component.config?.threshold) {
          return { status: 'warning', message: 'Threshold amount not set', icon: '⚠️' };
        }
        break;
      case 'department-filter':
        if (!component.config?.departments?.length) {
          return { status: 'warning', message: 'Departments not selected', icon: '⚠️' };
        }
        break;
      case 'escalation-trigger':
        if (!component.config?.triggerHours) {
          return { status: 'warning', message: 'Escalation hours not set', icon: '⚠️' };
        }
        break;
    }

    const config = component.config || {};
    if (component.type.includes('manager') && !config.conditions) {
      if (config.required && !config.timeoutHours) {
        return { status: 'warning', message: 'Required approval without timeout', icon: '⚠️' };
      }
    }

    return { status: 'valid', icon: '✅' };
  };

  const validation = getValidationStatus();

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`workflow-step-component category-${getComponentCategory()} ${isDragging ? 'dragging' : ''} ${validation.status}`}
      {...attributes}
    >
      {/* Drag Handle */}
      <div className="step-drag-handle" {...listeners}>
        <div className="drag-dots">
          <span>•</span>
          <span>•</span>
          <span>•</span>
        </div>
      </div>

      {/* Step Content */}
      <div className="step-content">
        <div className="step-header">
          <div className="step-icon">{getIcon()}</div>
          <div className="step-title-section">
            <div className="step-number">#{index + 1}</div>
            <div className="step-title" title={getStepTitle()}>
              {getStepTitle()}
            </div>
          </div>
          <div className={`step-status ${validation.status}`}>
            <span title={validation.message}>{validation.icon}</span>
          </div>
        </div>

        <div className="step-details">
          <div className="step-meta">
            <span className="step-type">{component.label}</span>
            {component.config?.required && <span className="required-badge">Required</span>}
            {component.config?.timeoutHours && (
              <span className="timeout-badge">{component.config.timeoutHours}h</span>
            )}
          </div>

          {validation.message && (
            <div className={`validation-message ${validation.status}`}>
              {validation.message}
            </div>
          )}
        </div>
      </div>

      {/* Step Actions */}
      <div className="step-actions">
        <button
          className="step-btn edit-btn"
          onClick={() => setIsEditing(true)}
          title="Configure step"
        >
          ⚙️
        </button>
        <button
          className="step-btn details-btn"
          onClick={() => setShowDetails(!showDetails)}
          title={showDetails ? "Hide configuration" : "Show configuration"}
        >
          {showDetails ? '🔺' : '🔻'}
        </button>
        <button
          className="step-btn remove-btn"
          onClick={() => onRemove(component.id)}
          title="Remove step"
        >
          🗑️
        </button>
      </div>

      {/* Configuration Details */}
      {showDetails && (
        <div className="step-configuration">
          <div className="config-content">
            <h5>Configuration</h5>
            <div className="config-grid">
              {Object.entries(component.config || {}).map(([key, value]) => (
                <div key={key} className="config-item">
                  <label>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</label>
                  <span>{Array.isArray(value) ? value.join(', ') : String(value)}</span>
                </div>
              ))}
            </div>
            {component.config && Object.keys(component.config).length === 0 && (
              <p className="no-config">No configuration set</p>
            )}
          </div>
        </div>
      )}

      {/* Edit Modal Placeholder */}
      {isEditing && (
        <div className="step-edit-modal">
          <div className="modal-overlay" onClick={() => setIsEditing(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h4>Configure {component.label}</h4>
              <p>Configuration modal will be implemented here</p>
              <div className="modal-actions">
                <button onClick={() => setIsEditing(false)}>Cancel</button>
                <button onClick={() => {
                  setIsEditing(false);
                  // Save configuration logic here
                }}>Save</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ApprovalStepComponent;
