import express from 'express';
import { getSupabaseServerClient } from '../utils/supabase-server-client.js';
// import logger from '../../../../client/src/common/js/utils/logger.js';

const router = express.Router();

// Get projects accessible to user's companies
router.get('/projects', async (req, res) => {
  try {
    const supabase = getSupabaseServerClient(req);
    const user = req.user; // Assuming user is attached to request by auth middleware
    
    // Get user's companies from role assignments
    const { data: companies, error: companiesError } = await supabase
      .from('user_role_assignments')
      .select('company_id')
      .eq('user_id', user.id)
      .eq('is_active', true);

    if (companiesError) throw companiesError;

    const companyIds = [...new Set(companies.map(c => c.company_id))].filter(Boolean);

    if (companyIds.length === 0) {
      return res.json([]); // No companies = no projects
    }

    // Get projects for these companies
    const { data: projects, error: projectsError } = await supabase
      .from('projects')
      .select('id, name, description, company_id')
      .in('company_id', companyIds)
      .order('name');

    if (projectsError) throw projectsError;

    res.json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ error: 'Failed to fetch projects' });
  }
});

// Get phases for a specific project
router.get('/projects/:projectId/phases', async (req, res) => {
  try {
    const { projectId } = req.params;
    const supabase = getSupabaseServerClient(req);
    
    const { data: phases, error } = await supabase
      .from('project_phases')
      .select('id, name, description, project_id')
      .eq('project_id', projectId)
      .order('name');

    if (error) throw error;

    res.json(phases);
  } catch (error) {
    console.error('Error fetching project phases:', error);
    res.status(500).json({ error: 'Failed to fetch project phases' });
  }
});

export default router;
