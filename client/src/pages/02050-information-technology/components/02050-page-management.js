/**
 * Page Management Component
 * Integrated with Accordion Template Management for unified site administration
 */

import React, { useState, useEffect } from 'react';
import './02050-page-management.css';

const PageManagement = () => {
  const [pages, setPages] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrganization, setSelectedOrganization] = useState('all');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingPage, setEditingPage] = useState(null);
  const [saveStatus, setSaveStatus] = useState('');

  // Form state for creating/editing pages
  const [formData, setFormData] = useState({
    page_number: '',
    name: '',
    description: '',
    organisation_id: ''
  });

  // Load initial data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadPages(),
        loadOrganizations()
      ]);
    } catch (err) {
      setError('Failed to load data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadPages = async () => {
    try {
      const response = await fetch('/api/pages');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setPages(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error loading pages:', err);
      throw err;
    }
  };

  const loadOrganizations = async () => {
    try {
      const response = await fetch('/api/accordion-sections/organizations');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      if (data.success && Array.isArray(data.organizations)) {
        setOrganizations(data.organizations);
      }
    } catch (err) {
      console.error('Error loading organizations:', err);
      // Don't throw here as organizations are optional
    }
  };

  const handleCreatePage = async (e) => {
    e.preventDefault();
    setSaveStatus('saving');

    try {
      const response = await fetch('/api/pages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const newPage = await response.json();
      setPages(prev => [...prev, newPage]);
      setShowCreateForm(false);
      setFormData({ page_number: '', name: '', description: '', organisation_id: '' });
      setSaveStatus('success');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (err) {
      console.error('Error creating page:', err);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  const handleUpdatePage = async (e) => {
    e.preventDefault();
    if (!editingPage) return;

    setSaveStatus('saving');

    try {
      const response = await fetch(`/api/pages/${editingPage.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const updatedPage = await response.json();
      setPages(prev => prev.map(page => 
        page.id === editingPage.id ? updatedPage : page
      ));
      setEditingPage(null);
      setFormData({ page_number: '', name: '', description: '', organisation_id: '' });
      setSaveStatus('success');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (err) {
      console.error('Error updating page:', err);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  const handleDeletePage = async (pageId) => {
    if (!confirm('Are you sure you want to delete this page?')) return;

    setSaveStatus('saving');

    try {
      const response = await fetch(`/api/pages/${pageId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      setPages(prev => prev.filter(page => page.id !== pageId));
      setSaveStatus('success');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (err) {
      console.error('Error deleting page:', err);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  const startEdit = (page) => {
    setEditingPage(page);
    setFormData({
      page_number: page.page_number || '',
      name: page.name || '',
      description: page.description || '',
      organisation_id: page.organisation_id || ''
    });
    setShowCreateForm(true);
  };

  const cancelEdit = () => {
    setEditingPage(null);
    setShowCreateForm(false);
    setFormData({ page_number: '', name: '', description: '', organisation_id: '' });
  };

  // Filter pages by selected organization
  const filteredPages = selectedOrganization === 'all' 
    ? pages 
    : pages.filter(page => page.organisation_id?.toString() === selectedOrganization);

  // Get organization name by ID
  const getOrganizationName = (orgId) => {
    const org = organizations.find(o => o.organization_id === orgId || o.organization_id?.toString() === orgId?.toString());
    return org ? org.organization_name : `Organization ${orgId}`;
  };

  if (loading) {
    return (
      <div className="page-management-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading page management...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-management-container">
      <div className="page-management-header">
        <h2>Page Management</h2>
        <p>Manage pages that accordion templates reference. Create, edit, and organize pages for different organizations.</p>
        
        {/* Save Status Indicator */}
        {saveStatus && (
          <div className={`save-status ${saveStatus}`}>
            {saveStatus === 'saving' && '💾 Saving...'}
            {saveStatus === 'success' && '✅ Changes saved successfully!'}
            {saveStatus === 'error' && '❌ Error saving changes. Please try again.'}
          </div>
        )}
      </div>

      {error && (
        <div className="error-message">
          <strong>Error:</strong> {error}
        </div>
      )}

      {/* Controls */}
      <div className="page-management-controls">
        <div className="filter-controls">
          <label htmlFor="org-filter">Filter by Organization:</label>
          <select 
            id="org-filter"
            value={selectedOrganization} 
            onChange={(e) => setSelectedOrganization(e.target.value)}
          >
            <option value="all">All Organizations</option>
            {organizations.map(org => (
              <option key={org.organization_id} value={org.organization_id}>
                {org.organization_name}
              </option>
            ))}
          </select>
        </div>

        <button 
          className="create-page-btn"
          onClick={() => setShowCreateForm(true)}
          disabled={showCreateForm}
        >
          + Create New Page
        </button>
      </div>

      {/* Create/Edit Form */}
      {showCreateForm && (
        <div className="page-form-container">
          <div className="page-form">
            <h3>{editingPage ? 'Edit Page' : 'Create New Page'}</h3>
            <form onSubmit={editingPage ? handleUpdatePage : handleCreatePage}>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="page_number">Page Number:</label>
                  <input
                    type="text"
                    id="page_number"
                    value={formData.page_number}
                    onChange={(e) => setFormData(prev => ({ ...prev, page_number: e.target.value }))}
                    placeholder="e.g., 0435, 2050"
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="name">Page Name:</label>
                  <input
                    type="text"
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., contracts-post-award"
                    required
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label htmlFor="description">Description:</label>
                <input
                  type="text"
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="e.g., Contracts Post-Award"
                />
              </div>

              <div className="form-group">
                <label htmlFor="organisation_id">Organization:</label>
                <select
                  id="organisation_id"
                  value={formData.organisation_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, organisation_id: e.target.value }))}
                  required
                >
                  <option value="">Select Organization</option>
                  {organizations.map(org => (
                    <option key={org.organization_id} value={org.organization_id}>
                      {org.organization_name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-actions">
                <button type="submit" className="save-btn">
                  {editingPage ? 'Update Page' : 'Create Page'}
                </button>
                <button type="button" className="cancel-btn" onClick={cancelEdit}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pages Table */}
      <div className="pages-table-container">
        <h3>
          Pages 
          {selectedOrganization !== 'all' && (
            <span className="filter-indicator">
              - {getOrganizationName(selectedOrganization)}
            </span>
          )}
          <span className="count">({filteredPages.length})</span>
        </h3>

        {filteredPages.length === 0 ? (
          <div className="no-pages">
            <p>No pages found.</p>
            {selectedOrganization !== 'all' && (
              <p>Try selecting "All Organizations" or create a new page for this organization.</p>
            )}
          </div>
        ) : (
          <div className="pages-table">
            <div className="table-header">
              <div className="col-number">Number</div>
              <div className="col-name">Name</div>
              <div className="col-description">Description</div>
              <div className="col-organization">Organization</div>
              <div className="col-actions">Actions</div>
            </div>
            
            {filteredPages.map(page => (
              <div key={page.id || `${page.page_number}-${page.name}`} className="table-row">
                <div className="col-number">{page.page_number}</div>
                <div className="col-name">
                  <code>{page.name}</code>
                </div>
                <div className="col-description">{page.description}</div>
                <div className="col-organization">
                  {getOrganizationName(page.organisation_id)}
                </div>
                <div className="col-actions">
                  <button 
                    className="edit-btn"
                    onClick={() => startEdit(page)}
                    title="Edit page"
                  >
                    ✏️
                  </button>
                  <button 
                    className="delete-btn"
                    onClick={() => handleDeletePage(page.id)}
                    title="Delete page"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Integration Info */}
      <div className="integration-info">
        <h3>🔗 Template Integration</h3>
        <p>
          Pages created here can be referenced by accordion templates. When you assign templates to organizations,
          ensure the referenced pages exist for that organization to avoid broken links.
        </p>
        <div className="integration-tips">
          <h4>Tips:</h4>
          <ul>
            <li>Use consistent page numbering (e.g., 0435, 2050) that matches your accordion sections</li>
            <li>Page names should be URL-friendly (lowercase, hyphens instead of spaces)</li>
            <li>Assign pages to the correct organization to ensure proper template functionality</li>
            <li>Check the "Accordion Templates" tab to see which pages are referenced by templates</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PageManagement;
