/**
 * Accordion Template Management Component
 * Allows administrators to manage organization-to-template mappings
 * Accessible via IT section under Developer settings
 */

import React, { useState, useEffect } from 'react';
import './02050-accordion-template-management.css';

const AccordionTemplateManagement = () => {
  const [organizations, setOrganizations] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [templateMappings, setTemplateMappings] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOrganization, setSelectedOrganization] = useState(null);
  const [previewSections, setPreviewSections] = useState([]);
  const [showPreview, setShowPreview] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');

  // Available templates with descriptions
  const templateDefinitions = {
    'master': {
      name: 'Master Template (EPCM)',
      description: 'Complete accordion structure with all sections including Directors hierarchy, Design subsections, and full operational sections. Ideal for EPCM organizations.',
      sectionCount: '25+ sections',
      color: '#28a745'
    },
    'contractor': {
      name: 'Contractor Template',
      description: 'Construction-focused template with essential operational sections like Construction, Procurement, Safety, and Logistics.',
      sectionCount: '6 sections',
      color: '#fd7e14'
    },
    'judicial': {
      name: 'Judicial Template',
      description: 'Governance and ethics-focused template for judicial organizations with Ethics, Governance, and Document Control.',
      sectionCount: '4 sections',
      color: '#6f42c1'
    },
    'minimal': {
      name: 'Minimal Template',
      description: 'Basic template with essential sections only - Home and Document Control. Suitable for shared or simple organizations.',
      sectionCount: '2 sections',
      color: '#6c757d'
    }
  };

  // Load initial data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load organizations
      const orgsResponse = await fetch('/api/accordion-sections/organizations');
      if (!orgsResponse.ok) throw new Error('Failed to load organizations');
      const orgsData = await orgsResponse.json();
      setOrganizations(orgsData.organizations || []);

      // Load current template mappings
      const mappingsResponse = await fetch('/api/accordion-sections/template-mappings');
      if (!mappingsResponse.ok) throw new Error('Failed to load template mappings');
      const mappingsData = await mappingsResponse.json();
      setTemplateMappings(mappingsData.mappings || {});

      // Set available templates
      setTemplates(Object.keys(templateDefinitions));

    } catch (err) {
      console.error('Error loading accordion template management data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTemplateChange = async (organizationId, templateName) => {
    try {
      setSaveStatus('saving');
      
      const response = await fetch('/api/accordion-sections/template-mappings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          organization_id: organizationId,
          template_name: templateName
        })
      });

      if (!response.ok) throw new Error('Failed to save template mapping');

      // Update local state
      setTemplateMappings(prev => ({
        ...prev,
        [organizationId]: templateName
      }));

      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(''), 2000);

    } catch (err) {
      console.error('Error saving template mapping:', err);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  const previewTemplate = async (organizationId, templateName) => {
    try {
      setSelectedOrganization(organizationId);
      setShowPreview(true);
      
      const response = await fetch(`/api/accordion-sections?organization_id=${organizationId}&template_preview=${templateName}`);
      if (!response.ok) throw new Error('Failed to load template preview');
      
      const data = await response.json();
      setPreviewSections(data.sections || []);
      
    } catch (err) {
      console.error('Error loading template preview:', err);
      setError('Failed to load template preview');
    }
  };

  const getOrganizationName = (orgId) => {
    const org = organizations.find(o => o.organization_id === orgId);
    return org ? org.organization_name : orgId;
  };

  const getCurrentTemplate = (orgId) => {
    return templateMappings[orgId] || 'minimal';
  };

  if (loading) {
    return (
      <div className="accordion-template-management">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading accordion template management...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="accordion-template-management">
        <div className="error-container">
          <h3>Error Loading Template Management</h3>
          <p>{error}</p>
          <button onClick={loadData} className="btn btn-primary">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="accordion-template-management">
      <div className="header-section">
        <h2>Accordion Template Management</h2>
        <p className="description">
          Manage accordion templates for different organizations. Each organization can be assigned 
          a specific template that determines which sections appear in their accordion menu.
        </p>
        {saveStatus && (
          <div className={`save-status ${saveStatus}`}>
            {saveStatus === 'saving' && 'Saving...'}
            {saveStatus === 'saved' && '✅ Changes saved successfully'}
            {saveStatus === 'error' && '❌ Error saving changes'}
          </div>
        )}
      </div>

      <div className="templates-overview">
        <h3>Available Templates</h3>
        <div className="template-cards">
          {Object.entries(templateDefinitions).map(([key, template]) => (
            <div key={key} className="template-card" style={{ borderColor: template.color }}>
              <div className="template-header" style={{ backgroundColor: template.color }}>
                <h4>{template.name}</h4>
                <span className="section-count">{template.sectionCount}</span>
              </div>
              <p className="template-description">{template.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="organizations-section">
        <h3>Organization Template Assignments</h3>
        <div className="organizations-table">
          <div className="table-header">
            <div className="col-organization">Organization</div>
            <div className="col-current">Current Template</div>
            <div className="col-template">Assign Template</div>
            <div className="col-actions">Actions</div>
          </div>
          
          {organizations.map(org => (
            <div key={org.organization_id} className="table-row">
              <div className="col-organization">
                <div className="org-info">
                  <strong>{org.organization_name}</strong>
                  <small>{org.organization_id}</small>
                </div>
              </div>
              
              <div className="col-current">
                <span className={`current-template template-${getCurrentTemplate(org.organization_id)}`}>
                  {templateDefinitions[getCurrentTemplate(org.organization_id)]?.name || 'Unknown'}
                </span>
              </div>
              
              <div className="col-template">
                <select
                  value={getCurrentTemplate(org.organization_id)}
                  onChange={(e) => handleTemplateChange(org.organization_id, e.target.value)}
                  className="template-select"
                >
                  {templates.map(templateKey => (
                    <option key={templateKey} value={templateKey}>
                      {templateDefinitions[templateKey]?.name || templateKey}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="col-actions">
                <button
                  onClick={() => previewTemplate(org.organization_id, getCurrentTemplate(org.organization_id))}
                  className="btn btn-outline-primary btn-sm"
                >
                  Preview
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Template Preview Modal */}
      {showPreview && (
        <div className="preview-modal-overlay" onClick={() => setShowPreview(false)}>
          <div className="preview-modal" onClick={(e) => e.stopPropagation()}>
            <div className="preview-header">
              <h3>Template Preview</h3>
              <p>Organization: {getOrganizationName(selectedOrganization)}</p>
              <button 
                className="close-button"
                onClick={() => setShowPreview(false)}
              >
                ×
              </button>
            </div>
            
            <div className="preview-content">
              <div className="sections-list">
                {previewSections.map((section, index) => (
                  <div key={section.id} className="preview-section">
                    <div className="section-header">
                      <span className="section-number">{index + 1}</span>
                      <strong>{section.title}</strong>
                      <span className="section-links-count">
                        {section.links?.length || 0} links
                      </span>
                    </div>
                    
                    {section.subsections && Object.keys(section.subsections).length > 0 && (
                      <div className="subsections">
                        {Object.values(section.subsections).map(subsection => (
                          <div key={subsection.id} className="preview-subsection">
                            <span className="subsection-title">{subsection.title}</span>
                            <span className="subsection-links">
                              {subsection.links?.length || 0} links
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="preview-footer">
              <p>Total Sections: {previewSections.length}</p>
              <button 
                className="btn btn-secondary"
                onClick={() => setShowPreview(false)}
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccordionTemplateManagement;
