import React, { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const SortablePatternComponent = ({ component, onConfigUpdate, onRemove }) => {
  const [showConfig, setShowConfig] = useState(false);
  const [tempConfig, setTempConfig] = useState(component.config);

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
      type: 'pattern-component',
      component
    }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleConfigSave = () => {
    onConfigUpdate(component.id, tempConfig);
    setShowConfig(false);
  };

  const handleConfigCancel = () => {
    setTempConfig(component.config);
    setShowConfig(false);
  };

  const renderConfigForm = () => {
    switch (component.type) {
      case 'auto-increment':
        return (
          <div className="config-form">
            <div className="config-field">
              <label>Padding (digits):</label>
              <input
                type="number"
                min="1"
                max="10"
                value={tempConfig.padding || 4}
                onChange={(e) => setTempConfig({...tempConfig, padding: parseInt(e.target.value)})}
              />
            </div>
            <div className="config-field">
              <label>Start from:</label>
              <input
                type="number"
                min="0"
                value={tempConfig.startFrom || 1}
                onChange={(e) => setTempConfig({...tempConfig, startFrom: parseInt(e.target.value)})}
              />
            </div>
            <div className="config-field">
              <label>Prefix:</label>
              <input
                type="text"
                value={tempConfig.prefix || ''}
                onChange={(e) => setTempConfig({...tempConfig, prefix: e.target.value})}
                placeholder="Optional prefix"
              />
            </div>
            <div className="config-field">
              <label>Suffix:</label>
              <input
                type="text"
                value={tempConfig.suffix || ''}
                onChange={(e) => setTempConfig({...tempConfig, suffix: e.target.value})}
                placeholder="Optional suffix"
              />
            </div>
          </div>
        );

      case 'year':
        return (
          <div className="config-form">
            <div className="config-field">
              <label>Format:</label>
              <select
                value={tempConfig.format || 'YYYY'}
                onChange={(e) => setTempConfig({...tempConfig, format: e.target.value})}
              >
                <option value="YY">YY (e.g., 25)</option>
                <option value="YYYY">YYYY (e.g., 2025)</option>
              </select>
            </div>
          </div>
        );

      case 'month':
        return (
          <div className="config-form">
            <div className="config-field">
              <label>Format:</label>
              <select
                value={tempConfig.format || 'MM'}
                onChange={(e) => setTempConfig({...tempConfig, format: e.target.value})}
              >
                <option value="MM">MM (e.g., 07)</option>
                <option value="MMM">MMM (e.g., Jul)</option>
                <option value="full">Full (e.g., July)</option>
              </select>
            </div>
          </div>
        );

      case 'separator':
        return (
          <div className="config-form">
            <div className="config-field">
              <label>Separator Type:</label>
              <select
                value={tempConfig.type || 'hyphen'}
                onChange={(e) => setTempConfig({...tempConfig, type: e.target.value})}
              >
                <option value="hyphen">Hyphen (-)</option>
                <option value="underscore">Underscore (_)</option>
                <option value="slash">Slash (/)</option>
                <option value="dot">Dot (.)</option>
                <option value="space">Space ( )</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            {tempConfig.type === 'custom' && (
              <div className="config-field">
                <label>Custom Character:</label>
                <input
                  type="text"
                  maxLength="3"
                  value={tempConfig.customChar || ''}
                  onChange={(e) => setTempConfig({...tempConfig, customChar: e.target.value})}
                  placeholder="Enter custom character"
                />
              </div>
            )}
          </div>
        );

      case 'revision-number':
        return (
          <div className="config-form">
            <div className="config-field">
              <label>Format:</label>
              <select
                value={tempConfig.format || 'numeric'}
                onChange={(e) => setTempConfig({...tempConfig, format: e.target.value})}
              >
                <option value="numeric">Numeric (1, 2, 3...)</option>
                <option value="alphabetic">Alphabetic (A, B, C...)</option>
                <option value="roman">Roman (I, II, III...)</option>
              </select>
            </div>
            <div className="config-field">
              <label>Start from:</label>
              <input
                type="number"
                min="0"
                value={tempConfig.startFrom || 1}
                onChange={(e) => setTempConfig({...tempConfig, startFrom: parseInt(e.target.value)})}
              />
            </div>
          </div>
        );

      case 'unique-document-id':
        return (
          <div className="config-form">
            <div className="config-field">
              <label>Format:</label>
              <select
                value={tempConfig.format || 'uuid'}
                onChange={(e) => setTempConfig({...tempConfig, format: e.target.value})}
              >
                <option value="uuid">UUID</option>
                <option value="timestamp">Timestamp</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            {tempConfig.format === 'custom' && (
              <div className="config-field">
                <label>Custom Pattern:</label>
                <input
                  type="text"
                  value={tempConfig.customPattern || ''}
                  onChange={(e) => setTempConfig({...tempConfig, customPattern: e.target.value})}
                  placeholder="e.g., DOC-{timestamp}-{random}"
                />
              </div>
            )}
          </div>
        );

      case 'organization-id':
        return (
          <div className="config-form">
            <div className="config-field">
              <label>Format:</label>
              <select
                value={tempConfig.format || 'uuid'}
                onChange={(e) => setTempConfig({...tempConfig, format: e.target.value})}
              >
                <option value="uuid">UUID</option>
                <option value="short">Short Code</option>
                <option value="numeric">Numeric ID</option>
              </select>
            </div>
          </div>
        );

      default:
        return (
          <div className="config-form">
            <p>No configuration options available for this component.</p>
          </div>
        );
    }
  };

  const getDisplayValue = () => {
    switch (component.type) {
      case 'auto-increment':
        const padding = component.config.padding || 4;
        const prefix = component.config.prefix || '';
        const suffix = component.config.suffix || '';
        const example = '1'.padStart(padding, '0');
        return `${prefix}${example}${suffix}`;
      
      case 'year':
        const yearFormat = component.config.format || 'YYYY';
        return yearFormat === 'YY' ? '25' : '2025';
      
      case 'month':
        const monthFormat = component.config.format || 'MM';
        return monthFormat === 'MM' ? '07' : monthFormat === 'MMM' ? 'Jul' : 'July';
      
      case 'separator':
        const sepType = component.config.type || 'hyphen';
        const separators = {
          hyphen: '-',
          underscore: '_',
          slash: '/',
          dot: '.',
          space: ' ',
          custom: component.config.customChar || '|'
        };
        return separators[sepType];
      
      case 'revision-number':
        const revFormat = component.config.format || 'numeric';
        return revFormat === 'numeric' ? '1' : revFormat === 'alphabetic' ? 'A' : 'I';
      
      case 'unique-document-id':
        const idFormat = component.config.format || 'uuid';
        return idFormat === 'uuid' ? 'abc123...' : idFormat === 'timestamp' ? '1640995200' : 'CUSTOM';
      
      default:
        return component.label;
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`pattern-component ${isDragging ? 'dragging' : ''}`}
    >
      <div className="component-header" {...attributes} {...listeners}>
        <div className="component-info">
          <span className="component-label">{component.label}</span>
          <span className="component-preview">{getDisplayValue()}</span>
        </div>
        <div className="component-actions">
          <button
            className="config-btn"
            onClick={() => setShowConfig(!showConfig)}
            title="Configure component"
          >
            ⚙️
          </button>
          <button
            className="remove-btn"
            onClick={() => onRemove(component.id)}
            title="Remove component"
          >
            ❌
          </button>
        </div>
      </div>
      
      {showConfig && (
        <div className="component-config">
          {renderConfigForm()}
          <div className="config-actions">
            <button className="save-config-btn" onClick={handleConfigSave}>
              Save
            </button>
            <button className="cancel-config-btn" onClick={handleConfigCancel}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const PatternBuilder = ({ components, onComponentConfigUpdate, onComponentRemove }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: 'pattern-builder',
  });

  return (
    <div
      ref={setNodeRef}
      className={`pattern-builder ${isOver ? 'drag-over' : ''}`}
    >
      <div className="builder-header">
        <h3>Pattern Builder</h3>
        <p>Drop components here and configure them to build your numbering pattern</p>
      </div>
      
      <div className="pattern-components">
        {components.length === 0 ? (
          <div className="empty-pattern">
            <div className="empty-icon">📋</div>
            <p>Drag components from the palette to start building your pattern</p>
          </div>
        ) : (
          components.map((component) => (
            <SortablePatternComponent
              key={component.id}
              component={component}
              onConfigUpdate={onComponentConfigUpdate}
              onRemove={onComponentRemove}
            />
          ))
        )}
      </div>
      
      {components.length > 0 && (
        <div className="pattern-summary">
          <h4>Pattern Preview:</h4>
          <div className="pattern-preview-text">
            {components.map((comp, index) => (
              <span key={comp.id} className="preview-segment">
                {comp.type === 'separator' ? (
                  <span className="separator-preview">
                    {comp.config.type === 'custom' ? comp.config.customChar : 
                     comp.config.type === 'hyphen' ? '-' :
                     comp.config.type === 'underscore' ? '_' :
                     comp.config.type === 'slash' ? '/' :
                     comp.config.type === 'dot' ? '.' :
                     comp.config.type === 'space' ? ' ' : '-'}
                  </span>
                ) : (
                  <span className="component-preview">[{comp.label}]</span>
                )}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PatternBuilder;
