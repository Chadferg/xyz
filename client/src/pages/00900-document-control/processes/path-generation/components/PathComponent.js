import React, { useState, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const PathComponent = ({ component, onUpdate, onRemove }) => {
  const [config, setConfig] = useState(component.config);
  const [showConfig, setShowConfig] = useState(false);
  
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
      type: 'path-component',
      component
    }
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };
  
  useEffect(() => {
    setConfig(component.config);
  }, [component.config]);

  const handleConfigChange = (field, value) => {
    const updatedConfig = { ...config, [field]: value };
    setConfig(updatedConfig);
    onUpdate(component.id, updatedConfig);
  };

  const getComponentIcon = () => {
    switch(component.type) {
      case 'folder': return '📁';
      case 'bucket-name': return '🗄️';
      case 'storage-path': return '📂';
      case 'year': return '📅';
      case 'month': return '📆';
      case 'day': return '📅';
      case 'separator': return '/';
      case 'document-type': return '📄';
      case 'document-type-code': return '🔤';
      case 'discipline-code': return '🏗️';
      case 'discipline-name': return '🏗️';
      case 'organization-id': return '🏢';
      case 'organization-name': return '🏢';
      case 'organization-code': return '🏢';
      case 'company-id': return '🏭';
      case 'company-name': return '🏭';
      case 'project-number': return '📊';
      case 'project-name': return '📊';
      case 'project-stage': return '🎯';
      case 'package-number': return '📦';
      case 'contract-number': return '📋';
      case 'unique-document-id': return '🆔';
      case 'revision-number': return '🔄';
      case 'auto-increment': return '🔢';
      case 'custom-folder': return '📁';
      default: return '📁';
    }
  };

  const getDisplayValue = () => {
    switch (component.type) {
      case 'separator':
        const sepType = component.config?.type || 'slash';
        const separators = {
          slash: '/',
          hyphen: '-',
          underscore: '_',
          dot: '.',
          custom: component.config?.customChar || '|'
        };
        return separators[sepType];
      
      case 'auto-increment':
        const padding = component.config?.padding || 4;
        const prefix = component.config?.prefix || '';
        const suffix = component.config?.suffix || '';
        const example = '1'.padStart(padding, '0');
        return `${prefix}${example}${suffix}`;
      
      case 'year':
        return component.config?.format === 'YY' ? '25' : '2025';
      
      case 'month':
        const monthFormat = component.config?.format || 'MM';
        return monthFormat === 'MM' ? '07' : monthFormat === 'MMM' ? 'Jul' : 'July';
      
      case 'day':
        return component.config?.format === 'D' ? '8' : '08';
      
      case 'revision-number':
        const revFormat = component.config?.format || 'numeric';
        return revFormat === 'numeric' ? '1' : revFormat === 'alphabetic' ? 'A' : 'I';
      
      case 'unique-document-id':
        const idFormat = component.config?.format || 'uuid';
        return idFormat === 'uuid' ? 'abc123...' : idFormat === 'timestamp' ? '1640995200' : 'CUSTOM';
      
      case 'custom-folder':
        return component.config?.name || 'custom';
      
      case 'bucket-name':
        return component.config?.name || 'bucket';
      
      case 'storage-path':
        return component.config?.path || 'path';
      
      default:
        return component.label;
    }
  };

  const renderConfigInputs = () => {
    switch(component.type) {
      case 'custom-folder':
        return (
          <div className="config-input">
            <label>Folder Name</label>
            <input
              type="text"
              value={config.name || ''}
              onChange={(e) => handleConfigChange('name', e.target.value)}
              placeholder="Enter folder name"
            />
          </div>
        );
      
      case 'bucket-name':
        return (
          <div className="config-input">
            <label>Bucket Name</label>
            <input
              type="text"
              value={config.name || ''}
              onChange={(e) => handleConfigChange('name', e.target.value)}
              placeholder="Enter bucket name"
            />
          </div>
        );
      
      case 'storage-path':
        return (
          <div className="config-input">
            <label>Storage Path</label>
            <input
              type="text"
              value={config.path || ''}
              onChange={(e) => handleConfigChange('path', e.target.value)}
              placeholder="Enter storage path"
            />
          </div>
        );
      
      case 'separator':
        return (
          <div className="config-form">
            <div className="config-field">
              <label>Separator Type:</label>
              <select
                value={config.type || 'slash'}
                onChange={(e) => handleConfigChange('type', e.target.value)}
              >
                <option value="slash">Slash (/)</option>
                <option value="hyphen">Hyphen (-)</option>
                <option value="underscore">Underscore (_)</option>
                <option value="dot">Dot (.)</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            {config.type === 'custom' && (
              <div className="config-field">
                <label>Custom Character:</label>
                <input
                  type="text"
                  maxLength="3"
                  value={config.customChar || ''}
                  onChange={(e) => handleConfigChange('customChar', e.target.value)}
                  placeholder="Enter custom character"
                />
              </div>
            )}
          </div>
        );
      
      case 'auto-increment':
        return (
          <div className="config-form">
            <div className="config-field">
              <label>Padding (digits):</label>
              <input
                type="number"
                min="1"
                max="10"
                value={config.padding || 4}
                onChange={(e) => handleConfigChange('padding', parseInt(e.target.value))}
              />
            </div>
            <div className="config-field">
              <label>Start from:</label>
              <input
                type="number"
                min="0"
                value={config.startFrom || 1}
                onChange={(e) => handleConfigChange('startFrom', parseInt(e.target.value))}
              />
            </div>
            <div className="config-field">
              <label>Prefix:</label>
              <input
                type="text"
                value={config.prefix || ''}
                onChange={(e) => handleConfigChange('prefix', e.target.value)}
                placeholder="Optional prefix"
              />
            </div>
            <div className="config-field">
              <label>Suffix:</label>
              <input
                type="text"
                value={config.suffix || ''}
                onChange={(e) => handleConfigChange('suffix', e.target.value)}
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
                value={config.format || 'YYYY'}
                onChange={(e) => handleConfigChange('format', e.target.value)}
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
                value={config.format || 'MM'}
                onChange={(e) => handleConfigChange('format', e.target.value)}
              >
                <option value="MM">MM (e.g., 07)</option>
                <option value="MMM">MMM (e.g., Jul)</option>
                <option value="full">Full (e.g., July)</option>
              </select>
            </div>
          </div>
        );
      
      case 'day':
        return (
          <div className="config-form">
            <div className="config-field">
              <label>Format:</label>
              <select
                value={config.format || 'DD'}
                onChange={(e) => handleConfigChange('format', e.target.value)}
              >
                <option value="D">D (e.g., 8)</option>
                <option value="DD">DD (e.g., 08)</option>
              </select>
            </div>
          </div>
        );
      
      case 'revision-number':
        return (
          <div className="config-form">
            <div className="config-field">
              <label>Format:</label>
              <select
                value={config.format || 'numeric'}
                onChange={(e) => handleConfigChange('format', e.target.value)}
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
                value={config.startFrom || 1}
                onChange={(e) => handleConfigChange('startFrom', parseInt(e.target.value))}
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
                value={config.format || 'uuid'}
                onChange={(e) => handleConfigChange('format', e.target.value)}
              >
                <option value="uuid">UUID</option>
                <option value="timestamp">Timestamp</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            {config.format === 'custom' && (
              <div className="config-field">
                <label>Custom Pattern:</label>
                <input
                  type="text"
                  value={config.customPattern || ''}
                  onChange={(e) => handleConfigChange('customPattern', e.target.value)}
                  placeholder="e.g., DOC-{timestamp}-{random}"
                />
              </div>
            )}
          </div>
        );
      
      default:
        return null;
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`path-component ${isDragging ? 'dragging' : ''}`}
    >
      <div className="component-header" {...attributes} {...listeners}>
        <div className="component-info">
          <div className="component-icon">{getComponentIcon()}</div>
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
            className="remove-component"
            onClick={() => onRemove(component.id)}
            title="Remove component"
          >
            ❌
          </button>
        </div>
      </div>
      
      {showConfig && (
        <div className="component-config">
          {renderConfigInputs()}
          <div className="config-actions">
            <button 
              className="save-config-btn" 
              onClick={() => setShowConfig(false)}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PathComponent;
