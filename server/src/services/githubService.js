import { Octokit } from '@octokit/rest';
import { createAppAuth } from '@octokit/auth-app';
import { getSupabaseClient } from '../utils/supabaseClient.js';

class GitHubService {
  constructor() {
    this.octokit = null;
    this.initializeOctokit();
  }

  initializeOctokit() {
    try {
      if (!process.env.GITHUB_APP_ID || !process.env.GITHUB_APP_PRIVATE_KEY) {
        console.warn('GitHub App credentials not configured');
        return;
      }

      // Validate private key format
      const privateKey = process.env.GITHUB_APP_PRIVATE_KEY.replace(/\\n/g, '\n');
      if (!privateKey.includes('-----BEGIN') || !privateKey.includes('-----END') || 
          privateKey.includes('SHA256:') || privateKey.length < 200) {
        console.error('Invalid GitHub App private key format. The private key appears to be a fingerprint/hash instead of the actual private key.');
        console.error('Please ensure GITHUB_APP_PRIVATE_KEY contains the full private key content, not just a SHA256 hash.');
        return;
      }

      this.octokit = new Octokit({
        authStrategy: createAppAuth,
        auth: {
          appId: process.env.GITHUB_APP_ID,
          privateKey: privateKey,
          installationId: process.env.GITHUB_APP_INSTALLATION_ID,
        },
      });
    } catch (error) {
      console.error('Failed to initialize GitHub service:', error);
      if (error.message.includes('DECODER routines::unsupported')) {
        console.error('This error typically occurs when the GitHub App private key is invalid or corrupted.');
        console.error('Please verify that GITHUB_APP_PRIVATE_KEY contains a valid RSA private key, not a fingerprint or hash.');
      }
    }
  }
  async syncContributors(org = process.env.GITHUB_ORG) {
    if (!this.octokit) {
      throw new Error('GitHub service not configured. Please check your GitHub App credentials.');
    }

    if (!org) {
      throw new Error('GitHub organization not specified');
    }

    try {
      console.log(`Syncing contributors from GitHub org: ${org}`);
      
      // Get all organization members
      const { data: members } = await this.octokit.rest.orgs.listMembers({
        org,
        per_page: 100
      });

      console.log(`Found ${members.length} members in organization`);

      // Get detailed user info for each member
      const contributors = await Promise.all(
        members.map(async ({ login }) => {
          try {
            const { data } = await this.octokit.rest.users.getByUsername({ 
              username: login 
            });
            
            // Create enhanced contributor object with all GitHub fields
            return {
              github_id: data.id,
              github_login: data.login,
              name: data.name || data.login,
              display_name: data.name || data.login,
              email: data.email || null,
              avatar_url: data.avatar_url,
              bio: data.bio || null,
              company: data.company || null,
              location: data.location || null,
              blog: data.blog || null,
              twitter_username: data.twitter_username || null,
              public_repos: data.public_repos || 0,
              public_gists: data.public_gists || 0,
              followers: data.followers || 0,
              following: data.following || 0,
              hireable: data.hireable || null,
              github_created_at: data.created_at,
              github_updated_at: data.updated_at,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            };
          } catch (error) {
            console.error(`Failed to fetch details for user ${login}:`, error);
            return null;
          }
        })
      );

      // Filter out failed requests
      const validContributors = contributors.filter(c => c !== null);
      console.log(`Successfully fetched details for ${validContributors.length} contributors`);

      // Sync with database
      const supabase = getSupabaseClient();
      const results = {
        total: validContributors.length,
        added: 0,
        updated: 0,
        errors: 0,
        errorDetails: []
      };

      for (const contributor of validContributors) {
        try {
          // Check if contributor exists
          const { data: existing } = await supabase
            .from('contributors')
            .select('id, github_id')
            .eq('github_id', contributor.github_id)
            .single();

          if (existing) {
            // Update existing contributor - try with bio first, fallback without
            let updateData = contributor;
            let { error } = await supabase
              .from('contributors')
              .update(updateData)
              .eq('github_id', contributor.github_id);

            // If bio column doesn't exist, retry without bio
            if (error && error.message.includes("bio")) {
              const { bio, ...updateDataWithoutBio } = updateData;
              const { error: retryError } = await supabase
                .from('contributors')
                .update(updateDataWithoutBio)
                .eq('github_id', contributor.github_id);
              
              if (retryError) throw retryError;
            } else if (error) {
              throw error;
            }
            
            results.updated++;
          } else {
            // Insert new contributor - try with bio first, fallback without
            let insertData = contributor;
            let { error } = await supabase
              .from('contributors')
              .insert(insertData);

            // If bio column doesn't exist, retry without bio
            if (error && error.message.includes("bio")) {
              const { bio, ...insertDataWithoutBio } = insertData;
              const { error: retryError } = await supabase
                .from('contributors')
                .insert(insertDataWithoutBio);
              
              if (retryError) throw retryError;
            } else if (error) {
              throw error;
            }

            results.added++;
          }
        } catch (error) {
          console.error(`Failed to sync contributor ${contributor.github_login}:`, error);
          results.errors++;
          results.errorDetails.push({
            contributor: contributor.github_login,
            error: error.message
          });
        }
      }

      console.log('Sync results:', results);
      return results;

    } catch (error) {
      console.error('GitHub sync failed:', error);
      
      // Provide more specific error messages
      if (error.message.includes('DECODER routines::unsupported')) {
        throw new Error('GitHub App private key is invalid. Please check that GITHUB_APP_PRIVATE_KEY contains a valid RSA private key, not a fingerprint or hash.');
      } else if (error.status === 401) {
        throw new Error('GitHub authentication failed. Please verify your GitHub App credentials.');
      } else if (error.status === 404) {
        throw new Error(`GitHub organization '${org}' not found or not accessible with current credentials.`);
      } else {
        throw new Error(`GitHub sync failed: ${error.message}`);
      }
    }
  }

