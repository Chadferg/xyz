import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import '../css/01300-approval-workflow-builder.css';
import ApprovalStepComponent from './ApprovalStepComponent.js';

const WorkflowBuilder = ({
  components,
  onUpdateComponent,
  onRemoveComponent,
  onClearWorkflow,
  onValidateWorkflow
}) => {
  const { setNodeRef, isOver, active } = useDroppable({
    id: 'workflow-builder'
  });

  // Check if we're dragging a palette item over the builder
  const isDraggedOver = isOver && active?.data?.current?.type === 'palette-item';
  const isEmpty = components.length === 0;

  // Validation status
  const hasErrors = components.some(comp => comp.validationErrors?.length > 0);

  return (
    <div className="workflow-builder" style={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{
        padding: '16px',
        background: 'linear-gradient(135deg, #f8f9fa, #e9ecef)',
        borderBottom: '1px solid #dee2e6',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        <span style={{ fontSize: '18px' }}>🔧</span>
        <h4 style={{
          margin: '0',
          color: 'var(--dark-gray)',
          fontSize: '18px',
          fontWeight: '600'
        }}>Workflow Builder</h4>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
          <button
            onClick={onValidateWorkflow}
            disabled={isEmpty}
            style={{
              padding: '6px 12px',
              border: isEmpty ? '1px solid #6c757d' : '1px solid #007bff',
              borderRadius: '6px',
              background: isEmpty ? '#f8f9fa' : 'white',
              color: isEmpty ? '#6c757d' : '#007bff',
              fontSize: '13px',
              fontWeight: '500',
              cursor: isEmpty ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
            onMouseOver={(e) => {
              if (!isEmpty) {
                e.target.style.transform = 'translateY(-1px)';
                e.target.style.boxShadow = '0 2px 8px rgba(0, 123, 255, 0.2)';
              }
            }}
            onMouseOut={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            <span>✓</span>
            Validate
          </button>
          <button
            onClick={onClearWorkflow}
            disabled={components.length === 0}
            style={{
              padding: '6px 12px',
              border: components.length === 0 ? '1px solid #6c757d' : '1px solid #dc3545',
              borderRadius: '6px',
              background: components.length === 0 ? '#f8f9fa' : 'white',
              color: components.length === 0 ? '#6c757d' : '#dc3545',
              fontSize: '13px',
              fontWeight: '500',
              cursor: components.length === 0 ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}
            onMouseOver={(e) => {
              if (components.length > 0) {
                e.target.style.transform = 'translateY(-1px)';
                e.target.style.boxShadow = '0 2px 8px rgba(220, 53, 69, 0.2)';
              }
            }}
            onMouseOut={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = 'none';
            }}
          >
            <span>🗑️</span>
            Clear All
          </button>
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={`builder-area ${isEmpty ? 'empty' : ''} ${isDraggedOver ? 'drag-over' : ''} ${hasErrors ? 'has-errors' : ''}`}
        style={{
          flex: '1 1 auto',
          overflowY: 'auto',
          overflowX: 'hidden',
          scrollbarWidth: 'thin',
          scrollbarColor: '#6c757d transparent',
          minHeight: '200px',
          maxHeight: '100%',
          display: 'block' // Override any flex centering from CSS
        }}
      >
        {isEmpty ? (
          <div className="empty-state">
            <div className="empty-icon" style={{
              fontSize: '4rem',
              marginBottom: '24px',
              opacity: '0.7'
            }}>🔄</div>
            <h3 style={{
              color: 'var(--dark-gray)',
              fontSize: '24px',
              marginBottom: '12px',
              fontWeight: '500'
            }}>Build Your Approval Workflow</h3>
            <p style={{
              color: 'var(--secondary-color)',
              fontSize: '16px',
              marginBottom: '24px',
              maxWidth: '400px',
              lineHeight: '1.5'
            }}>Drag approval components from the palette to create your workflow</p>

            <div style={{
              border: '2px dashed var(--border-color)',
              borderRadius: '12px',
              padding: '32px',
              textAlign: 'center',
              background: isDraggedOver ? 'rgba(0, 123, 255, 0.05)' : 'rgba(248, 249, 250, 0.5)',
              transition: 'all 0.3s ease',
              marginBottom: '32px'
            }}>
              {isDraggedOver ? (
                <div className="drop-indicator">
                  <div className="drop-icon" style={{ fontSize: '2rem', marginBottom: '12px' }}>⬇️</div>
                  <p style={{
                    fontSize: '18px',
                    fontWeight: '600',
                    color: 'var(--primary-color)',
                    margin: '0'
                  }}>Drop here to add to workflow</p>
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: '2rem', marginBottom: '12px', opacity: '0.5' }}>🎯</div>
                  <p style={{
                    fontSize: '16px',
                    color: 'var(--secondary-color)',
                    margin: '0'
                  }}>Drop zone for workflow components</p>
                </div>
              )}
            </div>

            <div className="getting-started" style={{
              padding: '24px',
              background: 'var(--white)',
              borderRadius: '12px',
              border: '1px solid var(--border-color)',
              maxWidth: '500px'
            }}>
              <h4 style={{
                color: 'var(--dark-gray)',
                fontSize: '18px',
                marginBottom: '16px',
                fontWeight: '600'
              }}>
                <span style={{ marginRight: '8px' }}>🚀</span>
                Getting Started:
              </h4>
              <ol style={{
                margin: '0',
                paddingLeft: '20px',
                textAlign: 'left'
              }}>
                <li style={{
                  marginBottom: '8px',
                  color: 'var(--dark-gray)',
                  lineHeight: '1.5'
                }}>Add approver roles from the palette on the left</li>
                <li style={{
                  marginBottom: '8px',
                  color: 'var(--dark-gray)',
                  lineHeight: '1.5'
                }}>Configure conditions for intelligent routing</li>
                <li style={{
                  marginBottom: '8px',
                  color: 'var(--dark-gray)',
                  lineHeight: '1.5'
                }}>Set up escalation triggers for timeouts</li>
                <li style={{
                  marginBottom: '0',
                  color: 'var(--dark-gray)',
                  lineHeight: '1.5'
                }}>Add completion actions and notifications</li>
              </ol>
            </div>
          </div>
        ) : (
          <SortableContext items={components} strategy={verticalListSortingStrategy}>
            <div className="workflow-components-list">
              {components.map((component, index) => (
                <React.Fragment key={component.id}>
                  <ApprovalStepComponent
                    component={component}
                    index={index}
                    onUpdate={onUpdateComponent}
                    onRemove={onRemoveComponent}
                  />
                  {/* Add connector arrows between components */}
                  {index < components.length - 1 && (
                    <div className="workflow-connector">
                      <div className="connector-line"></div>
                      <div className="connector-arrow">⬇️</div>
                    </div>
                  )}
                </React.Fragment>
              ))}
              {isDraggedOver && (
                <div className="drop-indicator-inline">
                  <div className="drop-line"></div>
                  <div className="drop-zone">
                    <span className="drop-text">✅ Drop here to complete workflow</span>
                  </div>
                </div>
              )}
            </div>
          </SortableContext>
        )}
      </div>

      {components.length > 0 && (
        <div className="builder-footer" style={{
          padding: '16px',
          background: '#f8f9fa',
          borderTop: '1px solid #dee2e6',
          minHeight: '80px',
          flexShrink: 0
        }}>
          <div className="workflow-stats" style={{
            display: 'flex',
            gap: '20px',
            marginBottom: hasErrors ? '12px' : '0',
            flexWrap: 'wrap'
          }}>
            <div className="stat-item" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="stat-label" style={{ fontSize: '14px', color: '#6c757d' }}>Steps:</span>
              <span className="stat-value" style={{ fontSize: '16px', fontWeight: '500', color: '#495057' }}>{components.length}</span>
            </div>
            <div className="stat-item" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="stat-label" style={{ fontSize: '14px', color: '#6c757d' }}>Approvers:</span>
              <span className="stat-value" style={{ fontSize: '16px', fontWeight: '500', color: '#495057' }}>
                {components.filter(c => c.type.includes('-') && !c.type.includes('threshold') && !c.type.includes('routing')).length}
              </span>
            </div>
            <div className="stat-item" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="stat-label" style={{ fontSize: '14px', color: '#6c757d' }}>Conditions:</span>
              <span className="stat-value" style={{ fontSize: '16px', fontWeight: '500', color: '#495057' }}>
                {components.filter(c => c.type.includes('threshold') || c.type.includes('filter') || c.type.includes('risk')).length}
              </span>
            </div>
            <div className="stat-item" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className="stat-label" style={{ fontSize: '14px', color: '#6c757d' }}>Valid:</span>
              <span className={`stat-value ${hasErrors ? 'invalid' : 'valid'}`} style={{
                fontSize: '16px',
                fontWeight: '500'
              }}>
                {hasErrors ? '❌ Errors' : '✅ Valid'}
              </span>
            </div>
          </div>

          {hasErrors && (
            <div className="validation-summary" style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              background: '#fff3cd',
              border: '1px solid #ffeaa7',
              borderRadius: '6px'
            }}>
              <div className="validation-icon" style={{ fontSize: '16px' }}>⚠️</div>
              <div className="validation-text" style={{ fontSize: '14px' }}>
                <strong style={{ color: '#856404' }}>Workflow has validation errors</strong>
                <br />
                <span style={{ color: '#856404', fontSize: '12px' }}>Click components to fix configuration issues</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WorkflowBuilder;
