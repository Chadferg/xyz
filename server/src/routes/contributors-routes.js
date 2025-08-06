import express from 'express';
import { getSupabaseClient } from '../utils/supabaseClient.js';

const router = express.Router();

// Get all contributors
router.get('/', async (req, res) => {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('contributors')
      .select('*')
      .order('name');

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error fetching contributors:', error);
    res.status(500).json({ error: 'Failed to fetch contributors' });
  }
});

// Get contributor by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const supabase = getSupabaseClient();
    
    const { data, error } = await supabase
      .from('contributors')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error fetching contributor:', error);
    res.status(500).json({ error: 'Failed to fetch contributor' });
  }
});

// Create new contributor
router.post('/', async (req, res) => {
  try {
    const { name, github_username, email, avatar_url } = req.body;
    const supabase = getSupabaseClient();
    
    // Map the fields to match the database schema
    const contributorData = {
      name,
      github_username,
      github_login: github_username, // Map github_username to github_login
      display_name: name, // Map name to display_name
      email,
      avatar_url
    };
    
    // Remove undefined values to avoid overwriting with null
    Object.keys(contributorData).forEach(key => {
      if (contributorData[key] === undefined) {
        delete contributorData[key];
      }
    });
    
    const { data, error } = await supabase
      .from('contributors')
      .insert(contributorData)
      .select();

    if (error) {
      console.error('Supabase error details:', error);
      throw error;
    }
    res.status(201).json(data[0]);
  } catch (error) {
    console.error('Error creating contributor:', error);
    
    // Provide more specific error messages
    if (error.code === '23505') {
      // Unique constraint violation
      if (error.message.includes('github_username') || error.message.includes('github_login')) {
        return res.status(400).json({ error: 'A contributor with this GitHub username already exists' });
      }
      if (error.message.includes('email')) {
        return res.status(400).json({ error: 'A contributor with this email already exists' });
      }
      return res.status(400).json({ error: 'A contributor with these details already exists' });
    }
    
    if (error.code === '23502') {
      // Not null constraint violation
      return res.status(400).json({ error: 'Missing required fields' });
    }
    
    res.status(500).json({ error: 'Failed to create contributor', details: error.message });
  }
});

// Sync contributors with GitHub
router.post('/sync', async (req, res) => {
  try {
    const { default: GitHubService } = await import('../services/githubService.js');
    const githubService = new GitHubService();
    
    // Check if GitHub is configured
    const isConfigured = await githubService.isConfigured();
    if (!isConfigured) {
      return res.status(503).json({
        error: 'GitHub integration not configured',
        message: 'Please configure GitHub App credentials in environment variables'
      });
    }

    const { org } = req.body;
    const organizationName = org || process.env.GITHUB_ORG;
    
    if (!organizationName) {
      return res.status(400).json({
        error: 'Organization name required',
        message: 'Please provide organization name in request body or environment variable'
      });
    }

    console.log(`Starting GitHub sync for organization: ${organizationName}`);
    const results = await githubService.syncContributors(organizationName);
    
    res.json({
      success: true,
      message: 'GitHub sync completed',
      organization: organizationName,
      synced: results.total,
      updated: results.updated,
      new: results.added,
      errors: results.errors,
      results,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error syncing with GitHub:', error);
    
    if (error.message.includes('GitHub sync failed')) {
      return res.status(500).json({ 
        error: 'GitHub API error',
        message: error.message 
      });
    }
    
    res.status(500).json({ 
      error: 'Failed to sync with GitHub',
      message: error.message 
    });
  }
});

// Update contributor
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, github_username, email, avatar_url } = req.body;
    const supabase = getSupabaseClient();
    
    const { data, error } = await supabase
      .from('contributors')
      .update({
        name,
        github_username,
        email,
        avatar_url,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select();

    if (error) throw error;
    res.json(data[0]);
  } catch (error) {
    console.error('Error updating contributor:', error);
    res.status(500).json({ error: 'Failed to update contributor' });
  }
});