  async isConfigured() {
    return this.octokit !== null;
  }

  async checkBranchExists(owner, repo, branch) {
    if (!this.octokit) {
      throw new Error('GitHub service not configured');
    }

    try {
      await this.octokit.rest.repos.getBranch({
        owner,
        repo,
        branch
      });
      return true;
    } catch (error) {
      if (error.status === 404) {
        return false;
      }
      throw error;
    }
  }

  async createBranch(owner, repo, newBranch, baseBranch = 'main') {
    if (!this.octokit) {
      throw new Error('GitHub service not configured');
    }

    try {
      // 1. Check if branch already exists
      const branchExists = await this.checkBranchExists(owner, repo, newBranch);
      if (branchExists) {
        throw new Error(`Branch '${newBranch}' already exists`);
      }

      // 2. Get base branch SHA
      const { data: baseRef } = await this.octokit.rest.repos.getBranch({
        owner,
        repo,
        branch: baseBranch
      });

      // 3. Create new branch
      const { data: newRef } = await this.octokit.rest.git.createRef({
        owner,
        repo,
        ref: `refs/heads/${newBranch}`,
        sha: baseRef.commit.sha
      });

      console.log(`Successfully created branch: ${newBranch}`);
      
      return {
        success: true,
        branch: newBranch,
        sha: newRef.object.sha,
        url: `https://github.com/${owner}/${repo}/tree/${newBranch}`
      };

    } catch (error) {
      console.error('Branch creation failed:', error);
      throw new Error(`Branch creation failed: ${error.message}`);
    }
  }

  async getRepositoryInfo(owner, repo) {
    if (!this.octokit) {
      throw new Error('GitHub service not configured');
    }

    try {
      const { data } = await this.octokit.rest.repos.get({
        owner,
        repo
      });

      return {
        name: data.name,
        full_name: data.full_name,
        description: data.description,
        default_branch: data.default_branch,
        private: data.private,
        url: data.html_url
      };
    } catch (error) {
      console.error('Failed to get repository info:', error);
      throw new Error(`Failed to get repository info: ${error.message}`);
    }
  }

