import { getSupabase } from '../utils/supabase-server-client.js';

class TravelController {
  // Helper function to get current user from request
  static getUserFromRequest(req) {
      // Check development mode first
    if (process.env.NODE_ENV === 'development') {
      return {
        id: '550e8400-e29b-41d4-a716-446655440000', // Valid UUID format for dev mode
        email: 'dev@localhost',
        name: 'Development User',
        role: 'developer'
      };
    }

    // In production, get from authentication (JWT, session, etc.)
    return req.user || null;
  }

  // Helper function to check if user can access travel requests
  static canAccessTravelRequests(user, isDevelopment = false) {
    if (isDevelopment) return true;
    if (!user) return false;
    return true; // All authenticated users can access travel requests
  }

  // Get all travel requests for the current user
  static async getTravelRequests(req, res) {
    try {
      console.log('[TravelController] getTravelRequests called');

      const supabase = getSupabase();
      const user = TravelController.getUserFromRequest(req);
      const isDev = process.env.NODE_ENV === 'development';

      console.log('[TravelController] Environment:', { isDev, userId: user?.id });

      // Check authentication
      if (!TravelController.canAccessTravelRequests(user, isDev) && !isDev) {
        return res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
      }

      let query = supabase
        .from('travel_requests')
        .select('*')
        .order('created_at', { ascending: false });

      // In production, filter by user_id (unless isDev mode and no user)
      if (!isDev && user?.id) {
        console.log('[TravelController] Production mode - filtering by user_id:', user.id);
        query = query.eq('user_id', user.id);
      } else if (isDev) {
        console.log('[TravelController] Development mode - applying dev filters');
        // In dev mode, fetch records for mock user OR null user_id
        if (user?.id) {
          const filterCondition = `user_id.eq.${user.id},user_id.is.null`;
          query = query.or(filterCondition);
        } else {
          // If no user ID, fetch records with null user_id
          query = query.is('user_id', null);
        }
      }

      // Apply optional filters
      const { status, purpose, limit } = req.query;
      if (status) {
        query = query.eq('status', status);
      }
      if (purpose) {
        query = query.ilike('purpose', `%${purpose}%`);
      }
      if (limit) {
        query = query.limit(parseInt(limit));
      }

      console.log('[TravelController] Executing query...');
      const { data, error } = await query;

      if (error) {
        console.error('[TravelController] Database error:', error);
        throw error;
      }

      console.log(`[TravelController] Found ${data?.length || 0} travel requests`);

      res.json({
        success: true,
        data: data || [],
        count: data?.length || 0,
        user: isDev ? { role: 'developer (dev mode)' } : { id: user?.id, role: user?.role }
      });
    } catch (error) {
      console.error('[TravelController] Error getting travel requests:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Get a single travel request by ID
  static async getTravelRequestById(req, res) {
    try {
      const { id } = req.params;
      console.log(`[TravelController] getTravelRequestById called with ID: ${id}`);

      const supabase = getSupabase();
      const user = TravelController.getUserFromRequest(req);
      const isDev = process.env.NODE_ENV === 'development';

      // Check authentication
      if (!TravelController.canAccessTravelRequests(user, isDev) && !isDev) {
        return res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
      }

      let query = supabase
        .from('travel_requests')
        .select('*')
        .eq('id', id);

      // Apply user filtering in production
      if (!isDev && user?.id) {
        query = query.eq('user_id', user.id);
      }

      const { data, error } = await query.single();

      if (error) {
        if (error.code === 'PGRST116') { // Not found
          return res.status(404).json({
            success: false,
            error: 'Travel request not found'
          });
        }
        throw error;
      }

      res.json({
        success: true,
        data: data
      });
    } catch (error) {
      console.error('[TravelController] Error getting travel request:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Create a new travel request
  static async createTravelRequest(req, res) {
    try {
      console.log('[TravelController] createTravelRequest called');

      const supabase = getSupabase();
      const user = TravelController.getUserFromRequest(req);
      const isDev = process.env.NODE_ENV === 'development';

      // Check authentication
      if (!TravelController.canAccessTravelRequests(user, isDev) && !isDev) {
        return res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
      }

      const requestData = {
        ...req.body,
        user_id: user?.id || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      console.log('[TravelController] Creating travel request:', requestData);

      const { data, error } = await supabase
        .from('travel_requests')
        .insert([requestData])
        .select()
        .single();

      if (error) {
        console.error('[TravelController] Database insert error:', error);
        throw error;
      }

      console.log('[TravelController] Travel request created successfully:', data.id);

      res.status(201).json({
        success: true,
        data: data,
        message: 'Travel request created successfully'
      });
    } catch (error) {
      console.error('[TravelController] Error creating travel request:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Update a travel request
  static async updateTravelRequest(req, res) {
    try {
      const { id } = req.params;
      console.log(`[TravelController] updateTravelRequest called for ID: ${id}`);

      const supabase = getSupabase();
      const user = TravelController.getUserFromRequest(req);
      const isDev = process.env.NODE_ENV === 'development';

      // Check authentication
      if (!TravelController.canAccessTravelRequests(user, isDev) && !isDev) {
        return res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
      }

      const updateData = {
        ...req.body,
        updated_at: new Date().toISOString()
      };

      let query = supabase
        .from('travel_requests')
        .update(updateData)
        .eq('id', id);

      // Apply user filtering in production (users can only update their own requests)
      if (!isDev && user?.id) {
        query = query.eq('user_id', user.id);
      }

      const { data, error } = await query.select().single();

      if (error) {
        if (error.code === 'PGRST116') {
          return res.status(404).json({
            success: false,
            error: 'Travel request not found'
          });
        }
        throw error;
      }

      console.log('[TravelController] Travel request updated successfully:', data.id);

      res.json({
        success: true,
        data: data,
        message: 'Travel request updated successfully'
      });
    } catch (error) {
      console.error('[TravelController] Error updating travel request:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Delete a travel request
  static async deleteTravelRequest(req, res) {
    try {
      const { id } = req.params;
      console.log(`[TravelController] deleteTravelRequest called for ID: ${id}`);

      const supabase = getSupabase();
      const user = TravelController.getUserFromRequest(req);
      const isDev = process.env.NODE_ENV === 'development';

      // Check authentication
      if (!TravelController.canAccessTravelRequests(user, isDev) && !isDev) {
        return res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
      }

      let query = supabase
        .from('travel_requests')
        .delete()
        .eq('id', id);

      // Apply user filtering in production (users can only delete their own requests)
      if (!isDev && user?.id) {
        query = query.eq('user_id', user.id);
      }

      const { error } = await query;

      if (error) {
        console.error('[TravelController] Database delete error:', error);
        throw error;
      }

      console.log('[TravelController] Travel request deleted successfully:', id);

      res.json({
        success: true,
        message: 'Travel request deleted successfully'
      });
    } catch (error) {
      console.error('[TravelController] Error deleting travel request:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Get travel templates for the current user
  static async getTravelTemplates(req, res) {
    try {
      console.log('[TravelController] getTravelTemplates called');

      const supabase = getSupabase();
      const user = TravelController.getUserFromRequest(req);
      const isDev = process.env.NODE_ENV === 'development';

      // Check authentication
      if (!TravelController.canAccessTravelRequests(user, isDev) && !isDev) {
        return res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
      }

      let query = supabase
        .from('travel_templates')
        .select('*')
        .order('created_at', { ascending: false });

      // Apply user filtering
      if (!isDev && user?.id) {
        const filterCondition = `user_id.eq.${user.id},user_id.is.null`;
        query = query.or(filterCondition);
      } else if (isDev) {
        // In dev mode, fetch all templates
        console.log('[TravelController] Development mode - fetching all templates');
      }

      const { data, error } = await query;

      if (error) {
        console.error('[TravelController] Database error fetching templates:', error);
        throw error;
      }

      console.log(`[TravelController] Found ${data?.length || 0} travel templates`);

      res.json({
        success: true,
        data: data || [],
        count: data?.length || 0
      });
    } catch (error) {
      console.error('[TravelController] Error getting travel templates:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Create a travel template
  static async createTravelTemplate(req, res) {
    try {
      console.log('[TravelController] createTravelTemplate called');

      const supabase = getSupabase();
      const user = TravelController.getUserFromRequest(req);
      const isDev = process.env.NODE_ENV === 'development';

      // Check authentication
      if (!TravelController.canAccessTravelRequests(user, isDev) && !isDev) {
        return res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
      }

      const templateData = {
        ...req.body,
        user_id: user?.id || null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('travel_templates')
        .insert([templateData])
        .select()
        .single();

      if (error) {
        console.error('[TravelController] Database insert error:', error);
        throw error;
      }

      console.log('[TravelController] Travel template created successfully:', data.id);

      res.status(201).json({
        success: true,
        data: data,
        message: 'Travel template created successfully'
      });
    } catch (error) {
      console.error('[TravelController] Error creating travel template:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Delete a travel template
  static async deleteTravelTemplate(req, res) {
    try {
      const { id } = req.params;
      console.log(`[TravelController] deleteTravelTemplate called for ID: ${id}`);

      const supabase = getSupabase();
      const user = TravelController.getUserFromRequest(req);
      const isDev = process.env.NODE_ENV === 'development';

      // Check authentication
      if (!TravelController.canAccessTravelRequests(user, isDev) && !isDev) {
        return res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
      }

      let query = supabase
        .from('travel_templates')
        .delete()
        .eq('id', id);

      // Apply user filtering in production (users can only delete their own templates)
      if (!isDev && user?.id) {
        query = query.eq('user_id', user.id);
      }

      const { error } = await query;

      if (error) {
        console.error('[TravelController] Database delete error:', error);
        throw error;
      }

      console.log('[TravelController] Travel template deleted successfully:', id);

      res.json({
        success: true,
        message: 'Travel template deleted successfully'
      });
    } catch (error) {
      console.error('[TravelController] Error deleting travel template:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

export default TravelController;
