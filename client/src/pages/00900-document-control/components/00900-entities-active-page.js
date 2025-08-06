import React, { useState, useEffect } from 'react';
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

const EntitiesActivePage = () => {
  const [supabaseClient, setSupabaseClient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');

  // Active entity states
  const [activeCompany, setActiveCompany] = useState('');
  const [activeOrganisation, setActiveOrganisation] = useState('');
  const [activeProject, setActiveProject] = useState('');
  const [activeProjectPhase, setActiveProjectPhase] = useState('');

  // Dropdown options
  const [companyOptions, setCompanyOptions] = useState([]);
  const [organisationOptions, setOrganisationOptions] = useState([]);
  const [projectOptions, setProjectOptions] = useState([]);
  const [projectPhaseOptions, setProjectPhaseOptions] = useState([]);

  // Initialize Supabase
  useEffect(() => {
    const initializeClient = async () => {
      try {
        const client = await supabaseClientModule.getSupabase();
        if (client && typeof client.from === "function") {
          setSupabaseClient(client);
        }
      } catch (error) {
        console.error("[EntitiesActivePage] Error initializing Supabase client:", error);
      }
    };
    initializeClient();
  }, []);

  // Load dropdown options and active settings
  useEffect(() => {
    if (!supabaseClient) return;

    const loadData = async () => {
      try {
        setLoading(true);

        // Fetch dropdown options
        const [companiesRes, organizationsRes, projectsRes, projectPhasesRes] = await Promise.all([
          supabaseClient.from("companies").select("id, name").order('name'),
          supabaseClient.from("organizations").select("id, name").order('name'),
          supabaseClient.from("projects").select("id, name").order('name'),
          supabaseClient.from("project_phases").select("id, name").order('name')
        ]);

        if (companiesRes.data) {
          setCompanyOptions(companiesRes.data);
        }
        if (organizationsRes.data) {
          setOrganisationOptions(organizationsRes.data);
        }
        if (projectsRes.data) {
          setProjectOptions(projectsRes.data);
        }
        if (projectPhasesRes.data) {
          setProjectPhaseOptions(projectPhasesRes.data);
        }

        // Load active settings from Supabase
        const userResponse = await supabaseClient.auth.getUser();
        let userId = null;
        
        if (userResponse.data.user && userResponse.data.user.id) {
          // User is authenticated, use their actual ID
          userId = userResponse.data.user.id;
        } else {
          // No authenticated user, use NULL for development
          userId = null;
        }

          const { data: savedSettings, error: loadError } = await supabaseClient
            .from('active_entities')
            .select('company_id, organisation_id, project_id, project_phase_id')
            .eq('user_id', userId)
            .single();

        if (savedSettings && !loadError) {
          setActiveCompany(savedSettings.company_id || '');
          setActiveOrganisation(savedSettings.organisation_id || '');
          setActiveProject(savedSettings.project_id || '');
          setActiveProjectPhase(savedSettings.project_phase_id || '');
        }

      } catch (error) {
        console.error("[EntitiesActivePage] Error loading data:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [supabaseClient]);

  // Save active settings
  const handleSave = async () => {
    setSaving(true);
    try {
      const settings = {
        company: activeCompany,
        organisation: activeOrganisation,
        project: activeProject,
        projectPhase: activeProjectPhase,
        updatedAt: new Date().toISOString()
      };

      // Save to localStorage as primary storage method for now
      localStorage.setItem('activeEntitySettings', JSON.stringify(settings));
      
      // Attempt to save to Supabase
      try {
        const userResponse = await supabaseClient.auth.getUser();
        let userId = null;
        
        if (userResponse.data.user && userResponse.data.user.id) {
          // User is authenticated, use their actual ID
          userId = userResponse.data.user.id;
        } else {
          // No authenticated user, use NULL for development
          userId = null;
        }

        const { error: saveError } = await supabaseClient
          .from('active_entities')
          .upsert({
            user_id: userId,
            company_id: activeCompany || null,
            organisation_id: activeOrganisation || null,
            project_id: activeProject || null,
            project_phase_id: activeProjectPhase || null
          }, {
            onConflict: 'user_id'
          });

        if (saveError) {
          console.error("[EntitiesActivePage] Supabase save failed:", saveError);
          console.error("[EntitiesActivePage] Save error details:", JSON.stringify(saveError, null, 2));
          setSaveStatus(`Settings saved locally (database error: ${saveError.message || 'Unknown error'})`);
        } else {
          if (userResponse.data.user && userResponse.data.user.id) {
            setSaveStatus('Settings saved successfully!');
          } else {
            setSaveStatus('Settings saved successfully (development mode)!');
          }
        }
      } catch (dbError) {
        console.warn("[EntitiesActivePage] Database save failed:", dbError);
        setSaveStatus('Settings saved locally (database unavailable)');
      }

      setTimeout(() => setSaveStatus(''), 3000);
    } catch (error) {
      console.error("[EntitiesActivePage] Error saving settings:", error);
      setSaveStatus('Error saving settings');
      setTimeout(() => setSaveStatus(''), 3000);
    } finally {
      setSaving(false);
    }
  };

  const sectionStyle = {
    marginBottom: '30px',
    padding: '20px',
    border: '1px solid #e9ecef',
    borderRadius: '8px',
    backgroundColor: '#ffffff'
  };

  const headerStyle = {
    fontSize: '1.2rem',
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: '15px',
    borderLeft: '4px solid #FF8C00',
    paddingLeft: '12px'
  };

  const inputStyle = {
    width: '100%',
    padding: '8px 12px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '0.9rem',
    marginBottom: '10px'
  };

  const buttonStyle = {
    padding: '10px 20px',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.9rem',
    fontWeight: 'bold',
    marginRight: '10px',
    marginBottom: '10px'
  };

  const primaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#000000',
    color: '#ffffff'
  };

  const secondaryButtonStyle = {
    ...buttonStyle,
    backgroundColor: '#6c757d',
    color: '#ffffff'
  };

  if (loading) {
    return (
      <div style={{ 
        padding: '20px', 
        maxWidth: '1200px', 
        margin: '0 auto',
        marginTop: '2rem',
        paddingTop: '1rem',
        paddingLeft: '2rem',
        paddingRight: '2rem',
        position: 'relative',
        zIndex: 1,
        textAlign: 'center'
      }}>
        <div>Loading entity settings...</div>
      </div>
    );
  }

  return (
    <div style={{ 
      padding: '20px', 
      maxWidth: '1200px', 
      margin: '0 auto',
      marginTop: '2rem',
      paddingTop: '1rem',
      paddingLeft: '2rem',
      paddingRight: '2rem',
      position: 'relative',
      zIndex: 1
    }}>
      <h1 style={{ 
        fontSize: '1.5rem', 
        fontWeight: 'bold', 
        color: '#000000',
        marginBottom: '30px',
        textAlign: 'center'
      }}>
        🏢 Entities - Active Settings
      </h1>

      <p style={{
        textAlign: 'center',
        color: '#6c757d',
        marginBottom: '30px',
        fontSize: '0.95rem'
      }}>
        Configure the default active entities that will be pre-selected in document upload forms and other operations.
      </p>

      {/* Active Company */}
      <div style={sectionStyle}>
        <div style={headerStyle}>
          <span>🏢 Active Company</span>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Default Company *
          </label>
          <select
            style={inputStyle}
            value={activeCompany}
            onChange={(e) => setActiveCompany(e.target.value)}
          >
            <option value="">Select Company...</option>
            {companyOptions.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </select>
          <p style={{ fontSize: '0.85rem', color: '#6c757d', margin: '5px 0 0 0' }}>
            This company will be pre-selected in document upload forms.
          </p>
        </div>
      </div>

      {/* Active Organisation */}
      <div style={sectionStyle}>
        <div style={headerStyle}>
          <span>🏛️ Active Organisation</span>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Default Organisation *
          </label>
          <select
            style={inputStyle}
            value={activeOrganisation}
            onChange={(e) => setActiveOrganisation(e.target.value)}
          >
            <option value="">Select Organisation...</option>
            {organisationOptions.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))}
          </select>
          <p style={{ fontSize: '0.85rem', color: '#6c757d', margin: '5px 0 0 0' }}>
            This organisation will be pre-selected in document upload forms.
          </p>
        </div>
      </div>

      {/* Active Project */}
      <div style={sectionStyle}>
        <div style={headerStyle}>
          <span>📋 Active Project</span>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Default Project *
          </label>
          <select
            style={inputStyle}
            value={activeProject}
            onChange={(e) => setActiveProject(e.target.value)}
          >
            <option value="">Select Project...</option>
            {projectOptions.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
          <p style={{ fontSize: '0.85rem', color: '#6c757d', margin: '5px 0 0 0' }}>
            This project will be pre-selected in document upload forms.
          </p>
        </div>
      </div>

      {/* Active Project Phase */}
      <div style={sectionStyle}>
        <div style={headerStyle}>
          <span>🔄 Active Project Phase</span>
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Default Project Phase *
          </label>
          <select
            style={inputStyle}
            value={activeProjectPhase}
            onChange={(e) => setActiveProjectPhase(e.target.value)}
          >
            <option value="">Select Project Phase...</option>
            {projectPhaseOptions.map((phase) => (
              <option key={phase.id} value={phase.id}>
                {phase.name}
              </option>
            ))}
          </select>
          <p style={{ fontSize: '0.85rem', color: '#6c757d', margin: '5px 0 0 0' }}>
            This project phase will be pre-selected in document upload forms.
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ 
        textAlign: 'center', 
        marginTop: '30px',
        padding: '20px',
        borderTop: '1px solid #e9ecef'
      }}>
        <button
          style={primaryButtonStyle}
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? 'Saving...' : '💾 Save Active Settings'}
        </button>
        <button
          style={secondaryButtonStyle}
          onClick={() => {
            if (confirm('Are you sure you want to reset all active entity settings?')) {
              setActiveCompany('');
              setActiveOrganisation('');
              setActiveProject('');
              setActiveProjectPhase('');
            }
          }}
        >
          🔄 Reset to Defaults
        </button>
      </div>

      {/* Save Status */}
      {saveStatus && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          padding: '10px 20px',
          backgroundColor: saveStatus.includes('Error') ? '#f8d7da' : '#d4edda',
          color: saveStatus.includes('Error') ? '#721c24' : '#155724',
          borderRadius: '4px',
          boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          zIndex: 1000
        }}>
          {saveStatus}
        </div>
      )}

      {/* Help Section */}
      <div style={{
        marginTop: '30px',
        padding: '20px',
        backgroundColor: '#e3f2fd',
        borderRadius: '8px',
        border: '1px solid #bbdefb'
      }}>
        <h3 style={{ color: '#1976d2', marginBottom: '15px' }}>💡 About Active Entities</h3>
        <div style={{ fontSize: '0.9rem', lineHeight: '1.6' }}>
          <p><strong>Purpose:</strong></p>
          <ul>
            <li>Set default values that will be pre-selected in document upload forms</li>
            <li>Streamline the document upload process for your team</li>
            <li>Ensure consistency across document management operations</li>
          </ul>
          
          <p><strong>How it works:</strong></p>
          <ul>
            <li>When users open document upload modals, these values will be pre-filled</li>
            <li>Users can still change the values if needed for specific documents</li>
            <li>Settings are saved locally and persist across browser sessions</li>
          </ul>
          
          <p><strong>Note:</strong> These settings are managed by the Document Control team and affect all users in your organization.</p>
        </div>
      </div>
    </div>
  );
};

export default EntitiesActivePage;