  async trackBranchCreation(contributorId, branchName, pageId = null) {
    try {
      const supabase = getSupabaseClient();
      
      const { data, error } = await supabase
        .from('contributor_assignments')
        .insert({
          contributor_id: contributorId,
          page_id: pageId,
          branch_name: branchName,
          status: 'assigned',
          assigned_at: new Date().toISOString()
        })
        .select();

      if (error) throw error;
      
      console.log(`Tracked branch creation: ${branchName} for contributor ${contributorId}`);
      return data[0];
    } catch (error) {
      console.error('Failed to track branch creation:', error);
      throw error;
    }
  }

  async createModalFiles(owner, repo, branch, modalConfig) {
    if (!this.octokit) {
      throw new Error('GitHub service not configured');
    }

    try {
      const { 
        pagePrefix, 
        pageName, 
        modalName, 
        modalType, 
        modalNumber,
        description 
      } = modalConfig;

      // Generate file paths
      const modalPath = `client/src/pages/${pagePrefix}-${pageName}/components/modals/${pagePrefix}-${modalNumber.toString().padStart(2, '0')}-${modalName}.js`;
      
      // Generate modal component content based on type
      const modalContent = this.generateModalTemplate(modalConfig);
      
      // Generate page integration content
      const pageIntegrationGuide = this.generatePageIntegrationGuide(modalConfig);

      // Create the modal component file
      await this.createOrUpdateFile(owner, repo, branch, modalPath, modalContent, 
        `Add ${modalName} modal component`);

      // Create integration guide file
      const guidePath = `client/src/pages/${pagePrefix}-${pageName}/components/modals/${pagePrefix}-${modalNumber.toString().padStart(2, '0')}-${modalName}-INTEGRATION.md`;
      await this.createOrUpdateFile(owner, repo, branch, guidePath, pageIntegrationGuide,
        `Add integration guide for ${modalName} modal`);

      return {
        success: true,
        files: [
          { path: modalPath, type: 'component' },
          { path: guidePath, type: 'guide' }
        ],
        branchUrl: `https://github.com/${owner}/${repo}/tree/${branch}`
      };

    } catch (error) {
      console.error('Failed to create modal files:', error);
      throw new Error(`Failed to create modal files: ${error.message}`);
    }
  }

  async createOrUpdateFile(owner, repo, branch, path, content, commitMessage) {
    try {
      // Check if file exists
      let sha = null;
      try {
        const { data: existingFile } = await this.octokit.rest.repos.getContent({
          owner,
          repo,
          path,
          ref: branch
        });
        sha = existingFile.sha;
      } catch (error) {
        // File doesn't exist, which is fine for creation
        if (error.status !== 404) throw error;
      }

      // Create or update the file
      await this.octokit.rest.repos.createOrUpdateFileContents({
        owner,
        repo,
        path,
        message: commitMessage,
        content: Buffer.from(content).toString('base64'),
        branch,
        ...(sha && { sha })
      });

      console.log(`Successfully created/updated file: ${path}`);
    } catch (error) {
      console.error(`Failed to create/update file ${path}:`, error);
      throw error;
    }
  }

  generateModalTemplate(modalConfig) {
    const { pagePrefix, modalName, modalType, description } = modalConfig;
    
    const templates = {
      agent: this.generateAgentModalTemplate(modalConfig),
      upsert: this.generateFileProcessingModalTemplate(modalConfig),
      workspace: this.generateFormModalTemplate(modalConfig)
    };

    return templates[modalType] || templates.agent;
  }

