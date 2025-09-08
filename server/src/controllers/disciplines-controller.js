// Disciplines Controller for Template Creation - Enhanced Version
import { createClient } from '@supabase/supabase-js';

// Create Supabase client instance (for server-side use)
let supabaseInstance = null;

function getSupabaseClient() {
  if (!supabaseInstance) {
    try {
      // Get environment variables
      const supabaseUrl = process.env.SUPABASE_URL;
      const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;

      if (!supabaseUrl || !supabaseServiceKey) {
        console.error('[DisciplinesController] Supabase environment variables not set');
        throw new Error('Supabase environment variables not configured');
      }

      // Create Supabase client with service key for server-side operations
      supabaseInstance = createClient(supabaseUrl, supabaseServiceKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      });

      console.log('[DisciplinesController] Supabase client singleton created');
    } catch (error) {
      console.error('[DisciplinesController] Failed to create Supabase client:', error);
      throw error;
    }
  }

  return supabaseInstance;
}

// Organization-specific discipline cache
let disciplinesCache = {
  epcm: [],  // Default EPCM disciplines
  judicial: [],  // Judicial organization disciplines
  currentOrg: null,
  lastUpdated: null
};

// Refresh disciplines cache for a specific organization
async function refreshDisciplinesCache(organizationId = null) {
  try {
    console.log(`[DisciplinesController] Refreshing disciplines cache for organization: ${organizationId || 'default'}`);

    const supabase = getSupabaseClient();

    // Default to EPCM organization if no org specified
    const targetOrgId = organizationId || '90cd635a-380f-4586-a3b7-a09103b6df94'; // EPCM org ID

    // Fetch pages from main pages table (not public_pages)
    const { data, error } = await supabase
      .from('pages')
      .select(`
        page_id,
        page_prefix,
        page_name,
        page_slug,
        organisation_id,
        organisation_name,
        organisation_ids,
        sector_id,
        sector_name,
        parent_page_id,
        hierarchy_level,
        display_order,
        is_active,
        is_standard_link,
        is_virtual,
        created_at,
        updated_at
      `)
      .or((organizationId ?
        `(organisation_id.eq.${targetOrgId},organisation_ids.cs.{${targetOrgId}})` :
        `organisation_id.eq.${targetOrgId}`))  // Use EPCM as default
      .order('page_prefix');

    if (error) {
      console.error('[DisciplinesController] Cache refresh error:', error);
      return false;
    }

    // Update cache
    const cacheKey = organizationId === '90cd635a-380f-4586-a3b7-a09103b6df94' || !organizationId ? 'epcm' :
                     organizationId === '02477804-5d5b-416f-9068-33db504807b8' ? 'judicial' : 'currentOrg';

    disciplinesCache[cacheKey] = data || [];
    disciplinesCache.lastUpdated = new Date();

    console.log(`[DisciplinesController] Cache refreshed for ${cacheKey}: ${data?.length || 0} disciplines`);
    return true;

  } catch (error) {
    console.error('[DisciplinesController] Cache refresh failed:', error);
    return false;
  }
}

// Get disciplines for a specific organization (with caching)
function getDisciplinesForOrg(organizationId = null) {
  const supabase = getSupabaseClient();

  // Default to EPCM organization
  const targetOrgId = organizationId || '90cd635a-380f-4586-a3b7-a09103b6df94'; // EPCM org ID

  // Check if cache needs refresh (every 5 minutes or if org changed)
  const now = new Date();
  const cacheStale = !disciplinesCache.lastUpdated || (now - disciplinesCache.lastUpdated) > (5 * 60 * 1000);
  const orgChanged = disciplinesCache.currentOrg !== targetOrgId;

  if (cacheStale || orgChanged) {
    console.log(`[DisciplinesController] Cache stale (${cacheStale}) or org changed (${orgChanged}), refreshing`);
    // We need to refresh cache, but we'll do it synchronously for first load
    if (disciplinesCache.lastUpdated === null) {
      console.log('[DisciplinesController] First cache load - returning default EPCM disciplines');
      return disciplinesCache.epcm; // Return default cached data while refresh happens
    }
  }

  const cacheKey = targetOrgId === '90cd635a-380f-4586-a3b7-a09103b6df94' ? 'epcm' :
                   targetOrgId === '02477804-5d5b-416f-9068-33db504807b8' ? 'judicial' : 'epcm';

  return disciplinesCache[cacheKey] || [];
}

