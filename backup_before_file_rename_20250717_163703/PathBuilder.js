import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import PathComponent from './PathComponent.js';

const PathBuilder = ({ components, onUpdateComponent, onRemoveComponent, onClearPath }) => {
  const { setNodeRef } = useDroppable({
    id: 'path-builder'
  });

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
        className={`builder-area ${components.length === 0 ? 'empty' : ''}`}
      >
        {components.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📂</div>
            <p>Drag components here to build your storage path</p>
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