  generateAgentModalTemplate(modalConfig) {
    const { modalName, description, pagePrefix } = modalConfig;
    
    return `import React, { useState } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';

/**
 * ${modalName} - ${description}
 * Generated automatically by the Contributor Hub
 */
const ${modalName} = ({ modalProps }) => {
  const { closeModal } = useModal();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleAgentAction = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/langchain/${pagePrefix}/${modalName.toLowerCase()}', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': \`Bearer \${localStorage.getItem('token')}\`
        },
        body: JSON.stringify({
          agentType: '${modalName.toLowerCase()}',
          context: modalProps?.context || {},
          triggerPage: modalProps?.triggerPage
        })
      });
      
      if (!response.ok) {
        throw new Error(\`HTTP error! status: \${response.status}\`);
      }
      
      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
      console.error('Agent action error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        🎯 {modalProps?.modalTitle || '${modalName}'}
      </h2>
      
      <div className="agent-container">
        <p>${description}</p>
        
        <button 
          onClick={handleAgentAction} 
          disabled={loading}
          style={{
            padding: "10px 20px",
            backgroundColor: "#000000",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.6 : 1,
            marginBottom: "20px"
          }}
        >
          {loading ? 'Processing...' : 'Execute ${modalName}'}
        </button>
        
        {error && (
          <div style={{
            marginTop: "15px",
            padding: "10px",
            backgroundColor: "#f8d7da",
            border: "1px solid #f5c6cb",
            borderRadius: "4px",
            color: "#721c24"
          }}>
            <strong>Error:</strong> {error}
          </div>
        )}
        
        {result && (
          <div style={{
            marginTop: "15px",
            padding: "15px",
            backgroundColor: "#d4edda",
            border: "1px solid #c3e6cb",
            borderRadius: "4px"
          }}>
            <h4>Results</h4>
            <div>{JSON.stringify(result, null, 2)}</div>
          </div>
        )}
      </div>
      
      <div style={{ marginTop: "30px", textAlign: "right" }}>
        <button
          onClick={closeModal}
          style={{
            padding: "10px 20px",
            backgroundColor: "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer"
          }}
        >
          Close
        </button>
      </div>
    </Modal>
  );
};

export default ${modalName};
`;
  }

  generateFileProcessingModalTemplate(modalConfig) {
    const { modalName, description } = modalConfig;
    
    return `import React, { useState, useEffect } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';
import supabaseClientModule from '@common/js/auth/00175-supabase-client.js';

/**
 * ${modalName} - ${description}
 * Generated automatically by the Contributor Hub
 */
const ${modalName} = ({ modalProps }) => {
  const { closeModal } = useModal();
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Initialize Supabase
  useEffect(() => {
    const initializeClient = async () => {
      try {
        const client = await supabaseClientModule.getSupabase();
        if (client && typeof client.from === "function") {
          setSupabaseClient(client);
        }
      } catch (error) {
        console.error('Error initializing Supabase client:', error);
      }
    };
    initializeClient();
  }, []);

  const handleFileSelection = (files) => {
    const fileArray = Array.from(files);
    setSelectedFiles(prev => [...prev, ...fileArray]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFileSelection(e.dataTransfer.files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleSubmit = async () => {
    if (selectedFiles.length === 0) {
      alert('Please select at least one file.');
      return;
    }

    setProcessing(true);
    try {
      // Process files here
      for (const file of selectedFiles) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('triggerPage', modalProps?.triggerPage || 'unknown');
        
        const response = await fetch('/api/process', {
          method: 'POST',
          body: formData
        });
        
        if (!response.ok) {
          throw new Error(\`Failed to process \${file.name}\`);
        }
      }
      
      alert('Files processed successfully!');
      closeModal();
    } catch (error) {
      console.error('Processing error:', error);
      alert(\`Error: \${error.message}\`);
    } finally {
      setProcessing(false);
    }
  };

  const dropZoneStyle = {
    border: \`2px dashed \${isDragOver ? '#FF8C00' : '#ccc'}\`,
    borderRadius: '8px',
    padding: '40px 20px',
    textAlign: 'center',
    backgroundColor: isDragOver ? '#FFE4B5' : '#f8f9fa',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    marginBottom: '20px'
  };

  return (
    <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        📄 {modalProps?.modalTitle || '${modalName}'}
      </h2>
      
      <p style={{ marginBottom: "20px", color: "#6c757d" }}>
        ${description}
      </p>
      
      <div
        style={dropZoneStyle}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => document.getElementById('fileInput').click()}
      >
        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📁</div>
        <p style={{ margin: '0 0 10px 0', fontSize: '1rem', fontWeight: 'bold' }}>
          {isDragOver ? 'Drop files here' : 'Drag & drop files or click to browse'}
        </p>
        <p style={{ margin: '0', fontSize: '0.8rem', color: '#6c757d' }}>
          Supported: PDF, DOCX, TXT, Images (Max 50MB)
        </p>
      </div>

      <input
        id="fileInput"
        type="file"
        multiple
        style={{ display: 'none' }}
        onChange={(e) => handleFileSelection(e.target.files)}
        accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png"
      />

      {selectedFiles.length > 0 && (
        <div style={{ marginBottom: '20px' }}>
          <h4>Selected Files ({selectedFiles.length})</h4>
          {selectedFiles.map((file, index) => (
            <div key={index} style={{
              padding: '10px',
              border: '1px solid #dee2e6',
              borderRadius: '4px',
              marginBottom: '5px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span>{file.name}</span>
              <button
                onClick={() => setSelectedFiles(prev => prev.filter((_, i) => i !== index))}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#dc3545',
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
      
      <div style={{ marginTop: "30px", textAlign: "right" }}>
        <button
          onClick={closeModal}
          disabled={processing}
          style={{
            padding: "10px 20px",
            backgroundColor: "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
            marginRight: "10px"
          }}
        >
          Cancel
        </button>
        <button
          onClick={handleSubmit}
          disabled={processing || selectedFiles.length === 0}
          style={{
            padding: "10px 20px",
            backgroundColor: "#000000",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: processing ? "not-allowed" : "pointer",
            opacity: processing ? 0.6 : 1
          }}
        >
          {processing ? 'Processing...' : 'Process Files'}
        </button>
      </div>
    </Modal>
  );
};

export default ${modalName};
`;
  }

