import React, { useMemo } from 'react';
import '../css/01300-approval-workflow-builder.css';

const WorkflowPreview = ({ components, workflowConfig, onExport, onSave }) => {
  const previewData = useMemo(() => {
    return generateWorkflowPreview(components, workflowConfig);
  }, [components, workflowConfig]);

  function generateWorkflowPreview(components, config) {
    if (!components || components.length === 0) {
      return { nodes: [], edges: [], stages: [] };
    }

    const nodes = [];
    const edges = [];
    const stages = new Set();

    components.forEach((component, index) => {
      // Create node
      const nodeHeight = 80 + (getNodeTitle(component).length > 15 ? 20 : 0); // Dynamic height based on title length
      const spacing = Math.max(100, nodeHeight + 20); // Minimum 100px spacing, more for long titles
      const node = {
        id: component.id,
        type: getNodeType(component),
        title: getNodeTitle(component),
        icon: getNodeIcon(component),
        config: component.config || {},
        position: { x: 50, y: index * spacing },
        validation: getValidationStatus(component)
      };

      nodes.push(node);

      // Add edges to next step
      if (index < components.length - 1) {
        edges.push({
          id: `${component.id}-${components[index + 1].id}`,
          from: component.id,
          to: components[index + 1].id,
          type: 'flow',
          label: getEdgeLabel(component, components[index + 1])
        });
      }

      // Track stages
      const stage = getStage(component);
      if (stage) stages.add(stage);
    });

    return {
      nodes,
      edges,
      stages: Array.from(stages)
    };
  }

  function getNodeType(component) {
    if (component.type.includes('manager') || component.type.includes('director') || component.type.includes('officer')) {
      return 'approver';
    }
    if (component.type.includes('threshold') || component.type.includes('filter') || component.type.includes('risk')) {
      return 'condition';
    }
    if (component.type.includes('routing') || component.type.includes('approval')) {
      return 'routing';
    }
    if (component.type.includes('escalation')) {
      return 'escalation';
    }
    if (component.type.includes('notification')) {
      return 'notification';
    }
    return 'other';
  }

  function getNodeTitle(component) {
    const config = component.config || {};
    switch (component.type) {
      case 'amount-threshold':
        return `${config.condition === 'greater-than-equal' ? '≥' : config.condition === 'greater-than' ? '>' : '<='} £${config.threshold || '0'}`;
      case 'risk-level':
        return `Risk: ${config.riskLevel || 'Medium'}`;
      case 'department-filter':
        return config.departments?.length > 0 ? config.departments.join(', ') : 'Department';
      case 'escalation-trigger':
        return `${config.triggerHours || 48}h Escalate`;
      case 'parallel-approval':
        return `Parallel (${config.minimumApprovals || 2})`;
      case 'sequential-approval':
        return 'Sequential';
      case 'reminder-notification':
        return `Reminder ${config.frequency || 'Daily'}`;
      default:
        return component.label.split(' ')[0]; // First word only
    }
  }

  function getNodeIcon(component) {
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
      'sequential-approval': '➡️',
      'parallel-approval': '⏸️',
      'conditional-routing': '🔀',
      'escalation-trigger': '⏰',
      'reminder-notification': '🔔',
      'approval-completion': '🎉',
      'rejection-handling': '❌'
    };
    return iconMap[component.type] || '🔧';
  }

  function getValidationStatus(component) {
    const errors = component.validationErrors || [];
    if (errors.length > 0) {
      return 'error';
    }

    // Check specific validation
    switch (component.type) {
      case 'amount-threshold':
        return component.config?.threshold ? 'valid' : 'warning';
      case 'department-filter':
        return component.config?.departments?.length > 0 ? 'valid' : 'warning';
      case 'escalation-trigger':
        return component.config?.triggerHours ? 'valid' : 'warning';
      default:
        return 'valid';
    }
  }

  function getEdgeLabel(fromComponent, toComponent) {
    if (fromComponent.type.includes('threshold')) {
      const config = fromComponent.config || {};
      return config.condition || 'If matches';
    }
    if (fromComponent.type.includes('filter')) {
      return 'Filter match';
    }
    if (fromComponent.type.includes('escalation')) {
      return 'If not approved';
    }
    return 'Then';
  }

  function getStage(component) {
    if (component.type.includes('manager') || component.type.includes('director') || component.type.includes('officer')) {
      return 'Approval';
    }
    if (component.type.includes('review') || component.type.includes('check')) {
      return 'Review';
    }
    if (component.type.includes('escalation')) {
      return 'Escalation';
    }
    if (component.type.includes('notification')) {
      return 'Communication';
    }
    return 'Process';
  }

  return (
    <div className="workflow-preview">
      <div className="preview-header">
        <h4 style={{
          color: 'var(--dark-gray)',
          fontSize: '20px',
          fontWeight: '600',
          margin: '0'
        }}>Workflow Preview</h4>
        <div className="preview-actions">
          {onExport && (
            <button
              onClick={onExport}
              className="export-btn"
              style={{
                padding: '8px 16px',
                border: 'none',
                borderRadius: '6px',
                background: 'var(--info-color)',
                color: 'white',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'background-color 0.2s ease'
              }}
              onMouseOver={(e) => e.target.style.background = '#138496'}
              onMouseOut={(e) => e.target.style.background = 'var(--info-color)'}
            >
              📊 Export
            </button>
          )}
          {onSave && (
            <button
              onClick={onSave}
              className="save-btn"
              style={{
                padding: '8px 16px',
                border: 'none',
                borderRadius: '6px',
                background: 'var(--success-color)',
                color: 'white',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'background-color 0.2s ease'
              }}
              onMouseOver={(e) => e.target.style.background = '#218838'}
              onMouseOut={(e) => e.target.style.background = 'var(--success-color)'}
            >
              💾 Save
            </button>
          )}
        </div>
      </div>

      {previewData.nodes.length === 0 ? (
        <div className="preview-empty">
          <div className="empty-icon">🔄</div>
          <h4>No Workflow Steps</h4>
          <p>Build your workflow to see a preview here</p>
        </div>
      ) : (
        <div className="preview-content">
          {/* Stage Indicators */}
          {previewData.stages.length > 0 && (
            <div className="workflow-stages">
              {previewData.stages.map((stage, index) => (
                <div key={stage} className={`stage-indicator stage-${stage.toLowerCase().replace(' ', '-')}`}>
                  <div className="stage-number">{index + 1}</div>
                  <div className="stage-label">{stage}</div>
                </div>
              ))}
            </div>
          )}

          {/* Visual Flowchart */}
          <div className="workflow-flowchart" style={{
            minHeight: `${Math.max(450, (previewData.nodes.length * 120) + 250)}px`,
            position: 'relative',
            paddingBottom: '120px' // Extra padding for outcome icons
          }}>
            {previewData.nodes.map((node, index) => (
              <React.Fragment key={node.id}>
                {/* Node */}
                <div
                  className={`flow-node node-${node.type} ${node.validation}`}
                  style={{
                    top: `${node.position.y}px`,
                    left: `${node.position.x}px`
                  }}
                >
                  <div className="node-content">
                    <div className="node-icon">{node.icon}</div>
                    <div className="node-title">{node.title}</div>
                    <div className={`node-status ${node.validation}`}>
                      {node.validation === 'valid' ? '✅' : node.validation === 'warning' ? '⚠️' : '❌'}
                    </div>
                  </div>

                  {/* Configuration tooltip on hover */}
                  <div className="node-config-tooltip">
                    {Object.entries(node.config).map(([key, value]) => (
                      <div key={key} className="config-item">
                        <span className="config-key">{key}:</span>
                        <span className="config-value">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Edge to next node */}
                {index < previewData.nodes.length - 1 && (
                  <div
                    className="flow-edge"
                    style={{
                      top: `${node.position.y + 30}px`,
                      left: `${node.position.x + 80}px`,
                      width: '100px',
                      height: '60px'
                    }}
                  >
                    <div className="edge-line"></div>
                    <div className="edge-arrow">▼</div>
                    <div className="edge-label">
                      {previewData.edges.find(e => e.from === node.id)?.label || 'Next'}
                    </div>
                  </div>
                )}
              </React.Fragment>
            ))}

            {/* Final outcome indicators - Now just simple icons */}
            {previewData.nodes.length > 0 && (
              <div className="outcome-indicators" style={{
                position: 'absolute',
                bottom: '20px',
                right: '20px',
                display: 'flex',
                gap: '16px',
                alignItems: 'center'
              }}>
                <div className="outcome approved" title="Approved" style={{
                  fontSize: '20px',
                  opacity: '0.8'
                }}>✔️</div>
                <div className="outcome rejected" title="Rejected" style={{
                  fontSize: '20px',
                  opacity: '0.8'
                }}>✗</div>
                {previewData.nodes.some(n => n.type === 'escalation') && (
                  <div className="outcome escalated" title="Escalated" style={{
                    fontSize: '20px',
                    opacity: '0.8'
                  }}>⚡</div>
                )}
              </div>
            )}
          </div>

          {/* Workflow Statistics */}
          <div className="preview-statistics" style={{
            maxHeight: '200px',
            overflowY: 'auto',
            paddingBottom: '20px',
            scrollbarWidth: 'thin'
          }}>
            <div className="stat-grid">
              <div className="stat-item">
                <div className="stat-label">Total Steps</div>
                <div className="stat-value">{previewData.nodes.length}</div>
              </div>
              <div className="stat-item">
                <div className="stat-label">Approvers</div>
                <div className="stat-value">
                  {previewData.nodes.filter(n => n.type === 'approver').length}
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-label">Conditions</div>
                <div className="stat-value">
                  {previewData.nodes.filter(n => n.type === 'condition').length}
                </div>
              </div>
              <div className="stat-item">
                <div className="stat-label">Branches</div>
                <div className="stat-value">
                  {previewData.nodes.filter(n => n.type === 'routing').length}
                </div>
              </div>
            </div>

            {/* Validation Summary */}
            <div className="validation-summary" style={{
              marginTop: '20px'
            }}>
              <h5 style={{
                marginBottom: '12px',
                fontSize: '16px',
                fontWeight: '600'
              }}>Validation Status</h5>
              <div className="validation-items" style={{
                maxHeight: '120px',
                overflowY: 'auto',
                scrollbarWidth: 'thin'
              }}>
                {previewData.nodes.map(node => (
                  <div key={node.id} className={`validation-item ${node.validation}`} style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '6px 0',
                    fontSize: '13px'
                  }}>
                    <span className="validation-icon">
                      {node.validation === 'valid' ? '✅' : node.validation === 'warning' ? '⚠️' : '❌'}
                    </span>
                    <span className="validation-label" style={{
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: '200px'
                    }}>{node.title}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkflowPreview;
