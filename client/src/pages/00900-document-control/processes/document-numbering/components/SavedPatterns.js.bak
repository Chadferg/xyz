import React, { useState } from 'react';
import documentNumberingService from '../../../../../services/documentNumberingService.js';

const SavedPatterns = ({ patterns, onLoadPattern, onPatternsChange }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  const handleLoadPattern = async (pattern) => {
    try {
      await onLoadPattern(pattern.id);
    } catch (err) {
      setError('Failed to load pattern');
    }
  };

  const handleDeletePattern = async (pattern) => {
    if (!confirm(`Are you sure you want to delete the pattern "${pattern.name}"? This action cannot be undone.`)) {
      return;
    }

    setLoading(true);
    try {
      await documentNumberingService.deletePattern(pattern.id);
      await onPatternsChange();
    } catch (err) {
      setError('Failed to delete pattern');
    } finally {
      setLoading(false);
    }
  };

  const handleDuplicatePattern = async (pattern) => {
    const newName = prompt('Enter name for the duplicated pattern:', `${pattern.name} (Copy)`);
    if (!newName) return;

    setLoading(true);
    try {
      const duplicatedPattern = {
        ...pattern,
        name: newName,
        id: undefined, // Remove ID to create new pattern
        createdAt: undefined,
        updatedAt: undefined
      };
      
      await documentNumberingService.savePattern(duplicatedPattern);
      await onPatternsChange();
    } catch (err) {
      setError('Failed to duplicate pattern');
    } finally {
      setLoading(false);
    }
  };

  const handleExportPattern = (pattern) => {
    const exportData = {
      name: pattern.name,
      documentTypeId: pattern.documentTypeId,
      components: pattern.components,
      exportedAt: new Date().toISOString(),
      version: '1.0'
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${pattern.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_pattern.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportPattern = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setLoading(true);
    try {
      const text = await file.text();
      const importData = JSON.parse(text);
      
      // Validate import data
      if (!importData.name || !importData.components) {
        throw new Error('Invalid pattern file format');
      }

      // Ask for confirmation and new name if needed
      const newName = prompt('Enter name for the imported pattern:', importData.name);
      if (!newName) return;

      const patternToImport = {
        name: newName,
        documentTypeId: importData.documentTypeId,
        components: importData.components
      };

      await documentNumberingService.savePattern(patternToImport);
      await onPatternsChange();
    } catch (err) {
      setError('Failed to import pattern: ' + err.message);
    } finally {
      setLoading(false);
      event.target.value = ''; // Reset file input
    }
  };

  // Filter patterns based on search and category
  const filteredPatterns = patterns.filter(pattern => {
    const matchesSearch = pattern.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (pattern.description && pattern.description.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = !filterCategory || pattern.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  // Get unique categories for filter
  const categories = [...new Set(patterns.map(p => p.category).filter(Boolean))];

  const formatPatternPreview = (components) => {
    if (!components || components.length === 0) return 'No components';
    
    return components.map(comp => {
      if (comp.type === 'separator') {
        const separators = {
          hyphen: '-',
          underscore: '_',
          slash: '/',
          dot: '.',
          space: ' ',
          custom: comp.config?.customChar || '|'
        };
        return separators[comp.config?.type] || '-';
      }
      return `[${comp.type}]`;
    }).join('');
  };

  return (
    <div className="saved-patterns">
      <div className="patterns-header">
        <h3>Saved Patterns</h3>
        <p>Manage and reuse your document numbering patterns</p>
        
        <div className="patterns-actions">
          <div className="import-export">
            <input
              type="file"
              id="import-pattern"
              accept=".json"
              onChange={handleImportPattern}
              style={{ display: 'none' }}
            />
            <button
              className="import-btn"
              onClick={() => document.getElementById('import-pattern').click()}
              disabled={loading}
            >
              📥 Import Pattern
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <span className="error-icon">⚠️</span>
          {error}
          <button onClick={() => setError(null)} className="error-close">×</button>
        </div>
      )}

      <div className="patterns-filters">
        <div className="search-filter">
          <input
            type="text"
            placeholder="Search patterns..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        
        {categories.length > 0 && (
          <div className="category-filter">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="category-select"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="patterns-list">
        {filteredPatterns.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">💾</div>
            <h4>No Saved Patterns</h4>
            <p>
              {patterns.length === 0 
                ? 'Create and save your first pattern to see it here'
                : 'No patterns match your current filters'
              }
            </p>
          </div>
        ) : (
          <div className="patterns-grid">
            {filteredPatterns.map((pattern) => (
              <div key={pattern.id} className="pattern-card">
                <div className="card-header">
                  <div className="pattern-info">
                    <h4 className="pattern-name">{pattern.name}</h4>
                    {pattern.documentTypeName && (
                      <span className="pattern-doc-type">{pattern.documentTypeName}</span>
                    )}
                  </div>
                  <div className="card-actions">
                    <button
                      className="load-btn"
                      onClick={() => handleLoadPattern(pattern)}
                      title="Load this pattern"
                    >
                      📂
                    </button>
                    <button
                      className="duplicate-btn"
                      onClick={() => handleDuplicatePattern(pattern)}
                      title="Duplicate pattern"
                      disabled={loading}
                    >
                      📋
                    </button>
                    <button
                      className="export-btn"
                      onClick={() => handleExportPattern(pattern)}
                      title="Export pattern"
                    >
                      📤
                    </button>
                    <button
                      className="delete-btn"
                      onClick={() => handleDeletePattern(pattern)}
                      title="Delete pattern"
                      disabled={loading}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                
                <div className="pattern-preview">
                  <h5>Pattern Preview:</h5>
                  <code className="preview-code">
                    {formatPatternPreview(pattern.components)}
                  </code>
                </div>
                
                {pattern.description && (
                  <div className="pattern-description">
                    <p>{pattern.description}</p>
                  </div>
                )}
                
                <div className="pattern-metadata">
                  <div className="metadata-item">
                    <span className="metadata-label">Components:</span>
                    <span className="metadata-value">{pattern.components?.length || 0}</span>
                  </div>
                  {pattern.category && (
                    <div className="metadata-item">
                      <span className="metadata-label">Category:</span>
                      <span className="metadata-value">{pattern.category}</span>
                    </div>
                  )}
                  {pattern.createdAt && (
                    <div className="metadata-item">
                      <span className="metadata-label">Created:</span>
                      <span className="metadata-value">
                        {new Date(pattern.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                  {pattern.lastUsed && (
                    <div className="metadata-item">
                      <span className="metadata-label">Last Used:</span>
                      <span className="metadata-value">
                        {new Date(pattern.lastUsed).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
                
                {pattern.components && pattern.components.length > 0 && (
                  <div className="pattern-components">
                    <h6>Components:</h6>
                    <div className="components-list">
                      {pattern.components.map((comp, index) => (
                        <span key={index} className="component-tag">
                          {comp.type}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      
      {patterns.length > 0 && (
        <div className="patterns-footer">
          <div className="patterns-stats">
            <div className="stat-item">
              <span className="stat-label">Total Patterns:</span>
              <span className="stat-value">{patterns.length}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Filtered:</span>
              <span className="stat-value">{filteredPatterns.length}</span>
            </div>
            {categories.length > 0 && (
              <div className="stat-item">
                <span className="stat-label">Categories:</span>
                <span className="stat-value">{categories.length}</span>
              </div>
            )}
          </div>
          
          <div className="patterns-tips">
            <h5>💡 Tips:</h5>
            <ul>
              <li>Load patterns to quickly apply them to new document types</li>
              <li>Duplicate patterns to create variations</li>
              <li>Export patterns to share with other users or backup</li>
              <li>Use descriptive names to easily identify patterns later</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default SavedPatterns;