  generateFormModalTemplate(modalConfig) {
    const { modalName, description } = modalConfig;
    
    return `import React, { useState } from 'react';
import Modal from '@components/modal/components/00170-Modal';
import { useModal } from '@components/modal/hooks/00170-useModal';

/**
 * ${modalName} - ${description}
 * Generated automatically by the Contributor Hub
 */
const ${modalName} = ({ modalProps }) => {
  const { closeModal } = useModal();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      alert('Title is required');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/your-endpoint', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          triggerPage: modalProps?.triggerPage
        })
      });

      if (!response.ok) {
        throw new Error('Failed to submit form');
      }

      alert('Form submitted successfully!');
      closeModal();
    } catch (error) {
      console.error('Submit error:', error);
      alert(\`Error: \${error.message}\`);
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = {
    width: '100%',
    padding: '10px',
    border: '1px solid #dee2e6',
    borderRadius: '4px',
    fontSize: '1rem',
    marginBottom: '15px'
  };

  return (
    <Modal>
      <h2 style={{ color: "#000000", marginBottom: "20px" }}>
        📝 {modalProps?.modalTitle || '${modalName}'}
      </h2>
      
      <p style={{ marginBottom: "20px", color: "#6c757d" }}>
        ${description}
      </p>
      
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Title *
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            style={inputStyle}
            placeholder="Enter title..."
            required
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            style={{ ...inputStyle, minHeight: '100px', resize: 'vertical' }}
            placeholder="Enter description..."
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
            Category
          </label>
          <select
            name="category"
            value={formData.category}
            onChange={handleInputChange}
            style={inputStyle}
          >
            <option value="">Select category...</option>
            <option value="general">General</option>
            <option value="urgent">Urgent</option>
            <option value="review">Review</option>
          </select>
        </div>
        
        <div style={{ marginTop: "30px", textAlign: "right" }}>
          <button
            type="button"
            onClick={closeModal}
            disabled={submitting}
            style={{
              padding: "10px 20px",
              backgroundColor: "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              marginRight: "10px"
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            style={{
              padding: "10px 20px",
              backgroundColor: "#000000",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: submitting ? "not-allowed" : "pointer",
              opacity: submitting ? 0.6 : 1
            }}
          >
            {submitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default ${modalName};
`;
  }