// New function to fetch from disciplines table (Phase 4 implementation)
async function getAllDisciplinesFromTable(req, res) {
  try {
    console.log('[DisciplinesController] Fetching disciplines from disciplines table...');

    // Check organization filtering parameter
    const organization_id = req.query.organization_id;
    console.log('[DisciplinesController] Organization filter request:', {
      organization_id: organization_id ? `${organization_id.substring(0, 8)}...` : 'NONE',
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      queryParams: Object.keys(req.query).length
    });

    const supabase = getSupabaseClient();
    console.log('[DisciplinesController] Supabase client:', supabase ? 'AVAILABLE' : 'UNDEFINED');

    if (!supabase) {
      const msg = 'Database connection not available - failed to create Supabase client';
      console.error('[DisciplinesController]', msg);
      return res.status(500).json({ error: 'Database connection error', details: msg });
    }

    // Query disciplines table directly (no transformation needed)
    let query = supabase
      .from('disciplines')
      .select('*')
      .eq('is_active', true);

    // Organization filtering
    if (organization_id) {
      query = query.or(`organization_id.eq.${organization_id},organization_ids.cs.{${organization_id}}`);
    } else {
      // Default to EPCM organization if no org specified
      const defaultOrgId = '90cd635a-380f-4586-a3b7-a09103b6df94';
      query = query.eq('organization_id', defaultOrgId);
    }

    const { data, error } = await query.order('code');

    if (error) {
      console.error('[DisciplinesController] Database query error:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
      });
      return res.status(500).json({
        error: 'Failed to fetch disciplines',
        details: error.message
      });
    }

    console.log(`[DisciplinesController] Found ${data.length} disciplines from disciplines table`);

    if (data.length > 0) {
      console.log('[DisciplinesController] Sample disciplines:', data.slice(0, 3).map(discipline =>
        `${discipline.code} - ${discipline.name}`
      ));

      console.log(`[DisciplinesController] Organization distribution in results:`, {
        sample_org_ids: [...new Set(data.map(d => d.organization_id).slice(0, 5))]
      });
    }

    // Return data directly (already in correct format)
    res.json(data);

  } catch (err) {
    console.error('[DisciplinesController] Unexpected error:', {
      message: err.message,
      stack: err.stack?.substring(0, 500),
      query_params: req.query,
      original_url: req.originalUrl
    });
    res.status(500).json({
      error: 'Internal server error',
      details: err.message
    });
  }
}

// Updated main function - try disciplines table first, fall back to pages
async function getAllDisciplines(req, res) {
  try {
    console.log('[DisciplinesController] Fetching all disciplines (trying disciplines table first)...');

    const supabase = getSupabaseClient();
    if (!supabase) {
      const msg = 'Database connection not available - failed to create Supabase client';
      console.error('[DisciplinesController]', msg);
      return res.status(500).json({ error: 'Database connection error', details: msg });
    }

    // Check if disciplines table exists and has data
    const { data: tableCheck, error: tableError } = await supabase
      .from('disciplines')
      .select('id')
      .limit(1);

    if (!tableError && tableCheck && tableCheck.length > 0) {
      console.log('[DisciplinesController] Disciplines table found, using it directly');
      return await getAllDisciplinesFromTable(req, res);
    } else {
      console.log('[DisciplinesController] Disciplines table not available, falling back to pages table');
      // Fall back to original implementation
      return await getAllDisciplinesFromPages(req, res);
    }
  } catch (err) {
    console.error('[DisciplinesController] Error checking disciplines table:', err);
    // Fall back to original implementation
    return await getAllDisciplinesFromPages(req, res);
  }
}

