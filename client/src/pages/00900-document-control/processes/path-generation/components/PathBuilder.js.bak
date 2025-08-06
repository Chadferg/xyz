import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import PathComponent from './PathComponent.js';

const PathBuilder = ({ components, onUpdateComponent, onRemoveComponent, onClearPath }) => {
  const { setNodeRef, isOver, active } = useDroppable({
    id: 'path-builder'
  });

  // Check if we're dragging a palette item over the builder
  const isDraggedOver = isOver && active?.data?.current?.type === 'palette-item';
  const isEmpty = components.length === 0;

  return (
    <div className="path-builder">
      <div className="builder-header">
        <h4>Path Builder</h4>
        <div className="builder-actions">
          <button 
            className="clear-button"
            onClick={onClearPath}
            disabled={components.length === 0}
          >
            🗑️ Clear Path
          </button>
        </div>
      </div>

      <div 
        ref={setNodeRef}
        className={`builder-area ${isEmpty ? 'empty' : ''} ${isDraggedOver ? 'drag-over' : ''}`}
      >
        {isEmpty ? (
          <div className="empty-state">
            <div className="empty-icon">📂</div>
            <p>Drag components here to build your storage path</p>
            {isDraggedOver && (
              <div className="drop-indicator">
                <div className="drop-icon">⬇️</div>
                <p>Drop here to add component</p>
              </div>
            )}
          </div>
        ) : (
          <SortableContext items={components} strategy={verticalListSortingStrategy}>
            <div className="components-list">
              {components.map((component, index) => (
                <PathComponent
                  key={component.id}
                  component={component}
                  index={index}
                  onUpdate={onUpdateComponent}
                  onRemove={onRemoveComponent}
                />
              ))}
              {isDraggedOver && (
                <div className="drop-indicator-inline">
                  <div className="drop-line"></div>
                  <span className="drop-text">Drop here to add to end</span>
                </div>
              )}
            </div>
          </SortableContext>
        )}
      </div>

      {components.length > 0 && (
        <div className="builder-footer">
          <div className="component-count">
            {components.length} component{components.length !== 1 ? 's' : ''} added
          </div>
        </div>
      )}
    </div>
  );
};

export default PathBuilder;
