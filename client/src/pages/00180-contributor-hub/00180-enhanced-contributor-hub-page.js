import React, { useState, useEffect } from 'react';
import { useModal } from '@components/modal/hooks/00170-useModal';
import { useNotification } from '../../common/js/hooks/useNotification.js';
import { useLocalAgentTesting } from '../../../common/js/hooks/useLocalAgentTesting.js';
import './00180-enhanced-contributor-hub-page.css';

const EnhancedContributorHubPage = () => {
  const { openModal } = useModal();
  const { addNotification } = useNotification();
  const { 
    isTestMode,
    toggleTestMode,
    testResponses,
    callAgent,
    clearResponses
  } = useLocalAgentTesting();
  
  // Database-driven state
  const [dbContributors, setDbContributors] = useState([]);
  const [pages, setPages] = useState([]);
  const [agentNames, setAgentNames] = useState([]);
  const [modalConfigurations, setModalConfigurations] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Form state for new database features
  const [selectedDbContributor, setSelectedDbContributor] = useState('');
  const [selectedPage, setSelectedPage] = useState('');
  const [selectedAgent, setSelectedAgent] = useState('');
  const [selectedModals, setSelectedModals] = useState([]);
  const [assignmentForm, setAssignmentForm] = useState({
    company: '',
    sector: '',
    organization: '',
    phase: ''
  });

  // State for new agent name functionality
  const [newAgentName, setNewAgentName] = useState('');
  const [showNewAgentInput, setShowNewAgentInput] = useState(false);

  // State for modal management functionality
  const [modalCreationMode, setModalCreationMode] = useState('select'); // 'select', 'copy', 'new'
  const [selectedModalToCopy, setSelectedModalToCopy] = useState('');
  const [newModalName, setNewModalName] = useState('');

  // State for adding new contributor
  const [newContributorForm, setNewContributorForm] = useState({
    name: '',
    githubUsername: '',
    avatarUrl: ''
  });

  // Original functionality state
  const [selectedContributor, setSelectedContributor] = useState('');
  const [selectedPageForBranch, setSelectedPageForBranch] = useState('');

  // Static data from original version - now using database contributors
  const staticContributors = dbContributors.map(contributor => ({
    name: contributor.id,
    displayName: contributor.name,
    agentTypes: ['Database Contributor']
  }));

  const documentationFiles = [
    { name: 'CONTRIBUTOR_GUIDELINES.md', description: 'Structure requirements and naming conventions' },
    { name: 'CONTRIBUTOR_TASK_ASSIGNMENT_GUIDE.md', description: 'Task switching and build commands' },
    { name: 'docs/0000_DOCUMENTATION_GUIDE.md', description: 'Quick start guide for new contributors' },
    { name: 'docs/1363_DEPARTMENT_AWARE_EMBEDDINGS_FINAL_SOLUTION.md', description: 'Multi-tool agent architecture' }
  ];

  const tools = [
    { name: 'scripts/validate-contributor-structure.sh', description: 'Structure validation tool' },
    { name: 'build_and_serve.sh', description: 'Build and serve functionality' }
  ];

  // Load initial data
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      
      // Load all required data in parallel
      const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || 'http://localhost:3060');
      const [
        contributorsRes,
        pagesRes,
        agentNamesRes,
        modalConfigsRes,
        assignmentsRes
      ] = await Promise.all([
        fetch(`${apiBaseUrl}/api/contributors`),
        fetch(`${apiBaseUrl}/api/pages/hierarchy`),
        fetch(`${apiBaseUrl}/api/agents-tracking`),
        fetch(`${apiBaseUrl}/api/modal-configurations`),
        fetch(`${apiBaseUrl}/api/agent-modal`)
      ]);

      // Helper function to safely parse responses
      const safeParseResponse = async (response) => {
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          const text = await response.text();
          if (text.includes('<!DOCTYPE') || text.includes('<html')) {
            throw new Error('Server returned HTML error page');
          }
          throw new Error(`Expected JSON but got ${contentType}`);
        }
        return response.json();
      };

      // Process each response with error handling
      try {
        const contributorsData = await safeParseResponse(contributorsRes);
        if (contributorsRes.ok) setDbContributors(contributorsData);
      } catch (e) {
        console.error('Error parsing contributors:', e);
        setDbContributors([]);
      }

      try {
        const pagesData = await safeParseResponse(pagesRes);
        if (pagesRes.ok) setPages(pagesData.pages || pagesData);
      } catch (e) {
        console.error('Error parsing pages:', e);
        setPages([]);
      }

      try {
        const agentNamesData = await safeParseResponse(agentNamesRes);
        if (agentNamesRes.ok) {
          agentNamesData.sort((a, b) => a.name.localeCompare(b.name));
          setAgentNames(agentNamesData);
        }
      } catch (e) {
        console.error('Error parsing agent names:', e);
        setAgentNames([]);
      }

      try {
        const modalConfigsData = await safeParseResponse(modalConfigsRes);
        if (modalConfigsRes.ok) setModalConfigurations(modalConfigsData);
      } catch (e) {
        console.error('Error parsing modal configs:', e);
        setModalConfigurations([]);
      }

      try {
        const assignmentsData = await safeParseResponse(assignmentsRes);
        if (assignmentsRes.ok) setAssignments(assignmentsData);
      } catch (e) {
        console.error('Error parsing assignments:', e);
        setAssignments([]);
      }

    } catch (error) {
      console.error('Error loading data:', error);
      addNotification('Failed to load contributor data. Some features may be limited.', 'warning');
    } finally {
      setLoading(false);
    }
  };

  // Original functions from the previous version
  const handleCreateBranch = async () => {
    if (!selectedContributor) {
      addNotification('Please select a contributor', 'error');
      return;
    }

    const selectedPageData = pages.find(p => p.page_id === selectedPageForBranch);
    const contributorData = dbContributors.find(c => c.id === selectedContributor);
    
    // Updated branch naming convention: contrib-[username]-[org-name]-[page-prefix]-[page-name]-[task-description]
    let branchName;
    
    // Get the actual contributor name and organization from the contributor data
    const contributorName = contributorData?.name || 'contrib';
    const contributorUsername = contributorData?.github_username || contributorName.toLowerCase().replace(/\s+/g, '-');
    const orgName = (contributorData?.organization || 'epcm')
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-zA-Z0-9-]/g, '');
    
    if (selectedPageData && selectedAgent) {
      const pageNameClean = selectedPageData.page_name
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-zA-Z0-9-]/g, '');
      const agentData = agentNames.find(a => a.id === parseInt(selectedAgent));
      const taskDescription = (agentData?.name || 'task')
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-zA-Z0-9-]/g, '');
      branchName = `contrib-${contributorUsername}-${orgName}-${selectedPageData.page_prefix}-${pageNameClean}-${taskDescription}`;
    } else if (selectedPageData) {
      const pageNameClean = selectedPageData.page_name
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-zA-Z0-9-]/g, '');
      branchName = `contrib-${contributorUsername}-${orgName}-${selectedPageData.page_prefix}-${pageNameClean}-general`;
    } else {
      branchName = `contrib-${contributorUsername}-${orgName}-general-${Date.now()}`;
    }
    
    const confirmed = confirm(`Create branch "${branchName}" for contributor "${contributorData?.name || selectedContributor}"?`);
    if (!confirmed) return;

    try {
      addNotification(`Creating branch "${branchName}"...`, 'info');
      
      const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || 'http://localhost:3060');
      const owner = 'tennantalistair';
      const repo = 'construct_ai';
      
      const response = await fetch(`${apiBaseUrl}/api/github/branches`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          owner,
          repo,
          newBranch: branchName,
          baseBranch: 'main',
          contributorId: selectedContributor,
          pageId: selectedPageForBranch
        })
      });

      if (response.ok) {
        const result = await response.json();
        addNotification(`Branch "${branchName}" created successfully!`, 'success');
        
        // Optionally open the branch URL
        if (result.url) {
          const openBranch = confirm(`Branch created! Would you like to open it in GitHub?`);
          if (openBranch) {
            window.open(result.url, '_blank');
          }
        }
      } else {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(errorData.error || errorData.message || `HTTP ${response.status}`);
      }
    } catch (error) {
      console.error('Branch creation error:', error);
      let errorMessage = 'Failed to create branch';
      
      if (error.message.includes('already exists')) {
        errorMessage = `Branch "${branchName}" already exists. Please select a different page or try again.`;
      } else if (error.message.includes('not properly configured')) {
        errorMessage = 'GitHub integration is not configured. Please check server configuration.';
      } else if (error.message) {
        errorMessage += `: ${error.message}`;
      }
      
      addNotification(errorMessage, 'error');
    }
  };

  const handleDownloadFile = async (filename) => {
    addNotification(`Downloading ${filename}...`, 'info');
    try {
      const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || 'http://localhost:3060');
      const response = await fetch(`${apiBaseUrl}/api/contributor/download?file=${encodeURIComponent(filename)}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename.split('/').pop();
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      addNotification(`${filename} downloaded successfully!`, 'success');
    } catch (error) {
      console.error('Download error:', error);
      addNotification(`Failed to download ${filename}.`, 'error');
    }
  };

  // New database functions
  const handleCreateAssignment = async () => {
    if (!selectedDbContributor || !selectedPage || !selectedAgent) {
      addNotification('Please fill in Contributor, Page, and Agent Name fields', 'error');
      return;
    }

    if (selectedModals.length === 0) {
      addNotification('Please select at least one modal configuration or create a new one', 'error');
      return;
    }

    try {
      const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || 'http://localhost:3060');
      
      // Get current contributor, page, and agent names for better error messages
      const selectedContributorData = dbContributors.find(c => c.id === selectedDbContributor);
      const selectedPageData = pages.find(p => p.page_id === selectedPage);
      const selectedAgentData = agentNames.find(a => a.id === parseInt(selectedAgent));
      
      // Check for existing assignments with better logic
      const existingAssignments = assignments.filter(assignment => {
        // Check if assignment exists for the same agent, page combination
        const sameAgent = assignment.agent_name_id === parseInt(selectedAgent) || 
                          assignment.agent_names?.id === parseInt(selectedAgent);
        const samePage = assignment.page_id === selectedPage || 
                         assignment.pages?.page_id === selectedPage;
        
        // Check if any of the selected modals already exist for this combination
        const modalMatch = selectedModals.some(modalId => {
          return assignment.modal_configuration_id === modalId ||
                 assignment.modal_configurations?.id === modalId;
        });
        
        return sameAgent && samePage && modalMatch;
      });

      if (existingAssignments.length > 0) {
        const existingModalNames = existingAssignments.map(assignment => {
          // Try to get modal name from the assignment data or from modalConfigurations
          const modalName = assignment.modal_configurations?.display_name || 
                           modalConfigurations.find(m => m.id === assignment.modal_configuration_id)?.display_name ||
                           'Unknown Modal';
          return modalName;
        });
        
        const contributorName = selectedContributorData?.name || 'Unknown Contributor';
        const pageName = selectedPageData?.page_name || 'Unknown Page';
        const agentName = selectedAgentData?.name || 'Unknown Agent';
        
        addNotification(
          `⚠️ Assignment already exists!\n\nContributor: ${contributorName}\nPage: ${pageName}\nAgent: ${agentName}\nModal(s): ${existingModalNames.join(', ')}\n\n💡 Tip: Check the assignments table below or select different options.`, 
          'warning'
        );
        return;
      }

      // Filter out modals that might already exist (double-check)
      const modalsToCreate = selectedModals.filter(modalId => {
        return !assignments.some(assignment => {
          const sameAgent = assignment.agent_name_id === parseInt(selectedAgent) || 
                           assignment.agent_names?.id === parseInt(selectedAgent);
          const samePage = assignment.page_id === selectedPage || 
                          assignment.pages?.page_id === selectedPage;
          const sameModal = assignment.modal_configuration_id === modalId ||
                           assignment.modal_configurations?.id === modalId;
          return sameAgent && samePage && sameModal;
        });
      });

      if (modalsToCreate.length === 0) {
        addNotification('🔍 All selected modals already have assignments for this agent and page combination. Please check the assignments table below.', 'info');
        return;
      }

      if (modalsToCreate.length < selectedModals.length) {
        const skippedCount = selectedModals.length - modalsToCreate.length;
        addNotification(`ℹ️ Skipping ${skippedCount} modal(s) that already have assignments. Creating ${modalsToCreate.length} new assignment(s)...`, 'info');
      }

      // Create GitHub branch using the same naming convention as Branch Management but with agent name
      const contributorName = selectedContributorData?.name || 'contrib';
      const contributorUsername = selectedContributorData?.github_username || contributorName.toLowerCase().replace(/\s+/g, '-');
      const orgName = (selectedContributorData?.organization || 'epcm')
          .toLowerCase()
          .replace(/\s+/g, '-')
          .replace(/[^a-zA-Z0-9-]/g, '');
      
      const pageNameClean = selectedPageData.page_name
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-zA-Z0-9-]/g, '');
      const agentNameClean = (selectedAgentData?.name || 'agent')
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-zA-Z0-9-]/g, '');
      
      // Use the same branch naming convention as Branch Management + agent name
      const branchName = `contrib-${contributorUsername}-${orgName}-${selectedPageData.page_prefix}-${pageNameClean}-${agentNameClean}`;
      
      // Create the GitHub branch first
      try {
        addNotification(`Creating branch "${branchName}" and assignments...`, 'info');
        
        const owner = 'tennantalistair';
        const repo = 'construct_ai';
        
        const branchResponse = await fetch(`${apiBaseUrl}/api/github/branches`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            owner,
            repo,
            newBranch: branchName,
            baseBranch: 'main',
            contributorId: selectedDbContributor,
            pageId: selectedPage
          })
        });

        if (!branchResponse.ok) {
          const errorData = await branchResponse.json().catch(() => ({ error: 'Unknown error' }));
          throw new Error(errorData.error || errorData.message || `HTTP ${branchResponse.status}`);
        }

        const branchResult = await branchResponse.json();
        addNotification(`✅ Branch "${branchName}" created successfully!`, 'success');

      } catch (branchError) {
        console.error('Branch creation error:', branchError);
        let errorMessage = 'Failed to create branch';
        
        if (branchError.message.includes('already exists')) {
          errorMessage = `Branch "${branchName}" already exists. Continuing with assignment creation...`;
          addNotification(errorMessage, 'warning');
        } else if (branchError.message.includes('not properly configured')) {
          errorMessage = 'GitHub integration is not configured. Creating assignments without branch.';
          addNotification(errorMessage, 'warning');
        } else {
          errorMessage += `: ${branchError.message}. Creating assignments without branch.`;
          addNotification(errorMessage, 'warning');
        }
      }

      // Create assignments for modals that don't already exist
      const assignmentPromises = modalsToCreate.map(async (modalId) => {
        const response = await fetch(`${apiBaseUrl}/api/agent-modal`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            agent_name_id: selectedAgent,
            modal_configuration_id: modalId,
            page_id: selectedPage,
            contributor_id: selectedDbContributor,
            ...assignmentForm
          })
        });

        const result = { response, modalId };
        
        // If there's an error, try to get the error message
        if (!response.ok) {
          try {
            const errorData = await response.json();
            result.error = errorData.error || errorData.message || `HTTP ${response.status}`;
            
            // Provide more user-friendly error messages
            if (result.error.includes('already exists')) {
              const modal = modalConfigurations.find(m => m.id === modalId);
              const modalName = modal?.display_name || 'Unknown Modal';
              result.error = `"${modalName}" assignment already exists for this combination`;
            }
          } catch (parseError) {
            result.error = `Server error (${response.status}): Unable to process request`;
          }
        }
        
        return result;
      });

      const results = await Promise.all(assignmentPromises);
      const successful = results.filter(result => result.response.ok);
      const failed = results.filter(result => !result.response.ok);
      
      // Provide detailed feedback with better messaging
      if (successful.length === modalsToCreate.length) {
        const contributorName = selectedContributorData?.name || 'Unknown Contributor';
        const pageName = selectedPageData?.page_name || 'Unknown Page';
        const agentName = selectedAgentData?.name || 'Unknown Agent';
        
        addNotification(
          `✅ Successfully created ${successful.length} assignment(s) and branch!\n\nContributor: ${contributorName}\nPage: ${pageName}\nAgent: ${agentName}\nBranch: ${branchName}`, 
          'success'
        );
        await loadInitialData(); // Refresh data
        resetForm();
      } else if (successful.length > 0) {
        const failedModalNames = failed.map(result => {
          const modal = modalConfigurations.find(m => m.id === result.modalId);
          return modal?.display_name || 'Unknown Modal';
        });
        
        addNotification(
          `⚠️ Partial success: Created ${successful.length}/${modalsToCreate.length} assignments and branch.\n\nBranch: ${branchName}\nFailed modals: ${failedModalNames.join(', ')}\n\nPlease check the assignments table and try again for failed items.`, 
          'warning'
        );
        await loadInitialData(); // Refresh data even if some failed
      } else {
        // All failed - show specific error messages
        const errorMessages = failed.map(result => {
          const modal = modalConfigurations.find(m => m.id === result.modalId);
          const modalName = modal?.display_name || 'Unknown Modal';
          return `• ${modalName}: ${result.error}`;
        });
        
        addNotification(
          `❌ Failed to create assignments:\n\nBranch: ${branchName} (may have been created)\n\n${errorMessages.join('\n')}\n\n💡 Tip: Check if these assignments already exist in the table below.`, 
          'error'
        );
      }

    } catch (error) {
      console.error('Error creating assignments:', error);
      addNotification(`❌ Unexpected error: ${error.message}\n\nPlease try again or contact support if the problem persists.`, 'error');
    }
  };

  const resetForm = () => {
    setSelectedDbContributor('');
    setSelectedPage('');
    setSelectedAgent('');
    setSelectedModals([]);
    setAssignmentForm({
      company: '',
      sector: '',
      organization: '',
      phase: ''
    });
  };

  const handleGitHubSync = async () => {
    try {
      addNotification('Syncing with GitHub...', 'info');
      const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || 'http://localhost:3060');
      const response = await fetch(`${apiBaseUrl}/api/contributors/sync`, { 
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      // Check if response is HTML (error page) instead of JSON
      const contentType = response.headers.get('content-type');
      let data;
      
      try {
        if (contentType && contentType.includes('application/json')) {
          data = await response.json();
        } else {
          // Handle non-JSON responses (like HTML error pages)
          const text = await response.text();
          console.error('Non-JSON response received:', text);
          
          // Check if it's an HTML error page
          if (text.includes('<!DOCTYPE') || text.includes('<html')) {
            throw new Error(`GitHub integration is not properly configured. Server returned an HTML error page instead of JSON response.`);
          } else {
            throw new Error(`Server returned ${response.status}: ${response.statusText}. Response: ${text.substring(0, 200)}...`);
          }
        }
      } catch (parseError) {
        if (parseError.message.includes('Unexpected token')) {
          throw new Error('GitHub integration is not configured. Please check server configuration and GitHub App credentials.');
        }
        throw parseError;
      }
      
      if (response.ok && data) {
        const { synced, new: newCount, updated, errors } = data;
        let message = `GitHub sync completed: ${synced} total contributors`;
        if (newCount > 0) message += `, ${newCount} new`;
        if (updated > 0) message += `, ${updated} updated`;
        if (errors > 0) message += `, ${errors} errors`;
        
        addNotification(message, errors > 0 ? 'warning' : 'success');
        loadInitialData();
      } else {
        throw new Error(data?.message || data?.error || `HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      console.error('GitHub sync error:', error);
      
      // Provide more specific error messages
      let errorMessage = 'GitHub sync failed';
      
      if (error.message.includes('not properly configured') || error.message.includes('HTML error page')) {
        errorMessage = 'GitHub integration is disabled or not configured. Please check the GitHub App credentials in the server configuration.';
      } else if (error.message.includes('404')) {
        errorMessage = 'GitHub sync endpoint not found. Please check server configuration.';
      } else if (error.message.includes('503')) {
        errorMessage = 'GitHub service unavailable. Please try again later.';
      } else if (error.message.includes('500')) {
        errorMessage = 'GitHub API error. Please check server logs for details.';
      } else if (error.message.includes('not configured')) {
        errorMessage = 'GitHub integration is not configured. Please set up GitHub App credentials.';
      } else if (error.message) {
        errorMessage += `: ${error.message}`;
      }
      
      addNotification(errorMessage, 'error');
    }
  };

  // Handler for adding a new contributor
  const handleAddContributor = async () => {
    // For now, use a simple prompt-based approach since the modal doesn't exist
    // This can be replaced with a proper modal later
    const name = prompt('Enter contributor name:');
    if (!name) return;
    
    const githubUsername = prompt('Enter GitHub username:');
    if (!githubUsername) return;
    
    const avatarUrl = prompt('Enter avatar URL (optional):') || `https://github.com/${githubUsername}.png`;
    
    try {
      const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || 'http://localhost:3060');
      const response = await fetch(`${apiBaseUrl}/api/contributors`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name,
          github_username: githubUsername,
          avatar_url: avatarUrl
        })
      });

      if (response.ok) {
        const newContributor = await response.json();
        addNotification(`Contributor "${name}" added successfully!`, 'success');
        await loadInitialData(); // Refresh the contributor list
        
        // Auto-select the new contributor
        setSelectedContributor(newContributor.id);
        setSelectedDbContributor(newContributor.id);
        
        // Reset the form
        setNewContributorForm({
          name: '',
          githubUsername: '',
          avatarUrl: ''
        });
      } else {
        // Try to get the error message from the response
        let errorMessage = 'Failed to add contributor';
        try {
          const errorData = await response.json();
          errorMessage = errorData.error || errorData.message || errorMessage;
        } catch (parseError) {
          // If we can't parse the error response, use the status text
          errorMessage = `Failed to add contributor: ${response.statusText}`;
        }
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error('Error adding contributor:', error);
      addNotification(error.message || 'Failed to add contributor.', 'error');
    }
  };

  // Handler for input changes in the new contributor form
  const handleNewContributorChange = (e) => {
    const { name, value } = e.target;
    setNewContributorForm(prevForm => ({
      ...prevForm,
      [name]: value
    }));
  };

  if (loading) {
    return (
      <div className="contributor-hub-page">
        <div className="loading-spinner">Loading contributor data...</div>
      </div>
    );
  }

  return (
    <div className="contributor-hub-page">
      <header className="page-header">
        <h1>🎯 Contributor Hub</h1>
        <p>Centralized resources for contributor development and agent management</p>
        <div className="header-actions">
          <button 
            className="sync-btn"
            onClick={handleGitHubSync}
          >
            🔄 Sync with GitHub
          </button>
          <button
            className={`test-mode-btn ${isTestMode ? 'active' : ''}`}
            onClick={toggleTestMode}
            title="Toggle local agent testing mode"
          >
            {isTestMode ? '🟢 Test Mode ON' : '⚪ Test Mode OFF'}
          </button>
          <button
            className="add-contributor-btn"
            onClick={handleAddContributor}
          >
            + Add Contributor
          </button>
        </div>
      </header>

      <div className="contributor-grid">
        {/* Contributors Selection */}
        <section className="contributor-section">
          <h2>👥 Contributors</h2>
          <div className="contributor-cards">
            {staticContributors.length > 0 ? (
              staticContributors.map(contributor => (
                <button 
                  key={contributor.name} 
                  className={`contributor-card contributor-button ${selectedContributor === contributor.name ? 'selected' : ''}`}
                  onClick={() => setSelectedContributor(contributor.name)}
                >
                  <h3>{contributor.displayName}</h3>
                  <p>Agent Types: {contributor.agentTypes.join(', ')}</p>
                </button>
              ))
            ) : (
              <div className="no-contributors">
                <p>No contributors available. Add contributors using the "Add Contributor" button or "Sync with GitHub".</p>
                <button
                  className="quick-select-btn"
                  onClick={() => setSelectedContributor('default-contributor')}
                >
                  Use Default Contributor for Testing
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Original Page and Agent Selection */}
        <section className="agent-section">
          <h2>📄 Branch Creation Workflow</h2>
          <div className="page-agent-selection">
            <div className="selection-row">
              <label>Page:</label>
              <select
                className="page-dropdown"
                value={selectedPageForBranch}
                onChange={(e) => setSelectedPageForBranch(e.target.value)}
                style={{ maxWidth: '100%' }}
              >
                <option value="">Select a page...</option>
                <optgroup label="📋 Main Pages">
                  {pages.filter(page => page.page_prefix && page.page_prefix.match(/^\d{5}$/)).map(page => (
                    <option 
                      key={page.page_id}
                      value={page.page_id}
                      title={`${page.page_name} (${page.page_prefix})`}
                    >
                      {page.page_name} ({page.page_prefix})
                    </option>
                  ))}
                </optgroup>
                <optgroup label="🔧 Components & Utilities">
                  {pages.filter(page => page.page_prefix && page.page_prefix.includes('component')).map(page => (
                    <option 
                      key={page.page_id}
                      value={page.page_id}
                      title={`${page.page_name} (${page.page_prefix})`}
                    >
                      ↳ {page.page_name} ({page.page_prefix})
                    </option>
                  ))}
                </optgroup>
                <optgroup label="📄 Documentation">
                  {pages.filter(page => page.page_prefix && page.page_prefix.includes('doc')).map(page => (
                    <option 
                      key={page.page_id}
                      value={page.page_id}
                      title={`${page.page_name} (${page.page_prefix})`}
                    >
                      ↳ {page.page_name} ({page.page_prefix})
                    </option>
                  ))}
                </optgroup>
                <optgroup label="🔗 Other Pages">
                  {pages.filter(page => 
                    page.page_prefix && 
                    !page.page_prefix.match(/^\d{5}$/) && 
                    !page.page_prefix.includes('component') && 
                    !page.page_prefix.includes('doc')
                  ).map(page => (
                    <option 
                      key={page.page_id}
                      value={page.page_id}
                      title={`${page.page_name} (${page.page_prefix})`}
                    >
                      ↳ {page.page_name} ({page.page_prefix})
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

          </div>
        </section>

        {/* Branch Creation */}
        <section className="branch-section">
          <h2>🌿 Branch Management</h2>
          <div className="branch-controls">
            <div className="branch-description">
              <p>Creates a new task branch using:</p>
              <code>contrib-[username]-[org-name]-[page-prefix]-[page-name]-[task-description]</code>
              <p>Example: <code>contrib-chadferg-epcm-00102-administration-contract-analysis</code></p>
              <p>Example: <code>contrib-janesmith-epcm-00435-contracts-post-award-risk-assessment</code></p>
            </div>
            <button
              type="button"
              className="create-branch-btn"
              onClick={handleCreateBranch}
              disabled={!selectedContributor}
              title={!selectedContributor ? 'Please select a contributor first' : !selectedPageForBranch ? 'Select a page to create a specific branch, or click to create a general branch' : 'Create branch'}
            >
              Create {selectedPageForBranch ? `contrib-${dbContributors.find(c => c.id === selectedContributor)?.github_username || 'user'}-${dbContributors.find(c => c.id === selectedContributor)?.organization || 'epcm'}-${pages.find(p => p.page_id === selectedPageForBranch)?.page_prefix || 'page'}-${pages.find(p => p.page_id === selectedPageForBranch)?.page_name?.toLowerCase().replace(/\s+/g, '-') || 'task'}` : 'General Branch'}
            </button>
            <div className="debug-info" style={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
              Debug: Contributor={selectedContributor ? 'Selected' : 'None'}, Page={selectedPageForBranch ? 'Selected' : 'None'}
            </div>
          </div>
        </section>

        {/* Database Contributors Table */}
        <section className="contributors-table-section">
          <h2>👥 Database Contributors & Assignments</h2>
          <div className="contributors-table">
            <table>
              <thead>
                <tr>
                  <th>Contributor</th>
                  <th>Pages Assigned</th>
                  <th>Agent Names</th>
                </tr>
              </thead>
              <tbody>
                {dbContributors.map(contributor => {
                  const contributorAssignments = assignments.filter(
                    a => a.contributor_id === contributor.id
                  );
                  
                  return (
                    <tr key={contributor.id}>
                      <td>
                        <div className="contributor-info">
                          <img 
                            src={contributor.avatar_url} 
                            alt={contributor.name}
                            className="contributor-avatar"
                          />
                          <div>
                            <strong>{contributor.name}</strong>
                            <br />
                            <small>@{contributor.github_username}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        {contributorAssignments.map(assignment => (
                          <div key={assignment.id} className="assignment-item">
                            {assignment.pages?.page_name || 'Unknown Page'}
                          </div>
                        ))}
                        {contributorAssignments.length === 0 && (
                          <span className="no-assignments">No assignments</span>
                        )}
                      </td>
                      <td>
                        {contributorAssignments.map(assignment => (
                          <div key={assignment.id} className="assignment-item">
                            {assignment.agent_names?.name || 'Unknown Agent'}
                          </div>
                        ))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Assignment Form */}
        <section className="assignment-form-section">
          <h2>📝 Create New Assignment</h2>
          <div className="assignment-form">
            <div className="form-row">
              <label>Contributor:</label>
              <select
                value={selectedDbContributor}
                onChange={(e) => setSelectedDbContributor(e.target.value)}
              >
                <option value="">Select contributor...</option>
                {dbContributors.map(contributor => (
                  <option key={contributor.id} value={contributor.id}>
                    {contributor.name} (@{contributor.github_username})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <label>Page:</label>
              <select
                value={selectedPage}
                onChange={(e) => setSelectedPage(e.target.value)}
              >
                <option value="">Select page...</option>
                {pages.map(page => (
                  <option key={page.page_id} value={page.page_id}>
                    {page.page_prefix} - {page.page_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row">
              <label>Agent Name:</label>
              <div className="agent-name-controls">
                <select
                  value={selectedAgent}
                  onChange={(e) => setSelectedAgent(e.target.value)}
                  style={{ flex: 1 }}
                >
                  <option value="">Select existing agent...</option>
                  {agentNames.map(agent => (
                    <option key={agent.id} value={agent.id}>
                      {agent.name} - {agent.description}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="add-new-btn"
                  onClick={() => setShowNewAgentInput(!showNewAgentInput)}
                  title="Add new agent name"
                >
                  {showNewAgentInput ? '✕' : '+ New'}
                </button>
              </div>
              {showNewAgentInput && (
                <div className="new-agent-form">
                  <input
                    type="text"
                    placeholder="New agent name"
                    value={newAgentName}
                    onChange={(e) => setNewAgentName(e.target.value)}
                    style={{ marginTop: '8px', marginRight: '8px' }}
                  />
                  <button
                    type="button"
                    className="save-new-btn"
                    onClick={async () => {
                      if (!newAgentName.trim()) {
                        addNotification('Please enter an agent name', 'error');
                        return;
                      }
                      try {
                        const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || 'http://localhost:3060');
                        const response = await fetch(`${apiBaseUrl}/api/agents-tracking`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            agent_name: newAgentName.trim(),
                            description: `Custom agent: ${newAgentName.trim()}`,
                            company: 'ConstructAI',
                            sector: 'Engineering Procurement Construction Management',
                            organization: 'Organisation - EPCM',
                            phase: 'All Phases'
                          })
                        });
                        if (response.ok) {
                          const newAgent = await response.json();
                          setAgentNames([...agentNames, newAgent].sort((a, b) => a.name.localeCompare(b.name)));
                          setSelectedAgent(newAgent.id);
                          setNewAgentName('');
                          setShowNewAgentInput(false);
                          addNotification(`Agent "${newAgent.name}" created successfully!`, 'success');
                        } else {
                          throw new Error('Failed to create agent');
                        }
                      } catch (error) {
                        addNotification('Failed to create new agent', 'error');
                      }
                    }}
                  >
                    Save
                  </button>
                </div>
              )}
            </div>

            <div className="form-row">
              <label>Modal Configurations:</label>
              <div className="modal-management">
                {/* Action buttons at the top */}
                <div className="modal-action-buttons">
                  <button
                    type="button"
                    className={`action-button ${modalCreationMode === 'select' ? 'active' : ''}`}
                    onClick={() => {
                      setModalCreationMode('select');
                      setSelectedModalToCopy('');
                      setNewModalName('');
                    }}
                  >
                    📋 Select Existing Modals
                  </button>
                  <button
                    type="button"
                    className={`action-button ${modalCreationMode === 'copy' ? 'active' : ''}`}
                    onClick={() => {
                      setModalCreationMode('copy');
                      setSelectedModalToCopy('');
                      setNewModalName('');
                    }}
                  >
                    📄 Duplicate Existing Modal
                  </button>
                  <button
                    type="button"
                    className={`action-button ${modalCreationMode === 'new' ? 'active' : ''}`}
                    onClick={() => {
                      setModalCreationMode('new');
                      setSelectedModalToCopy('');
                      setNewModalName('');
                    }}
                  >
                    ✨ Create New Modal
                  </button>
                </div>

                {/* Content area - only show what's needed for the selected action */}
                <div className="modal-content-area">
                  {modalCreationMode === 'select' && (
                    <div className="modal-select-section">
                      <div className="mode-explanation">
                        <h4>📋 Select Existing Modals (Read-Only)</h4>
                        <p className="action-description">Choose from pre-configured modal configurations for assignment. This mode allows you to select existing modals to assign to your agent/page combination - it does not allow editing of modal configurations.</p>
                      </div>
                      <div className="modal-checkboxes">
                        {modalConfigurations.length > 0 ? (
                          modalConfigurations.map(modal => (
                            <label key={modal.id} className="checkbox-label">
                              <input
                                type="checkbox"
                                checked={selectedModals.includes(modal.id)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedModals([...selectedModals, modal.id]);
                                  } else {
                                    setSelectedModals(selectedModals.filter(id => id !== modal.id));
                                  }
                                }}
                              />
                              <span className="modal-info">
                                <strong>{modal.display_name}</strong>
                                {modal.description && <small> - {modal.description}</small>}
                                <br />
                                <small className="modal-details">
                                  Key: {modal.modal_key} | Page: {modal.target_page_prefix}
                                </small>
                              </span>
                            </label>
                          ))
                        ) : (
                          <p className="no-modals">No modal configurations available. Use the buttons above to create one.</p>
                        )}
                      </div>
                    </div>
                  )}

                  {modalCreationMode === 'copy' && (
                    <div className="modal-copy-section">
                      <div className="mode-explanation">
                        <h4>📄 Duplicate Existing Modal Configuration</h4>
                        <p className="action-description">Create a copy of an existing modal configuration with a new name. This only creates a new database configuration record - it does NOT duplicate the actual React component files. You'll need to create the corresponding React component files manually or use "Create New Modal" for automatic file generation.</p>
                      </div>
                      <div className="copy-form">
                        <div className="copy-form-row">
                          <label>Select modal to copy:</label>
                          <select
                            value={selectedModalToCopy}
                            onChange={(e) => setSelectedModalToCopy(e.target.value)}
                            className="copy-select"
                          >
                            <option value="">Choose a modal to copy...</option>
                            {modalConfigurations.map(modal => (
                              <option key={modal.id} value={modal.id}>
                                {modal.display_name} ({modal.modal_key})
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="copy-form-row">
                          <label>New modal name:</label>
                          <input
                            type="text"
                            placeholder="Enter name for the new modal"
                            value={newModalName}
                            onChange={(e) => setNewModalName(e.target.value)}
                            className="copy-input"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {modalCreationMode === 'new' && (
                    <div className="modal-new-section">
                      <p className="action-description">Create a completely new modal with automatic file generation:</p>
                      <div className="new-modal-form">
                        <div className="form-row">
                          <label>Modal Name:</label>
                          <input
                            type="text"
                            placeholder="Enter modal name (e.g., ContractAnalysisModal)"
                            value={newModalName}
                            onChange={(e) => setNewModalName(e.target.value)}
                          />
                        </div>
                        <div className="form-row">
                          <label>Modal Type:</label>
                          <select
                            value={assignmentForm.modalType || 'agent'}
                            onChange={(e) => setAssignmentForm({...assignmentForm, modalType: e.target.value})}
                          >
                            <option value="agent">Agent Modal (AI-powered analysis)</option>
                            <option value="upsert">File Processing Modal (Upload/processing)</option>
                            <option value="workspace">Form Modal (Data entry/configuration)</option>
                          </select>
                        </div>
                        <div className="form-row">
                          <label>Description:</label>
                          <textarea
                            placeholder="Describe what this modal does..."
                            value={assignmentForm.modalDescription || ''}
                            onChange={(e) => setAssignmentForm({...assignmentForm, modalDescription: e.target.value})}
                            rows="3"
                          />
                        </div>
                        <div className="auto-generation-info">
                          <h4>🚀 Automatic File Generation</h4>
                          <p>This will automatically create:</p>
                          <ul>
                            <li>✅ React component file with working template</li>
                            <li>✅ GitHub branch for development</li>
                            <li>✅ Integration guide with step-by-step instructions</li>
                            <li>✅ Database records and modal registry updates</li>
                          </ul>
                        </div>
                        <button
                          type="button"
                          className="create-new-btn auto-generate"
                          onClick={async () => {
                            console.log('Create Modal button clicked');
                            
                            if (!newModalName.trim()) {
                              addNotification('❌ Please enter a modal name', 'error');
                              return;
                            }
                            if (!selectedDbContributor) {
                              addNotification('❌ Please select a contributor first', 'error');
                              return;
                            }
                            if (!selectedPage) {
                              addNotification('❌ Please select a page first', 'error');
                              return;
                            }

                            try {
                              addNotification('🚀 Starting modal creation...', 'info');
                              
                              const selectedPageData = pages.find(p => p.page_id === selectedPage);
                              const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || 'http://localhost:3060');
                              
                              console.log('Creating modal with:', {
                                contributorId: selectedDbContributor,
                                modalName: newModalName.trim(),
                                modalType: assignmentForm.modalType || 'agent',
                                description: assignmentForm.modalDescription || `${newModalName.trim()} - Auto-generated modal`,
                                pagePrefix: selectedPageData?.page_prefix,
                                pageName: selectedPageData?.page_name?.toLowerCase().replace(/\s+/g, '-')
                              });
                              
                              const response = await fetch(`${apiBaseUrl}/api/contributors/assignments/modal`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  contributorId: selectedDbContributor,
                                  modalName: newModalName.trim(),
                                  modalType: assignmentForm.modalType || 'agent',
                                  description: assignmentForm.modalDescription || `${newModalName.trim()} - Auto-generated modal`,
                                  pagePrefix: selectedPageData?.page_prefix,
                                  pageName: selectedPageData?.page_name?.toLowerCase().replace(/\s+/g, '-'),
                                  createdBy: selectedDbContributor,
                                  updatedBy: selectedDbContributor
                                })
                              });
                              
                              console.log('Response status:', response.status);
                              
                              if (response.ok) {
                                const result = await response.json();
                                console.log('Modal created successfully:', result);
                                
                                // Show success with detailed information
                                addNotification(
                                  `✅ Modal created successfully!\n\n` +
                                  `🎯 Modal: ${result.assignment.modalName}\n` +
                                  `👤 Contributor: ${result.assignment.contributor}\n` +
                                  `🌿 Branch: ${result.assignment.branch}\n` +
                                  `📁 Files: ${result.assignment.files.length} files created\n\n` +
                                  `🔗 Branch URL: ${result.assignment.branchUrl}`,
                                  'success'
                                );

                                // Show next steps in a separate notification
                                setTimeout(() => {
                                  addNotification(
                                    `📋 Next Steps:\n\n` +
                                    `1. Clone the repository and checkout branch: ${result.assignment.branch}\n` +
                                    `2. Add the modal button to: ${result.integrationInstructions.pageComponent}\n` +
                                    `3. Test at: ${result.integrationInstructions.testUrl}\n` +
                                    `4. Follow the integration guide in your modal folder`,
                                    'info'
                                  );
                                }, 2000);

                                // Open the GitHub branch
                                if (result.assignment.branchUrl) {
                                  const openBranch = confirm('Would you like to open the GitHub branch now?');
                                  if (openBranch) {
                                    window.open(result.assignment.branchUrl, '_blank');
                                  }
                                }

                                // Reset form and refresh data
                                setNewModalName('');
                                setAssignmentForm({
                                  ...assignmentForm,
                                  modalType: 'agent',
                                  modalDescription: ''
                                });
                                setModalCreationMode('select');
                                await loadInitialData();
                                
                              } else {
                                const errorText = await response.text();
                                console.error('Error response:', errorText);
                                let errorData;
                                try {
                                  errorData = JSON.parse(errorText);
                                } catch {
                                  errorData = { message: errorText || `HTTP ${response.status}` };
                                }
                                
                                // Handle specific database schema errors
                                const errorMessage = errorData.message || errorData.error || 'Unknown error';
                                
                                if (errorMessage.includes('created_by') && errorMessage.includes('modal_configurations')) {
                                  addNotification(
                                    `❌ Database Schema Error\n\n` +
                                    `The system is missing required database columns for modal creation.\n\n` +
                                    `🔧 Required Fix: Run the database migration to add missing columns.\n\n` +
                                    `💡 Quick Fix: Use "Create Database Record Only" mode instead.`,
                                    'error'
                                  );
                                } else if (response.status === 503) {
                                  addNotification(
                                    `⚠️ GitHub integration not configured.\n\n` +
                                    `${errorData.message || 'GitHub service unavailable'}\n\n` +
                                    `💡 Fallback: You can still create modals manually using the templates in the documentation.`,
                                    'warning'
                                  );
                                } else if (errorMessage.includes('schema cache') || errorMessage.includes('column')) {
                                  addNotification(
                                    `❌ Database Configuration Issue\n\n` +
                                    `${errorMessage}\n\n` +
                                    `🔧 Solution: Contact your system administrator to run database migrations.\n\n` +
                                    `💡 Workaround: Use "Create Database Record Only" mode for now.`,
                                    'error'
                                  );
                                } else {
                                  addNotification(
                                    `❌ Failed to create modal: ${errorMessage}`,
                                    'error'
                                  );
                                }
                              }
                            } catch (error) {
                              console.error('Modal creation error:', error);
                              // Force display of error message
                              const errorMessage = error.message || 'Network error';
                              alert(`❌ Modal Creation Failed\n\n${errorMessage}\n\nPlease check the console for more details.`);
                              addNotification(
                                `❌ Failed to create modal: ${errorMessage}\n\n` +
                                `💡 Try using "Create Database Record Only" mode as fallback`,
                                'error',
                                { duration: 10000 }
                              );
                            }
                          }}
                          disabled={!newModalName.trim() || !selectedDbContributor || !selectedPage}
                        >
                          🚀 Create Modal with Auto-Generation
                        </button>
                        <button
                          type="button"
                          className="create-new-btn manual"
                          onClick={async () => {
                            if (!newModalName.trim()) {
                              addNotification('Please enter a modal name', 'error');
                              return;
                            }
                            try {
                              const newModalKey = newModalName.trim().toLowerCase().replace(/\s+/g, '_') + '_modal';
                              
                              const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || 'http://localhost:3060');
                              const response = await fetch(`${apiBaseUrl}/api/modal-configurations`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  modal_key: newModalKey,
                                  display_name: newModalName.trim(),
                                  description: assignmentForm.modalDescription || `New modal: ${newModalName.trim()}`,
                                  component_path: '/components/modal/default-modal.js',
                                  target_page_prefix: selectedPage ? pages.find(p => p.page_id === selectedPage)?.page_prefix : '00000',
                                  integration_type: 'standard',
                                  interaction_style: 'modal',
                                  target_state: 'active'
                                })
                              });
                              
                              if (response.ok) {
                                const newModal = await response.json();
                                setModalConfigurations([...modalConfigurations, newModal]);
                                setSelectedModals([...selectedModals, newModal.id]);
                                setNewModalName('');
                                setAssignmentForm({
                                  ...assignmentForm,
                                  modalDescription: ''
                                });
                                setModalCreationMode('select');
                                addNotification(
                                  `📋 Modal "${newModal.display_name}" created and selected!\n\n` +
                                  `⚠️ Note: You'll need to create the React component files manually using the documentation guides.`,
                                  'success'
                                );
                              } else {
                                throw new Error('Failed to create modal');
                              }
                            } catch (error) {
                              addNotification('Failed to create new modal', 'error');
                            }
                          }}
                          disabled={!newModalName.trim()}
                        >
                          📋 Create Database Record Only
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button
                className="create-assignment-btn"
                onClick={handleCreateAssignment}
                disabled={!selectedDbContributor || !selectedPage || !selectedAgent || selectedModals.length === 0}
              >
                Create Assignment
              </button>
              <button
                className="reset-form-btn"
                onClick={resetForm}
              >
                Reset Form
              </button>
            </div>
          </div>
        </section>


        {/* Documentation */}
        <section className="documentation-section">
          <h2>📚 Documentation</h2>
          <div className="documentation-grid">
            {documentationFiles.map(file => (
              <div key={file.name} className="documentation-card">
                <h3>{file.name}</h3>
                <p>{file.description}</p>
                <button
                  type="button"
                  className="download-btn"
                  onClick={() => handleDownloadFile(file.name)}
                >
                  📥 Download
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Tools */}
        <section className="tools-section">
          <h2>🛠️ Development Tools</h2>
          <div className="tools-grid">
            {tools.map(tool => (
              <div key={tool.name} className="tool-card">
                <h3>{tool.name}</h3>
                <p>{tool.description}</p>
                <button
                  type="button"
                  className="download-btn"
                  onClick={() => handleDownloadFile(tool.name)}
                >
                  📥 Download
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Quick Actions */}
        <section className="quick-actions">
          <h2>⚡ Quick Actions</h2>
          <div className="action-buttons">
            <button
              type="button"
              className="action-btn"
              onClick={() => addNotification('This is a test notification!', 'info')}
            >
              Test Notification
            </button>
            <button
              type="button"
              className="action-btn"
              onClick={async (e) => {
                e.preventDefault();
                e.stopPropagation();
                addNotification('Initiating structure validation...', 'info');
                try {
                  const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || 'http://localhost:3060');
                  const response = await fetch(`${apiBaseUrl}/api/contributor/validate`, { method: 'GET' });
                  const message = await response.text();
                  if (!response.ok) throw new Error(message);
                  addNotification('Validation check started successfully.', 'success');
                } catch (error) {
                  addNotification(`Validation error: ${error.message}`, 'error');
                }
              }}
            >
              🔍 Validate Structure
            </button>
            <button
              type="button"
              className="action-btn"
              onClick={async (e) => {
                e.preventDefault();
                e.stopPropagation();
                addNotification('Initiating task switching...', 'info');
                try {
                  const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || 'http://localhost:3060');
                  const response = await fetch(`${apiBaseUrl}/api/contributor/switch-task`, { method: 'GET' });
                  const message = await response.text();
                  if (!response.ok) throw new Error(message);
                  addNotification('Task switching started successfully.', 'success');
                } catch (error) {
                  addNotification(`Task switching error: ${error.message}`, 'error');
                }
              }}
            >
              🔄 Switch Task
            </button>
            <button
              type="button"
              className="action-btn"
              onClick={async (e) => {
                e.preventDefault();
                e.stopPropagation();
                addNotification('Initiating build process...', 'info');
                try {
                  const apiBaseUrl = (typeof window !== 'undefined' && window.location)
          ? `${window.location.protocol}//${window.location.host}`
          : (process.env.REACT_APP_API_BASE_URL || 'http://localhost:3060');
                  const response = await fetch(`${apiBaseUrl}/api/contributor/build`, { method: 'GET' });
                  const message = await response.text();
                  if (!response.ok) throw new Error(message);
                  addNotification('Build process started successfully.', 'success');
                } catch (error) {
                  addNotification(`Build error: ${error.message}`, 'error');
                }
              }}
            >
              🔨 Build & Serve
            </button>
          </div>
        </section>
      </div>

      <footer className="page-footer">
        <p>💡 Use the task switcher: ./task-switcher.sh</p>
        <p>📋 Validate structure: ./scripts/validate-contributor-structure.sh &#91;name&#93; &#91;type&#93;</p>
        <p>🔗 GitHub Workflow: Create branch → Make changes → Submit PR → Review → Merge</p>
      </footer>
    </div>
  );
};

export default EnhancedContributorHubPage;