// Delete contributor
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const supabase = getSupabaseClient();
    
    const { error } = await supabase
      .from('contributors')
      .delete()
      .eq('id', id);

    if (error) throw error;
    res.json({ message: 'Contributor deleted successfully' });
  } catch (error) {
    console.error('Error deleting contributor:', error);
    res.status(500).json({ error: 'Failed to delete contributor' });
  }
});

// Create modal assignment with automatic file generation
router.post('/assignments/modal', async (req, res) => {
  try {
    const {
      contributorId,
      modalName,
      modalType,
      description,
      pagePrefix,
      pageName,
      modalNumber
    } = req.body;

    // Validate required fields
    if (!contributorId || !modalName || !modalType || !pagePrefix || !pageName) {
      return res.status(400).json({
        error: 'Missing required fields',
        required: ['contributorId', 'modalName', 'modalType', 'pagePrefix', 'pageName']
      });
    }

    const supabase = getSupabaseClient();
    const { default: GitHubService } = await import('../services/githubService.js');
    const githubService = new GitHubService();

    // Check if GitHub is configured
    const isConfigured = await githubService.isConfigured();
    if (!isConfigured) {
      return res.status(503).json({
        error: 'GitHub integration not configured',
        message: 'Please configure GitHub App credentials to enable automatic file creation'
      });
    }

    // Get contributor details
    const { data: contributor, error: contributorError } = await supabase
      .from('contributors')
      .select('*')
      .eq('id', contributorId)
      .single();

    if (contributorError || !contributor) {
      return res.status(404).json({ error: 'Contributor not found' });
    }

    // Generate branch name with same convention as Branch Management + agent name
    const contributorUsername = contributor.github_username || contributor.name.toLowerCase().replace(/\s+/g, '-');
    const orgName = (contributor.organization || 'epcm')
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-zA-Z0-9-]/g, '');
    const pageNameClean = pageName
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-zA-Z0-9-]/g, '');
    const agentNameClean = modalName
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-zA-Z0-9-]/g, '');
    
    // Use the same branch naming convention as Branch Management + agent name
    const branchName = `contrib-${contributorUsername}-${orgName}-${pagePrefix}-${pageNameClean}-${agentNameClean}`;
    
    // Debug logging to help identify branch naming issues
    console.log('=== BRANCH NAME CONSTRUCTION DEBUG ===');
    console.log('Contributor:', contributor);
    console.log('contributorUsername:', contributorUsername);
    console.log('orgName:', orgName);
    console.log('pagePrefix:', pagePrefix);
    console.log('pageName:', pageName);
    console.log('pageNameClean:', pageNameClean);
    console.log('modalName:', modalName);
    console.log('agentNameClean:', agentNameClean);
    console.log('Final branchName:', branchName);
    console.log('=====================================');
    
    // Get next modal number if not provided
    let finalModalNumber = modalNumber;
    if (!finalModalNumber) {
      const { data: existingModals } = await supabase
        .from('modal_configurations')
        .select('component_path')
        .like('component_path', `%${pagePrefix}-%`)
        .order('created_at', { ascending: false });

      // Extract numbers and find the next available
      const numbers = existingModals
        ?.map(modal => {
          const match = modal.component_path.match(new RegExp(`${pagePrefix}-(\\d{2})-`));
          return match ? parseInt(match[1]) : 0;
        })
        .filter(num => num > 0) || [];

      finalModalNumber = numbers.length > 0 ? Math.max(...numbers) + 1 : 1;
    }

    // Create modal configuration in database
    const componentPath = `/components/modal/${pagePrefix}-${finalModalNumber.toString().padStart(2, '0')}-${modalName}.js`;
    
    const { data: modalConfig, error: modalError } = await supabase
      .from('modal_configurations')
      .insert({
        modal_key: modalName,
        component_path: componentPath,
        modal_type: modalType,
        page_prefix: pagePrefix,
        page_name: pageName,
        description: description || `${modalName} - Auto-generated modal`,
        is_active: true,
        created_by: contributorId
      })
      .select()
      .single();

    if (modalError) {
      console.error('Error creating modal configuration:', modalError);
      throw modalError;
    }

    // Create GitHub branch
    const owner = process.env.GITHUB_ORG || 'your-org';
    const repo = process.env.GITHUB_REPO || 'your-repo';

    try {
      const branchResult = await githubService.createBranch(owner, repo, branchName);
      
      // Create modal files in the branch
      const modalConfigData = {
        pagePrefix,
        pageName,
        modalName,
        modalType,
        modalNumber: finalModalNumber,
        description: description || `${modalName} - Auto-generated modal`
      };

      const fileResult = await githubService.createModalFiles(owner, repo, branchName, modalConfigData);

      // Create record in agents_tracking table
      const { data: agentTrackingRecord, error: agentTrackingError } = await supabase
        .from('agents_tracking')
        .insert({
          agent_name: modalName,
          company: 'ConstructAI',
          sector: 'Engineering Procurement Construction Management',
          organization: 'Organisation - EPCM',
          phase: 'All Phases',
          page_name: pageName,
          page_prefix: pagePrefix,
          contributor_id: contributorId,
          is_active: true,
          notes: `${description || `${modalName} - Auto-generated modal`} - Created via Contributor Hub`,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (agentTrackingError) {
        console.error('Error creating agent tracking record:', agentTrackingError);
        // Don't fail the entire operation, just log the error
        console.warn('Agent tracking record creation failed, but continuing with assignment creation');
      }

      // Track the assignment
      const { data: assignment, error: assignmentError } = await supabase
        .from('contributor_assignments')
        .insert({
          contributor_id: contributorId,
          modal_configuration_id: modalConfig.id,
          branch_name: branchName,
          status: 'assigned',
          assigned_at: new Date().toISOString(),
          github_branch_url: branchResult.url,
          auto_generated_files: fileResult.files
        })
        .select()
        .single();

      if (assignmentError) {
        console.error('Error creating assignment:', assignmentError);
        throw assignmentError;
      }

      // Update modal registry (this would typically be done by a webhook or CI/CD)
      // For now, we'll just return the information needed for manual registry update

      res.status(201).json({
        success: true,
        message: 'Modal assignment created with automatic file generation',
        assignment: {
          id: assignment.id,
          contributor: contributor.name,
          modalName,
          modalType,
          branch: branchName,
          branchUrl: branchResult.url,
          files: fileResult.files,
          componentPath,
          modalNumber: finalModalNumber
        },
        agentTracking: {
          created: !agentTrackingError,
          record: agentTrackingRecord || null,
          error: agentTrackingError?.message || null
        },
        nextSteps: [
          'Files have been automatically created in your GitHub branch',
          'Clone the repository and checkout your branch to start development',
          'Follow the integration guide created in your modal folder',
          'Add the modal button to the main page component as instructed',
          'Test the modal functionality before submitting your pull request'
        ],
        integrationInstructions: {
          pageComponent: `client/src/pages/${pagePrefix}-${pageName}/components/${pagePrefix}-${pageName}-page.js`,
          buttonCode: `
{currentState === "${modalType === 'agent' ? 'agents' : modalType === 'upsert' ? 'upserts' : 'workspace'}" && (
  <>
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
)}`,
          testUrl: `http://localhost:3001/${pagePrefix}-${pageName}`
        }
      });

    } catch (githubError) {
      console.error('GitHub operation failed:', githubError);
      
      // Clean up database records if GitHub operations failed
      await supabase.from('modal_configurations').delete().eq('id', modalConfig.id);
      
      return res.status(500).json({
        error: 'Failed to create GitHub branch and files',
        message: githubError.message,
        fallback: 'You can still create the modal files manually using the provided templates'
      });
    }

  } catch (error) {
    console.error('Error creating modal assignment:', error);
    res.status(500).json({ 
      error: 'Failed to create modal assignment',
      message: error.message 
    });
  }
});

// Get contributor assignments
router.get('/:id/assignments', async (req, res) => {
  try {
    const { id } = req.params;
    const supabase = getSupabaseClient();
    
    const { data, error } = await supabase
      .from('contributor_assignments')
      .select(`
        *,
        modal_configurations (
          modal_key,
          component_path,
          modal_type,
          description
        )
      `)
      .eq('contributor_id', id)
      .order('assigned_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error fetching contributor assignments:', error);
    res.status(500).json({ error: 'Failed to fetch assignments' });
  }
});

export default router;