// Original implementation (renamed)
async function getAllDisciplinesFromPages(req, res) {
  try {
    console.log('[DisciplinesController] Fetching all disciplines from pages table...');

    // Check organization filtering parameter
    const organization_id = req.query.organization_id;
    console.log('[DisciplinesController] Organization filter request:', {
      organization_id: organization_id ? `${organization_id.substring(0, 8)}...` : 'NONE',
      requestMethod: req.method,
      requestUrl: req.originalUrl,
      queryParams: Object.keys(req.query).length
    });

    const supabase = getSupabaseClient();
    console.log('[DisciplinesController] Supabase client:', supabase ? 'AVAILABLE' : 'UNDEFINED');

    if (!supabase) {
      const msg = 'Database connection not available - failed to create Supabase client';
      console.error('[DisciplinesController]', msg);
      return res.status(500).json({ error: 'Database connection error', details: msg });
    }

    // Enhanced Caching Strategy:
    // Use cached disciplines data with automatic population for different organizations
    let disciplinesData;

    // Determine organization source
    const targetOrgId = organization_id || '90cd635a-380f-4586-a3b7-a09103b6df94'; // Default to EPCM
    const orgType = targetOrgId === '90cd635a-380f-4586-a3b7-a09103b6df94' ? 'EPCM' :
                   targetOrgId === '02477804-5d5b-416f-9068-33db504807b8' ? 'JUDICIAL' : 'EPCM (Default)';

    console.log(`[DisciplinesController] Target organization: ${orgType}`);

    // Check cache first
    disciplinesData = getDisciplinesForOrg(organization_id);

    if (disciplinesData.length === 0) {
      console.log('[DisciplinesController] No cached data available, performing live query...');

      // Fall back to live query if cache empty
      const { data, error } = await supabase
        .from('pages')  // Query main pages table (not public_pages)
        .select(`
          page_id,
          page_prefix,
          page_name,
          page_slug,
          organisation_id,
          organisation_name,
          organisation_ids,
          sector_id,
          sector_name,
          parent_page_id,
          hierarchy_level,
          display_order,
          is_active,
          is_standard_link,
          is_virtual,
          created_at,
          updated_at
        `)
        .or((organization_id ?
          `(organisation_id.eq.${targetOrgId},organisation_ids.cs.{${targetOrgId}})` :
          `organisation_id.eq.90cd635a-380f-4586-a3b7-a09103b6df94`))  // Default EPCM
        .order('page_prefix');

      if (error) {
        console.error('[DisciplinesController] Live query error:', {
          message: error.message,
          code: error.code,
          details: error.details,
          hint: error.hint
        });
        return res.status(500).json({
          error: 'Failed to fetch disciplines',
          details: error.message
        });
      }

      disciplinesData = data || [];
      console.log(`[DisciplinesController] Live query returned ${disciplinesData.length} pages`);

      // Update cache in background (don't wait for it)
      refreshDisciplinesCache(organization_id).catch(err =>
        console.log('[DisciplinesController] Background cache refresh failed:', err.message)
      );

    } else {
      console.log(`[DisciplinesController] Using cached data: ${disciplinesData.length} disciplines`);

      // Optionally trigger background refresh if cache is stale
      if (!disciplinesCache.lastUpdated || (new Date() - disciplinesCache.lastUpdated) > (5 * 60 * 1000)) {
        console.log('[DisciplinesController] Background cache refresh triggered');
        refreshDisciplinesCache(organization_id).catch(err =>
          console.log('[DisciplinesController] Background cache refresh failed:', err.message)
        );
      }
    }

    // Filter out system pages and transform to frontend format
    const filteredDisciplines = disciplinesData.filter(discipline => {
      const pageNumber = discipline.page_prefix || discipline.page_number;
      return !['00200', '03010'].includes(pageNumber) &&
             !pageNumber?.startsWith('E') &&
             !pageNumber?.startsWith('D');
    }).map(discipline => ({
      // Transform API format to frontend expectations
      id: discipline.page_id,
      name: discipline.page_name,
      code: discipline.page_prefix,
      slug: discipline.page_slug,
      organization_id: discipline.organisation_id,
      organization_name: discipline.organisation_name,
      sector_id: discipline.sector_id,
      sector_name: discipline.sector_name,
      organization_ids: discipline.organisation_ids,
      is_active: discipline.is_active,
      hierarchy_level: discipline.hierarchy_level,
      display_order: discipline.display_order,
      created_at: discipline.created_at,
      updated_at: discipline.updated_at
    }));

    console.log(`[DisciplinesController] After filtering system pages: ${filteredDisciplines.length} disciplines`);

    if (filteredDisciplines.length > 0) {
      console.log('[DisciplinesController] Sample disciplines:', filteredDisciplines.slice(0, 3).map(discipline =>
        `${discipline.page_prefix} - ${discipline.page_name}`
      ));

      console.log(`[DisciplinesController] Organization distribution in results:`, {
        organization_id: targetOrgId,
        sample_org_ids: [...new Set(filteredDisciplines.map(d => d.organisation_id).slice(0, 5))]
      });
    }

    // Return just the disciplines array for frontend compatibility
    res.json(filteredDisciplines);

  } catch (err) {
    console.error('[DisciplinesController] Unexpected error:', {
      message: err.message,
      stack: err.stack?.substring(0, 500),
      query_params: req.query,
      original_url: req.originalUrl
    });
    res.status(500).json({
      error: 'Internal server error',
      details: err.message
    });
  }
}

// Endpoint to manually refresh disciplines cache
async function refreshDisciplinesCacheEndpoint(req, res) {
  try {
    const organizationId = req.query.organization_id;
    console.log(`[DisciplinesController] Manual cache refresh requested for organization: ${organizationId || 'all'}`);

    const success = await refreshDisciplinesCache(organizationId);

    if (!organizationId) {
      // Refresh all caches
      await refreshDisciplinesCache('90cd635a-380f-4586-a3b7-a09103b6df94'); // EPCM
      await refreshDisciplinesCache('02477804-5d5b-416f-9068-33db504807b8'); // Judicial
    }

    res.json({
      success,
      message: `Disciplines cache ${success ? 'refreshed' : 'refresh failed'} for ${organizationId || 'all organizations'}`,
      timestamp: new Date().toISOString(),
      cache_status: {
        has_epcm: disciplinesCache.epcm.length > 0,
        has_judicial: disciplinesCache.judicial.length > 0,
        last_updated: disciplinesCache.lastUpdated?.toISOString()
      }
    });

  } catch (error) {
    console.error('[DisciplinesController] Cache refresh endpoint error:', error);
    res.status(500).json({ error: 'Cache refresh failed', details: error.message });
  }
}

export { getAllDisciplines, refreshDisciplinesCacheEndpoint };
