/**
 * Collaboration Management Component
 * Allows administrators to manage organization collaborations for accordion sharing
 * Accessible via IT section under Developer settings
 */

import React, { useState, useEffect } from 'react';
import './02050-collaboration-management.css';
import databaseContextManager from '@common/js/database/DatabaseContextManager.js';

const CollaborationManagement = () => {
  const [organizations, setOrganizations] = useState([]);
  const [collaborations, setCollaborations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saveStatus, setSaveStatus] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingCollaboration, setEditingCollaboration] = useState(null);

  // Form state for creating/editing collaborations
  const [formData, setFormData] = useState({
    primary_organization_id: '',
    collaborating_organization_id: '',
    shared_sections: [],
    agent_sharing_permissions: [],
    page_precedence: 'host'
  });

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

      // Load accordion sections with sub-sections
      // Use a default organization ID for now - in a real app this would come from user context
      const defaultOrgId = '90cd635a-380f-4586-a3b7-a09103b6df94'; // Organizations - EPCM
      const sectionsResponse = await fetch('/api/accordion-sections', {
        headers: {
          'X-Organization-Id': defaultOrgId
        }
      });
      if (!sectionsResponse.ok) throw new Error('Failed to load accordion sections');
      const sectionsData = await sectionsResponse.json();
      
      // Transform sections data to include both main sections and sub-sections
      const sectionsList = [];
      if (sectionsData.sections && Array.isArray(sectionsData.sections)) {
        sectionsData.sections.forEach(section => {
          // Add main section
          sectionsList.push({
            id: section.id.replace('accordion-button-', ''),
            name: section.title,
            type: 'main'
          });
          
          // Add sub-sections
          if (section.subsections && typeof section.subsections === 'object') {
            Object.values(section.subsections).forEach(subsection => {
              sectionsList.push({
                id: subsection.id.replace('subsection-', ''),
                name: `${section.title} > ${subsection.title}`,
                type: 'sub',
                parentId: section.id.replace('accordion-button-', '')
              });
            });
          }
        });
      }
      setAvailableSections(sectionsList);

      // Load current collaborations from backend
      const collaborationsResponse = await fetch('/api/accordion-sections/collaborations', {
        headers: {
          'X-Organization-Id': defaultOrgId
        }
      });
      if (!collaborationsResponse.ok) throw new Error('Failed to load collaborations');
      const collaborationsData = await collaborationsResponse.json();
      setCollaborations(collaborationsData.collaborations || []);

    } catch (err) {
      console.error('Error loading collaboration management data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCollaboration = async (e) => {
    e.preventDefault();
    setSaveStatus('saving');

    try {
      const response = await fetch('/api/accordion-sections/collaborations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error('Failed to create collaboration');

      const result = await response.json();
      
      setCollaborations(prev => [...prev, result.collaboration]);
      setShowCreateForm(false);
      setFormData({
        primary_organization_id: '',
        collaborating_organization_id: '',
        shared_sections: [],
        agent_sharing_permissions: []
      });
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (err) {
      console.error('Error creating collaboration:', err);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  const handleUpdateCollaboration = async (e) => {
    e.preventDefault();
    if (!editingCollaboration) return;

    setSaveStatus('saving');

    try {
      const response = await fetch(`/api/accordion-sections/collaborations/${editingCollaboration.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error('Failed to update collaboration');

      const result = await response.json();
      
      const updatedCollaborations = collaborations.map(collab => 
        collab.id === editingCollaboration.id ? result.collaboration : collab
      );
      
      setCollaborations(updatedCollaborations);
      setEditingCollaboration(null);
      setFormData({
        primary_organization_id: '',
        collaborating_organization_id: '',
        shared_sections: [],
        agent_sharing_permissions: []
      });
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (err) {
      console.error('Error updating collaboration:', err);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  const handleDeleteCollaboration = async (collaborationId) => {
    if (!confirm('Are you sure you want to delete this collaboration?')) return;

    setSaveStatus('saving');

    try {
      const response = await fetch(`/api/accordion-sections/collaborations/${collaborationId}`, {
        method: 'DELETE'
      });

      if (!response.ok) throw new Error('Failed to delete collaboration');

      setCollaborations(prev => prev.filter(collab => collab.id !== collaborationId));
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (err) {
      console.error('Error deleting collaboration:', err);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  const startEdit = (collaboration) => {
    setEditingCollaboration(collaboration);
    setFormData({
      primary_organization_id: collaboration.primary_organization_id,
      collaborating_organization_id: collaboration.collaborating_organization_id,
      shared_sections: collaboration.shared_sections || [],
      agent_sharing_permissions: collaboration.agent_sharing_permissions || [],
      page_precedence: collaboration.page_precedence || 'host'
    });
    setShowCreateForm(true);
  };

  const cancelEdit = () => {
    setEditingCollaboration(null);
    setShowCreateForm(false);
    setFormData({
      primary_organization_id: '',
      collaborating_organization_id: '',
      shared_sections: [],
      agent_sharing_permissions: [],
      page_precedence: 'host'
    });
  };

  const getOrganizationName = (orgId) => {
    const org = organizations.find(o => o.organization_id === orgId);
    return org ? org.organization_name : orgId;
  };

  const handleSectionToggle = (sectionId) => {
    setFormData(prev => {
      const sharedSections = [...prev.shared_sections];
      const index = sharedSections.indexOf(sectionId);
      
      if (index >= 0) {
        sharedSections.splice(index, 1);
      } else {
        sharedSections.push(sectionId);
      }
      
      return { ...prev, shared_sections: sharedSections };
    });
  };

  const handleAgentToggle = (agentId) => {
    setFormData(prev => {
      const agentPermissions = [...prev.agent_sharing_permissions];
      const index = agentPermissions.indexOf(agentId);
      
      if (index >= 0) {
        agentPermissions.splice(index, 1);
      } else {
        agentPermissions.push(agentId);
      }
      
      return { ...prev, agent_sharing_permissions: agentPermissions };
    });
  };

  // Available sections for sharing (will be populated from API)
  const [availableSections, setAvailableSections] = useState([]);

  // Available agents for sharing (mock data)
  const availableAgents = [
    { id: 'construction-agent', name: 'Construction Management Agent' },
    { id: 'design-agent', name: 'Design Coordination Agent' },
    { id: 'safety-agent', name: 'Safety Compliance Agent' },
    { id: 'procurement-agent', name: 'Procurement Optimization Agent' },
    { id: 'quality-agent', name: 'Quality Assurance Agent' }
  ];

  if (loading) {
    return (
      <div className="collaboration-management">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading collaboration management...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="collaboration-management">
        <div className="error-container">
          <h3>Error Loading Collaboration Management</h3>
          <p>{error}</p>
          <button onClick={loadData} className="btn btn-primary">
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="collaboration-management">
      <div className="header-section">
        <h2>Organization Collaboration Management</h2>
        <p className="description">
          Manage collaborations between organizations to enable cross-organizational accordion sharing.
          Specialists can bring their agents to EPCM org accordion hierarchy while retaining ownership.
        </p>
        {saveStatus && (
          <div className={`save-status ${saveStatus}`}>
            {saveStatus === 'saving' && 'Saving...'}
            {saveStatus === 'saved' && '✅ Changes saved successfully'}
            {saveStatus === 'error' && '❌ Error saving changes'}
          </div>
        )}
      </div>

      <div className="collaborations-section">
        <div className="section-header">
          <h3>Active Collaborations</h3>
          <button 
            className="btn btn-primary"
            onClick={() => setShowCreateForm(true)}
          >
            + Create New Collaboration
          </button>
        </div>

        {showCreateForm && (
          <div className="collaboration-form-container">
            <div className="collaboration-form">
              <h3>{editingCollaboration ? 'Edit Collaboration' : 'Create New Collaboration'}</h3>
              <form onSubmit={editingCollaboration ? handleUpdateCollaboration : handleCreateCollaboration}>
                <div className="form-group">
                  <label htmlFor="primary_organization_id">Primary Organization:</label>
                  <select
                    id="primary_organization_id"
                    value={formData.primary_organization_id}
                    onChange={(e) => setFormData(prev => ({ ...prev, primary_organization_id: e.target.value }))}
                    required
                  >
                    <option value="">Select Primary Organization</option>
                    {organizations.map(org => (
                      <option key={org.organization_id} value={org.organization_id}>
                        {org.organization_name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="collaborating_organization_id">Collaborating Organization:</label>
                  <select
                    id="collaborating_organization_id"
                    value={formData.collaborating_organization_id}
                    onChange={(e) => setFormData(prev => ({ ...prev, collaborating_organization_id: e.target.value }))}
                    required
                  >
                    <option value="">Select Collaborating Organization</option>
                    {organizations
                      .filter(org => org.organization_id !== formData.primary_organization_id)
                      .map(org => (
                        <option key={org.organization_id} value={org.organization_id}>
                          {org.organization_name}
                        </option>
                      ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Shared Sections:</label>
                  <div className="checkbox-grid">
                    {availableSections.map(section => (
                      <div key={section.id} className="checkbox-item">
                        <input
                          type="checkbox"
                          id={`section-${section.id}`}
                          checked={formData.shared_sections.includes(section.id)}
                          onChange={() => handleSectionToggle(section.id)}
                        />
                        <label htmlFor={`section-${section.id}`}>{section.name}</label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label>Agent Sharing Permissions:</label>
                  <div className="checkbox-grid">
                    {availableAgents.map(agent => (
                      <div key={agent.id} className="checkbox-item">
                        <input
                          type="checkbox"
                          id={`agent-${agent.id}`}
                          checked={formData.agent_sharing_permissions.includes(agent.id)}
                          onChange={() => handleAgentToggle(agent.id)}
                        />
                        <label htmlFor={`agent-${agent.id}`}>{agent.name}</label>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="page_precedence">Page Precedence:</label>
                  <select
                    id="page_precedence"
                    value={formData.page_precedence}
                    onChange={(e) => setFormData(prev => ({ ...prev, page_precedence: e.target.value }))}
                    className="form-control"
                  >
                    <option value="host">Host Pages Take Precedence</option>
                    <option value="collaborator">Collaborator Pages Take Precedence</option>
                  </select>
                  <small className="form-text text-muted">
                    When both organizations have pages with the same numbering, which organization's pages should be displayed.
                  </small>
                </div>

                <div className="form-actions">
                  <button type="submit" className="btn btn-primary">
                    {editingCollaboration ? 'Update Collaboration' : 'Create Collaboration'}
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={cancelEdit}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        <div className="collaborations-table">
          <div className="table-header">
            <div className="col-primary">Primary Organization</div>
            <div className="col-collaborator">Collaborating Organization</div>
            <div className="col-sections">Shared Sections</div>
            <div className="col-agents">Shared Agents</div>
            <div className="col-actions">Actions</div>
          </div>
          
          {collaborations.length === 0 ? (
            <div className="no-collaborations">
              <p>No collaborations configured yet.</p>
            </div>
          ) : (
            collaborations.map(collab => (
              <div key={collab.id} className="table-row">
                <div className="col-primary">
                  <strong>{getOrganizationName(collab.primary_organization_id)}</strong>
                </div>
                <div className="col-collaborator">
                  {getOrganizationName(collab.collaborating_organization_id)}
                </div>
                <div className="col-sections">
                  <div className="sections-list">
                    {collab.shared_sections?.slice(0, 3).map(sectionId => {
                      const section = availableSections.find(s => s.id === sectionId);
                      return section ? (
                        <span key={sectionId} className="section-tag">
                          {section.name}
                        </span>
                      ) : null;
                    })}
                    {collab.shared_sections?.length > 3 && (
                      <span className="more-tag">
                        +{collab.shared_sections.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
                <div className="col-agents">
                  <div className="agents-list">
                    {collab.agent_sharing_permissions?.slice(0, 2).map(agentId => {
                      const agent = availableAgents.find(a => a.id === agentId);
                      return agent ? (
                        <span key={agentId} className="agent-tag">
                          {agent.name}
                        </span>
                      ) : null;
                    })}
                    {collab.agent_sharing_permissions?.length > 2 && (
                      <span className="more-tag">
                        +{collab.agent_sharing_permissions.length - 2} more
                      </span>
                    )}
                  </div>
                </div>
                <div className="col-actions">
                  <button
                    onClick={() => startEdit(collab)}
                    className="btn btn-outline-primary btn-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteCollaboration(collab.id)}
                    className="btn btn-outline-danger btn-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="collaboration-info">
        <h3>🔗 Collaboration Features</h3>
        <p>
          When organizations collaborate, specialists can bring their agents to the EPCM org accordion hierarchy 
          while retaining ownership of those agents. The specialists keep their own Admin pages, finance, etc. separate.
        </p>
        <div className="collaboration-tips">
          <h4>How It Works:</h4>
          <ul>
            <li>Specialists (architects, engineers) have their own accordion structures with their own agents</li>
            <li>When collaborating on an EPCM org, specialists bring their agents to that accordion hierarchy</li>
            <li>Specialists retain ownership of their agents and cannot compromise them by sharing</li>
            <li>Specialists keep their own Admin pages, finance, etc. separate</li>
            <li>Seamless use of their agents in the new accordion structure with access to EPCM-specific Supabase projects</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CollaborationManagement;
