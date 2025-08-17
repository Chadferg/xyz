/**
 * Page Management Component
 * Integrated with Accordion Template Management for unified site administration
 */

import React, { useState, useEffect } from 'react';
import './02050-page-management.css';
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import sectorConfig from "@common/js/config/00200-sector-config.js"; // Import sectorConfig

const PageManagement = () => {
  const [pages, setPages] = useState([]);
  const [organizations, setOrganizations] = useState([]);
  const [sectors, setSectors] = useState([]); // State for sectors
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrganization, setSelectedOrganization] = useState('all');
  const [selectedSector, setSelectedSector] = useState('all'); // State for sector filter
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingPage, setEditingPage] = useState(null);
  const [saveStatus, setSaveStatus] = useState('');

  // Form state for creating/editing pages
  const [formData, setFormData] = useState({
    page_number: '',
    name: '',
    description: '',
    organisation_ids: [], // Changed to array for multiple organizations
    sector_id: '' // This field is for sector assignment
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
        loadOrganizations(),
        loadSectors() // Load sectors
      ]);
    } catch (err) {
      setError('Failed to load data: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadPages = async () => {
    try {
      const response = await fetch('/api/pages'); // Using new pages API
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      
      // Map API fields to component expected fields
      const mappedData = Array.isArray(data) ? data.map(page => ({
        ...page,
        page_number: page.page_number || page.page_prefix || '',
        name: page.name || page.page_name || '',
        description: page.description || page.page_slug || '',
        organisation_ids: page.organisation_ids || (page.organisation_id ? [page.organisation_id] : [])
      })) : [];
      
      setPages(mappedData);
    } catch (err) {
      console.error('Error loading pages:', err);
      setError('Failed to load pages. Please check API status.'); // Set error state
      throw err;
    }
  };

  const loadOrganizations = async () => {
    try {
      const response = await fetch('/api/organizations'); // Using placeholder API
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      // Handle both array format and {data: [...]} format
      const data = Array.isArray(result) ? result : (result.data || []);
      if (Array.isArray(data)) {
        setOrganizations(data);
      } else {
        console.warn('Unexpected data format for organizations:', result);
        setOrganizations([]); // Ensure organizations is an array
      }
    } catch (err) {
      console.error('Error loading organizations:', err);
      setError('Failed to load organizations. Please check API status.'); // Set error state
      // Don't throw here as organizations are optional for some operations
    }
  };

  const loadSectors = async () => {
    try {
      // Use sectorConfig to get sectors
      await sectorConfig.initialize(); // Ensure sectorConfig is initialized
      const allSectors = sectorConfig.getAllSectors();
      console.log('[PageManagement] Loaded sectors:', allSectors);
      setSectors(allSectors);
    } catch (err) {
      console.error('Error loading sectors:', err);
      setError('Failed to load sectors. Please check API status.'); // Set error state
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
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const newPage = await response.json();
      setPages(prev => [...prev, newPage]);
      setShowCreateForm(false);
      setFormData({ page_number: '', name: '', description: '', organisation_ids: [], sector_id: '' }); // Reset form including sector_id
      setSaveStatus('success');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (err) {
      console.error('Error creating page:', err);
      setError('Error creating page: ' + err.message); // Set error state
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  const handleUpdatePage = async (e) => {
    e.preventDefault();
    if (!editingPage) return;

    setSaveStatus('saving');

    try {
      const response = await fetch(`/api/pages/${editingPage.id}`, { // Assuming API supports PUT with ID
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      const updatedPage = await response.json();
      setPages(prev => prev.map(page => 
        page.id === editingPage.id ? updatedPage : page
      ));
      setEditingPage(null);
      setShowCreateForm(false); // Close form after update
      setFormData({ page_number: '', name: '', description: '', organisation_ids: [], sector_id: '' }); // Reset form including sector_id
      setSaveStatus('success');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (err) {
      console.error('Error updating page:', err);
      setError('Error updating page: ' + err.message); // Set error state
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  const handleDeletePage = async (pageId) => {
    if (!confirm('Are you sure you want to delete this page?')) return;

    setSaveStatus('saving');

    try {
      const response = await fetch(`/api/pages/${pageId}`, { // Assuming API supports DELETE with ID
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      setPages(prev => prev.filter(page => page.id !== pageId));
      setSaveStatus('success');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (err) {
      console.error('Error deleting page:', err);
      setError('Error deleting page: ' + err.message); // Set error state
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  const startEdit = (page) => {
    setEditingPage(page);
    // Handle both single organization and multiple organizations
    let orgIds = [];
    if (page.organisation_id) {
      // Single organization
      orgIds = [page.organisation_id];
    } else if (page.organisation_ids && Array.isArray(page.organisation_ids)) {
      // Multiple organizations
      orgIds = page.organisation_ids;
    }
    
    setFormData({
      page_number: page.page_number || page.page_prefix || '',
      name: page.name || page.page_name || '',
      description: page.description || page.page_slug || '',
      organisation_ids: orgIds,
      sector_id: page.sector_id || '' // Ensure sector_id is set for editing
    });
    setShowCreateForm(true);
  };

  const cancelEdit = () => {
    setEditingPage(null);
    setShowCreateForm(false);
    setFormData({ page_number: '', name: '', description: '', organisation_ids: [], sector_id: '' }); // Reset form including sector_id
  };

  // Filter pages by selected organization and sector
  const filteredPages = pages.filter(page => {
    // Handle organization filtering for multiple organizations
    const orgMatch = selectedOrganization === 'all' || 
      (page.organisation_ids && Array.isArray(page.organisation_ids) 
        ? page.organisation_ids.includes(selectedOrganization)
        : page.organisation_id?.toString() === selectedOrganization);
    
    const sectorMatch = selectedSector === 'all' || page.sector_id?.toString() === selectedSector;
    console.log(`[PageManagement] Filtering page ${page.name}: orgMatch=${orgMatch}, sectorMatch=${sectorMatch}, selectedOrg=${selectedOrganization}, pageOrgIds=`, page.organisation_ids);
    return orgMatch && sectorMatch;
  });

  // Get organization name by ID
  const getOrganizationName = (orgId) => {
    if (!organizations || organizations.length === 0) return `Organization ${orgId}`;
    const org = organizations.find(o => o.id === orgId || o.id?.toString() === orgId?.toString());
    return org ? org.name : `Organization ${orgId}`;
  };

  // Get sector name by ID
  const getSectorName = (sectorId) => {
    if (!sectors || sectors.length === 0) return `Sector ${sectorId}`;
    const sector = sectors.find(s => s.sector_id === sectorId);
    return sector ? sector.sector_name : `Sector ${sectorId}`;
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
        <p>Manage pages that accordion templates reference. Create, edit, and organize pages for different organizations and sectors.</p>
        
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
              <option key={org.id} value={org.id}> {/* Use org.id for value */}
                {org.name}
              </option>
            ))}
          </select>
        </div>
        
        <div className="filter-controls">
          <label htmlFor="sector-filter">Filter by Sector:</label>
          <select 
            id="sector-filter"
            value={selectedSector} 
            onChange={(e) => setSelectedSector(e.target.value)}
          >
            <option value="all">All Sectors</option>
            {sectors.map(sector => (
              <option key={sector.sector_id} value={sector.sector_id}>
                {sector.sector_name}
              </option>
            ))}
          </select>
        </div>

        <button 
          className="create-page-btn"
          onClick={() => {
            setEditingPage(null); // Ensure we are in create mode
            setFormData({ page_number: '', name: '', description: '', organisation_ids: [], sector_id: '' }); // Reset form including sector_id
            setShowCreateForm(true);
          }}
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
                <label htmlFor="organisation_ids">Organizations:</label>
                <div className="checkbox-group">
                  {organizations.map(org => (
                    <div key={org.id} className="checkbox-item">
                      <input
                        type="checkbox"
                        id={`org-${org.id}`}
                        value={org.id}
                        checked={formData.organisation_ids.includes(org.id)}
                        onChange={(e) => {
                          const orgId = e.target.value;
                          setFormData(prev => {
                            if (e.target.checked) {
                              return {
                                ...prev,
                                organisation_ids: [...prev.organisation_ids, orgId]
                              };
                            } else {
                              return {
                                ...prev,
                                organisation_ids: prev.organisation_ids.filter(id => id !== orgId)
                              };
                            }
                          });
                        }}
                      />
                      <label htmlFor={`org-${org.id}`}>{org.name}</label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sector Selection Dropdown */}
              <div className="form-group">
                <label htmlFor="sector_id">Sector:</label>
                <select
                  id="sector_id"
                  value={formData.sector_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, sector_id: e.target.value }))}
                  required
                >
                  <option value="">Select Sector</option>
                  {sectors.map(sector => (
                    <option key={sector.sector_id} value={sector.sector_id}>
                      {sector.sector_name}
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
          {selectedSector !== 'all' && (
            <span className="filter-indicator">
              - {getSectorName(selectedSector)}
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
            {selectedSector !== 'all' && (
              <p>Try selecting "All Sectors" or create a new page for this sector.</p>
            )}
          </div>
        ) : (
          <div className="pages-table">
            <div className="table-header">
              <div className="col-number">Number</div>
              <div className="col-name">Name</div>
              <div className="col-description">Description</div>
              <div className="col-organization">Organization</div>
              <div className="col-sector">Sector</div> {/* Added Sector column */}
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
                  {/* Handle both single organization and multiple organizations */}
                  {page.organisation_ids && Array.isArray(page.organisation_ids) ? (
                    page.organisation_ids.map(orgId => (
                      <div key={orgId}>{getOrganizationName(orgId)}</div>
                    ))
                  ) : (
                    getOrganizationName(page.organisation_id)
                  )}
                </div>
                <div className="col-sector"> {/* Display Sector Name */}
                  {getSectorName(page.sector_id)}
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
            <li>Assign pages to the correct organization and sector to ensure proper template functionality</li>
            <li>Check the "Accordion Templates" tab to see which pages are referenced by templates</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PageManagement;
