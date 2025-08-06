import React, { useState } from 'react';
import documentNumberingService from '../../../../../services/documentNumberingService.js';

const DocumentTypeManager = ({ documentTypes, onDocumentTypesChange }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingType, setEditingType] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
    category: '',
    isActive: true
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      description: '',
      category: '',
      isActive: true
    });
    setShowAddForm(false);
    setEditingType(null);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (editingType) {
        await documentNumberingService.updateDocumentType(editingType.id, formData);
      } else {
        await documentNumberingService.createDocumentType(formData);
      }
      
      await onDocumentTypesChange();
      resetForm();
    } catch (err) {
      setError(err.message || 'Failed to save document type');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (docType) => {
    setFormData({
      name: docType.name,
      code: docType.code,
      description: docType.description || '',
      category: docType.category || '',
      isActive: docType.isActive !== false
    });
    setEditingType(docType);
    setShowAddForm(true);
  };

  const handleDelete = async (docType) => {
    if (!confirm(`Are you sure you want to delete "${docType.name}"? This action cannot be undone.`)) {
      return;
    }

    setLoading(true);
    try {
      await documentNumberingService.deleteDocumentType(docType.id);
      await onDocumentTypesChange();
    } catch (err) {
      setError(err.message || 'Failed to delete document type');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (docType) => {
    setLoading(true);
    try {
      await documentNumberingService.updateDocumentType(docType.id, {
        ...docType,
        isActive: !docType.isActive
      });
      await onDocumentTypesChange();
    } catch (err) {
      setError(err.message || 'Failed to update document type');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="document-type-manager">
      <div className="manager-header">
        <h3>Document Type Management</h3>
        <p>Manage document types for your numbering patterns</p>
        <button 
          className="add-type-btn"
          onClick={() => setShowAddForm(true)}
          disabled={loading}
        >
          + Add Document Type
        </button>
      </div>

      {error && (
        <div className="error-message">
          <span className="error-icon">⚠️</span>
          {error}
          <button onClick={() => setError(null)} className="error-close">×</button>
        </div>
      )}

      {(showAddForm || editingType) && (
        <div className="add-form-overlay">
          <div className="add-form">
            <div className="form-header">
              <h4>{editingType ? 'Edit Document Type' : 'Add New Document Type'}</h4>
              <button className="close-form-btn" onClick={resetForm}>×</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="name">Name *</label>
                  <input
                    type="text"
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="e.g., Contract"
                    required
                  />
                </div>
                
                <div className="form-field">
                  <label htmlFor="code">Code *</label>
                  <input
                    type="text"
                    id="code"
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value.toUpperCase()})}
                    placeholder="e.g., CON"
                    maxLength="10"
                    required
                  />
                </div>
                
                <div className="form-field">
                  <label htmlFor="category">Category</label>
                  <select
                    id="category"
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                  >
                    <option value="">Select Category</option>
                    <option value="contracts">Contracts</option>
                    <option value="technical">Technical</option>
                    <option value="administrative">Administrative</option>
                    <option value="financial">Financial</option>
                    <option value="legal">Legal</option>
                    <option value="operational">Operational</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                
                <div className="form-field checkbox-field">
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
                    />
                    Active
                  </label>
                </div>
              </div>
              
              <div className="form-field">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Optional description of this document type"
                  rows="3"
                />
              </div>
              
              <div className="form-actions">
                <button type="submit" disabled={loading} className="save-btn">
                  {loading ? 'Saving...' : editingType ? 'Update' : 'Create'}
                </button>
                <button type="button" onClick={resetForm} className="cancel-btn">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="document-types-list">
        {documentTypes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📄</div>
            <h4>No Document Types</h4>
            <p>Create your first document type to start building numbering patterns</p>
          </div>
        ) : (
          <div className="types-grid">
            {documentTypes.map((docType) => (
              <div key={docType.id} className={`type-card ${!docType.isActive ? 'inactive' : ''}`}>
                <div className="card-header">
                  <div className="type-info">
                    <h4 className="type-name">{docType.name}</h4>
                    <span className="type-code">{docType.code}</span>
                  </div>
                  <div className="card-actions">
                    <button
                      className="edit-btn"
                      onClick={() => handleEdit(docType)}
                      title="Edit document type"
                    >
                      ✏️
                    </button>
                    <button
                      className="toggle-btn"
                      onClick={() => handleToggleActive(docType)}
                      title={docType.isActive ? 'Deactivate' : 'Activate'}
                    >
                      {docType.isActive ? '👁️' : '🚫'}
                    </button>
                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(docType)}
                      title="Delete document type"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                
                {docType.description && (
                  <div className="type-description">
                    <p>{docType.description}</p>
                  </div>
                )}
                
                <div className="type-metadata">
                  {docType.category && (
                    <span className="type-category">{docType.category}</span>
                  )}
                  <span className={`type-status ${docType.isActive ? 'active' : 'inactive'}`}>
                    {docType.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                
                {docType.createdAt && (
                  <div className="type-dates">
                    <small>Created: {new Date(docType.createdAt).toLocaleDateString()}</small>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      
      <div className="manager-footer">
        <div className="usage-stats">
          <div className="stat-item">
            <span className="stat-label">Total Types:</span>
            <span className="stat-value">{documentTypes.length}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Active:</span>
            <span className="stat-value">
              {documentTypes.filter(dt => dt.isActive !== false).length}
            </span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Categories:</span>
            <span className="stat-value">
              {new Set(documentTypes.map(dt => dt.category).filter(Boolean)).size}
            </span>
          </div>
        </div>
        
        <div className="manager-tips">
          <h5>💡 Tips:</h5>
          <ul>
            <li>Use short, memorable codes (2-5 characters)</li>
            <li>Keep names descriptive but concise</li>
            <li>Group related types using categories</li>
            <li>Deactivate instead of deleting to preserve history</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DocumentTypeManager;
