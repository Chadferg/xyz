import express from 'express';
import { getSupabaseServerClient } from '../utils/supabase-server-client.js';

const router = express.Router();

// Enhanced debugging function
function logDebug(prefix, message, data = null) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] 🔍 [${prefix}] ${message}`;
  console.log(logMessage);
  if (data !== null) {
    console.log(`[${timestamp}] 🔍 [${prefix}] Data:`, JSON.stringify(data, null, 2));
  }
}

// Get projects accessible to user's companies
router.get('/projects', async (req, res) => {
  logDebug('PROJECT-ROUTES', 'GET /projects endpoint hit');
  logDebug('PROJECT-ROUTES', 'Request details', {
    method: req.method,
    url: req.originalUrl,
    headers: req.headers,
    user: req.user ? { id: req.user.id, email: req.user.email } : 'No user'
  });
  
  try {
    logDebug('PROJECT-ROUTES', 'Getting Supabase client...');
    const supabase = getSupabaseServerClient(req);
    logDebug('PROJECT-ROUTES', 'Supabase client obtained', { hasClient: !!supabase });
    
    const user = req.user; // Assuming user is attached to request by auth middleware
    logDebug('PROJECT-ROUTES', 'User authentication status', { 
      isAuthenticated: !!user,
      userId: user ? user.id : 'No user'
    });
    
    // If no user authentication, return all projects for now
    if (!user) {
      logDebug('PROJECT-ROUTES', 'No user authentication - returning all projects');
      logDebug('PROJECT-ROUTES', 'Querying projects table with columns: id, name');
      
      const startTime = Date.now();
      const { data: projects, error: projectsError } = await supabase
        .from('projects')
        .select('id, name')
        .order('name');

      const queryTime = Date.now() - startTime;
      logDebug('PROJECT-ROUTES', 'Projects query completed', {
        queryTimeMs: queryTime,
        hasError: !!projectsError,
        projectCount: projects ? projects.length : 0
      });

      if (projectsError) {
        logDebug('PROJECT-ROUTES', 'ERROR: Query failed', {
          error: projectsError.message,
          code: projectsError.code,
          details: projectsError.details
        });
        throw projectsError;
      }
      
      logDebug('PROJECT-ROUTES', 'Successfully fetched projects', {
        count: projects?.length || 0,
        sampleProjects: projects ? projects.slice(0, 3) : []
      });
      
      logDebug('PROJECT-ROUTES', 'Sending response', {
        statusCode: 200,
        projectCount: projects?.length || 0
      });
      
      return res.json(projects || []);
    }
    
    // Authenticated user flow
    logDebug('PROJECT-ROUTES', 'User authenticated - getting company assignments');
    
    // Get user's companies from role assignments
    const startTime = Date.now();
    const { data: companies, error: companiesError } = await supabase
      .from('user_role_assignments')
      .select('company_id')
      .eq('user_id', user.id)
      .eq('is_active', true);

    const queryTime = Date.now() - startTime;
    logDebug('PROJECT-ROUTES', 'Company assignments query completed', {
      queryTimeMs: queryTime,
      hasError: !!companiesError,
      companyCount: companies ? companies.length : 0
    });

    if (companiesError) {
      logDebug('PROJECT-ROUTES', 'WARNING: Company assignments query failed, falling back to all projects', {
        error: companiesError.message
      });
      
      // Fallback to all projects if role assignments fail
      const { data: projects, error: projectsError } = await supabase
        .from('projects')
        .select('id, name')
        .order('name');

      if (projectsError) {
        logDebug('PROJECT-ROUTES', 'ERROR: Fallback query also failed', {
          error: projectsError.message
        });
        throw projectsError;
      }
      
      logDebug('PROJECT-ROUTES', 'Fallback successful', {
        projectCount: projects?.length || 0
      });
      
      return res.json(projects || []);
    }

    const companyIds = [...new Set(companies.map(c => c.company_id))].filter(Boolean);
    logDebug('PROJECT-ROUTES', 'Company IDs extracted', {
      totalCompanies: companies.length,
      uniqueCompanyIds: companyIds.length,
      companyIds: companyIds
    });

    if (companyIds.length === 0) {
      logDebug('PROJECT-ROUTES', 'No companies found for user, returning all projects');
      // Return all projects if no companies assigned
      const { data: projects, error: projectsError } = await supabase
        .from('projects')
        .select('id, name')
        .order('name');

      if (projectsError) {
        logDebug('PROJECT-ROUTES', 'ERROR: All projects query failed', {
          error: projectsError.message
        });
        throw projectsError;
      }
      
      logDebug('PROJECT-ROUTES', 'All projects query successful', {
        projectCount: projects?.length || 0
      });
      
      return res.json(projects || []);
    }

    // Get projects for these companies
    logDebug('PROJECT-ROUTES', 'Getting projects for user companies', {
      companyIds: companyIds
    });
    
    const projectQueryStart = Date.now();
    const { data: projects, error: projectsError } = await supabase
      .from('projects')
      .select('id, name, company_id')
      .in('company_id', companyIds)
      .order('name');

    const projectQueryTime = Date.now() - projectQueryStart;
    logDebug('PROJECT-ROUTES', 'Company-specific projects query completed', {
      queryTimeMs: projectQueryTime,
      hasError: !!projectsError,
      projectCount: projects ? projects.length : 0
    });

    if (projectsError) {
      logDebug('PROJECT-ROUTES', 'ERROR: Company-specific projects query failed', {
        error: projectsError.message,
        code: projectsError.code
      });
      throw projectsError;
    }

    logDebug('PROJECT-ROUTES', 'Sending company-specific projects response', {
      statusCode: 200,
      projectCount: projects?.length || 0,
      sampleProjects: projects ? projects.slice(0, 3) : []
    });
    
    res.json(projects || []);
  } catch (error) {
    logDebug('PROJECT-ROUTES', 'FATAL ERROR: Unhandled exception in projects route', {
      message: error.message,
      stack: error.stack,
      code: error.code
    });
    res.status(500).json({ 
      error: 'Failed to fetch projects', 
      details: error.message,
      timestamp: new Date().toISOString()
    });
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
