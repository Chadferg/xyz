import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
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
    <div className="workflow-builder">
      <div className="builder-header">
        <h4>Approval Workflow Builder</h4>
        <div className="builder-actions">
          <button
            className="validate-button"
            onClick={onValidateWorkflow}
            disabled={isEmpty}
          >
            ✓ Validate
          </button>
          <button
            className="clear-button"
            onClick={onClearWorkflow}
            disabled={components.length === 0}
          >
            🗑️ Clear Workflow
          </button>
        </div>
      </div>

      <div
        ref={setNodeRef}
        className={`builder-area ${isEmpty ? 'empty' : ''} ${isDraggedOver ? 'drag-over' : ''} ${hasErrors ? 'has-errors' : ''}`}
      >
        {isEmpty ? (
          <div className="empty-state">
            <div className="empty-icon">🔄</div>
            <h3>Build Your Approval Workflow</h3>
            <p>Drag approval components here to create your workflow</p>
            {isDraggedOver && (
              <div className="drop-indicator">
                <div className="drop-icon">⬇️</div>
                <p>Drop here to add to workflow</p>
              </div>
            )}
            <div className="getting-started">
              <h4>Getting Started:</h4>
              <ol>
                <li>Add approver roles from the palette</li>
                <li>Configure conditions for intelligent routing</li>
                <li>Set up escalation triggers</li>
                <li>Add completion actions</li>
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
        <div className="builder-footer">
          <div className="workflow-stats">
            <div className="stat-item">
              <span className="stat-label">Steps:</span>
              <span className="stat-value">{components.length}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Approvers:</span>
              <span className="stat-value">
                {components.filter(c => c.type.includes('-') && !c.type.includes('threshold') && !c.type.includes('routing')).length}
              </span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Conditions:</span>
              <span className="stat-value">
                {components.filter(c => c.type.includes('threshold') || c.type.includes('filter') || c.type.includes('risk')).length}
              </span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Valid:</span>
              <span className={`stat-value ${hasErrors ? 'invalid' : 'valid'}`}>
                {hasErrors ? '❌' : '✅'}
              </span>
            </div>
          </div>

          {hasErrors && (
            <div className="validation-summary">
              <div className="validation-icon">⚠️</div>
              <div className="validation-text">
                <strong>Workflow has validation errors</strong>
                <br />
                Click components to fix configuration issues
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WorkflowBuilder;