  generatePageIntegrationGuide(modalConfig) {
    const { pagePrefix, pageName, modalName, modalType, modalNumber } = modalConfig;
    
    return `# ${modalName} Integration Guide

## Auto-Generated Files

This modal was automatically created by the Contributor Hub system. The following files were generated:

- **Modal Component**: \`${pagePrefix}-${modalNumber.toString().padStart(2, '0')}-${modalName}.js\`
- **Integration Guide**: This file

## Next Steps

### 1. Add Modal Button to Page Component

Edit the main page component:
\`\`\`
client/src/pages/${pagePrefix}-${pageName}/components/${pagePrefix}-${pageName}-page.js
\`\`\`

Add this button in the appropriate state section:

\`\`\`javascript
{currentState === "${modalType === 'agent' ? 'agents' : modalType === 'upsert' ? 'upserts' : 'workspace'}" && (
  <>
    {/* Existing buttons */}
    <button
      type="button"
      className="A-${pagePrefix}-modal-trigger-button"
      onClick={() => handleOpenModal('${modalName}', { 
        modalTitle: "${modalName}",
        triggerPage: "${pagePrefix}-${pageName}"
      })}
      style={{ marginTop: "10px" }}
    >
      🎯 ${modalName}
    </button>
  </>
)}
\`\`\`

### 2. Test the Integration

1. Start the development server: \`npm run dev\`
2. Navigate to: \`http://localhost:3001/${pagePrefix}-${pageName}\`
3. Click the "${modalType === 'agent' ? 'Agents' : modalType === 'upsert' ? 'Upserts' : 'Workspace'}" state button
4. Click your "${modalName}" button
5. Verify the modal opens and functions correctly

### 3. Customize the Modal

The generated modal is a working template. You can customize:

- **Styling**: Update colors, layout, and design
- **Functionality**: Add your specific business logic
- **API Integration**: Connect to your backend endpoints
- **Validation**: Add form validation as needed

### 4. Shared Chatbot Integration

Your modal automatically integrates with the shared chatbot system. The chatbot provides context-aware assistance based on:

- Current state (${modalType === 'agent' ? 'agents' : modalType === 'upsert' ? 'upserts' : 'workspace'})
- Page context (${pagePrefix} - ${pageName})
- Modal interactions

No additional setup is required for chatbot integration.

### 5. Testing Checklist

Before marking your assignment as complete:

- [ ] Modal opens when button is clicked
- [ ] All functionality works as expected
- [ ] Error handling displays appropriate messages
- [ ] Loading states show during async operations
- [ ] Modal closes properly
- [ ] Styling is consistent with the page theme
- [ ] No console errors or warnings
- [ ] Shared chatbot provides relevant assistance

## File Structure

Your modal follows the established pattern:

\`\`\`
client/src/pages/${pagePrefix}-${pageName}/
├── components/
│   ├── ${pagePrefix}-${pageName}-page.js     # Add button here
│   ├── agents/                               # Agent components
│   ├── chatbots/                            # Chatbot components  
│   └── modals/                              # Modal components
│       ├── ${pagePrefix}-${modalNumber.toString().padStart(2, '0')}-${modalName}.js  # Your modal
│       └── shared/                          # Shared modal components
\`\`\`

## Need Help?

- Check the [Modal Development Guide](../../../docs/1300_00180_MODAL_DEVELOPMENT_GUIDE.md)
- Review the [Modal Quick Reference](../../../docs/1300_00180_MODAL_QUICK_REFERENCE.md)
- Ask in contributor support channels

---

**Generated by Contributor Hub** - ${new Date().toISOString()}
`;
  }

  async getRateLimitStatus() {
    if (!this.octokit) {
      return { configured: false };
    }

    try {
      const { data } = await this.octokit.rest.rateLimit.get();
      return {
        configured: true,
        core: data.resources.core,
        search: data.resources.search,
        graphql: data.resources.graphql
      };
    } catch (error) {
      console.error('Failed to get rate limit status:', error);
      return { configured: true, error: error.message };
    }
  }
}

export default GitHubService;
