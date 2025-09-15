import { getSupabase } from '../utils/supabase-server-client.js';

class PromptsController {
  // RBAC Helper Functions
  static getUserRole(req) {
    // Check if dev mode is enabled (allows access to both system and user prompts)
    if (process.env.NODE_ENV === 'development') {
      return 'developer';
    }

    // In production, check user role from authentication
    // This would typically come from JWT token or session
    const userRole = req.headers['x-user-role'] || req.user?.role || 'user';
    return userRole;
  }

  static canAccessPrompt(userRole, promptRoleType, accessPermissions) {
    // Developers can access everything in dev mode
    if (userRole === 'developer' && process.env.NODE_ENV === 'development') {
      return true;
    }

    // Developers in production have access to system prompts
    if (userRole === 'developer' || userRole === 'admin') {
      return true;
    }

    // Users can only access user prompts they have permission for
    if (promptRoleType === 'user') {
      const permissions = accessPermissions || {};

      // Check user permissions for user prompts
      if (userRole === 'user') {
        return permissions.user_can_edit !== false; // Default to true if not explicitly set
      }
    }

    return false;
  }

  static canCreatePrompt(userRole, promptRoleType) {
    // Developers can create both types in dev mode
    if (userRole === 'developer' && process.env.NODE_ENV === 'development') {
      return true;
    }

    // Developers and admins can create system prompts
    if (userRole === 'developer' || userRole === 'admin') {
      return true;
    }

    // Regular users can only create user prompts (and generally shouldn't)
    if (userRole === 'user' && promptRoleType === 'user') {
      return false; // Users can't create user prompts to prevent spam/abuse
    }

    return false;
  }

  static canEditPrompt(userRole, promptRoleType, accessPermissions, promptOwnerId, userId) {
    // Developers can edit everything in dev mode
    if (userRole === 'developer' && process.env.NODE_ENV === 'development') {
      return true;
    }

    // Owners can edit their own prompts
    if (promptOwnerId && userId && promptOwnerId === userId) {
      return true;
    }

    // Developers and admins can edit system prompts
    if ((userRole === 'developer' || userRole === 'admin') && promptRoleType === 'system') {
      return true;
    }

    // Users can edit user prompts if they have permission
    if (userRole === 'user' && promptRoleType === 'user') {
      const permissions = accessPermissions || {};
      return permissions.user_can_edit !== false; // Default to true
    }

    return false;
  }

  static canDeletePrompt(userRole, promptRoleType, promptOwnerId, userId) {
    // Developers can delete everything in dev mode
    if (userRole === 'developer' && process.env.NODE_ENV === 'development') {
      return true;
    }

    // Owners can delete their own prompts (unless it's a system prompt)
    if (promptOwnerId && userId && promptOwnerId === userId && promptRoleType !== 'system') {
      return true;
    }

    // Only admin/developer can delete system prompts
    if (userRole === 'developer' || userRole === 'admin') {
      return true;
    }

    return false;
  }
  // Get all prompts with filtering options and RBAC
  static async getPrompts(req, res) {
    try {
      const supabase = getSupabase();
      const userRole = PromptsController.getUserRole(req);
      const userId = req.headers['x-user-id'] || req.user?.id;

      let query = supabase
        .from('prompts')
        .select('*')
        .order('created_at', { ascending: false });

      // Apply filters if provided
      const { organization_id, sector_id, type, category, role_type } = req.query;

      if (organization_id) {
        query = query.eq('organization_id', organization_id);
      }

      if (sector_id) {
        query = query.eq('sector_id', sector_id);
      }

      if (type) {
        query = query.eq('type', type);
      }

      if (category) {
        query = query.eq('category', category);
      }

      if (role_type) {
        query = query.eq('role_type', role_type);
      }

      const { data, error } = await query;

      if (error) throw error;

      // Apply RBAC filtering
      const filteredData = data.filter(prompt => {
        return PromptsController.canAccessPrompt(userRole, prompt.role_type, prompt.access_permissions);
      });

      res.json({
        success: true,
        data: filteredData,
        count: filteredData.length,
        userRole: userRole,
        isDevMode: userRole === 'developer' && process.env.NODE_ENV === 'development'
      });
    } catch (error) {
      console.error('Error fetching prompts:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Get a specific prompt by ID
  static async getPromptById(req, res) {
    try {
      const { id } = req.params;
      const supabase = getSupabase();

      const { data, error } = await supabase
        .from('prompts')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      if (!data) {
        return res.status(404).json({
          success: false,
          error: 'Prompt not found'
        });
      }

      res.json({
        success: true,
        data: data
      });
    } catch (error) {
      console.error('Error fetching prompt:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Get a specific prompt by key (used by PromptsService)
  static async getPromptByKey(req, res) {
    try {
      const { key } = req.params;
      const supabase = getSupabase();

      console.log('🔍 [PromptsController] Looking for prompt with key:', key);

      const { data, error } = await supabase
        .from('prompts')
        .select('*')
        .eq('key', key)
        .single();

      if (error) {
        console.error('Database error fetching prompt by key:', error);
        throw error;
      }

      if (!data) {
        console.warn('⚠️ [PromptsController] No prompt found with key:', key);
        return res.status(404).json({
          success: false,
          error: `Prompt not found with key: ${key}`
        });
      }

      console.log('✅ [PromptsController] Found prompt:', data.name, '(ID:', data.id, ')');

      res.json({
        success: true,
        data: data
      });
    } catch (error) {
      console.error('Error fetching prompt by key:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Create a new prompt with RBAC
  static async createPrompt(req, res) {
    try {
      const {
        name,
        content,
        organization_id,
        sector_id,
        type,
        category,
        description,
        tags,
        is_active = true,
        metadata = {},
        role_type = 'user', // Default to user prompts
        access_permissions = {}
      } = req.body;

      // Validation
      if (!name || !content) {
        return res.status(400).json({
          success: false,
          error: 'Name and content are required'
        });
      }

      const userRole = PromptsController.getUserRole(req);
      const userId = req.headers['x-user-id'] || req.user?.id;

      // RBAC Check: Can this user create this type of prompt?
      if (!PromptsController.canCreatePrompt(userRole, role_type)) {
        return res.status(403).json({
          success: false,
          error: `Insufficient permissions to create ${role_type} prompts`
        });
      }

      // Set default access permissions based on role_type
      const defaultPermissions = role_type === 'system'
        ? {
            dev_can_access: true,
            user_can_edit: false,
            user_can_create: false,
            user_can_delete: false,
            dev_can_modify_permissions: true
          }
        : {
            dev_can_access: true,
            user_can_edit: true,
            user_can_create: false, // Users can't create new prompts
            user_can_delete: false,
            dev_can_modify_permissions: true
          };

      // Use provided permissions or defaults
      const finalPermissions = { ...defaultPermissions, ...access_permissions };

      const supabase = getSupabase();

      const newPrompt = {
        name: name.trim(),
        content: content.trim(),
        organization_id,
        sector_id,
        type: type || 'general',
        category: category || 'default',
        description: description || '',
        tags: tags || [],
        is_active,
        metadata,
        role_type,
        access_permissions: finalPermissions,
        created_by: userId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('prompts')
        .insert(newPrompt)
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        data: data,
        message: 'Prompt created successfully'
      });
    } catch (error) {
      console.error('Error creating prompt:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Update an existing prompt with RBAC
  static async updatePrompt(req, res) {
    try {
      const { id } = req.params;
      const {
        name,
        content,
        organization_id,
        sector_id,
        type,
        category,
        description,
        tags,
        is_active,
        metadata,
        access_permissions
      } = req.body;

      const supabase = getSupabase();
      const userRole = PromptsController.getUserRole(req);
      const userId = req.headers['x-user-id'] || req.user?.id;

      // Check if prompt exists and get its current data for RBAC check
      const { data: existingPrompt, error: fetchError } = await supabase
        .from('prompts')
        .select('*')
        .eq('id', id)
        .single();

      if (fetchError || !existingPrompt) {
        return res.status(404).json({
          success: false,
          error: 'Prompt not found'
        });
      }

      // RBAC Check: Can this user edit this prompt?
      if (!PromptsController.canEditPrompt(userRole, existingPrompt.role_type, existingPrompt.access_permissions, existingPrompt.created_by, userId)) {
        return res.status(403).json({
          success: false,
          error: `Insufficient permissions to edit this prompt`
        });
      }

      const updateData = {
        updated_at: new Date().toISOString()
      };

      // Only update fields that are provided
      if (name !== undefined) updateData.name = name.trim();
      if (content !== undefined) updateData.content = content.trim();
      if (organization_id !== undefined) updateData.organization_id = organization_id;
      if (sector_id !== undefined) updateData.sector_id = sector_id;
      if (type !== undefined) updateData.type = type;
      if (category !== undefined) updateData.category = category;
      if (description !== undefined) updateData.description = description;
      if (tags !== undefined) updateData.tags = tags;
      if (is_active !== undefined) updateData.is_active = is_active;
      if (metadata !== undefined) updateData.metadata = metadata;

      // Only developers/admin can update access permissions
      if (access_permissions !== undefined && (userRole === 'developer' || userRole === 'admin')) {
        updateData.access_permissions = access_permissions;
      }

      const { data, error } = await supabase
        .from('prompts')
        .update(updateData)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      res.json({
        success: true,
        data: data,
        message: 'Prompt updated successfully'
      });
    } catch (error) {
      console.error('Error updating prompt:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Delete a prompt with RBAC
  static async deletePrompt(req, res) {
    try {
      const { id } = req.params;
      const supabase = getSupabase();
      const userRole = PromptsController.getUserRole(req);
      const userId = req.headers['x-user-id'] || req.user?.id;

      // Check if prompt exists and get its data for RBAC check
      const { data: existingPrompt, error: fetchError } = await supabase
        .from('prompts')
        .select('*')
        .eq('id', id)
        .single();

      if (fetchError || !existingPrompt) {
        return res.status(404).json({
          success: false,
          error: 'Prompt not found'
        });
      }

      // RBAC Check: Can this user delete this prompt?
      if (!PromptsController.canDeletePrompt(userRole, existingPrompt.role_type, existingPrompt.created_by, userId)) {
        return res.status(403).json({
          success: false,
          error: `Insufficient permissions to delete this prompt`
        });
      }

      const { error } = await supabase
        .from('prompts')
        .delete()
        .eq('id', id);

      if (error) throw error;

      res.json({
        success: true,
        message: 'Prompt deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting prompt:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  // Search prompts
  static async searchPrompts(req, res) {
    try {
      const { query, limit = 50 } = req.query;
      const supabase = getSupabase();

      if (!query) {
        return res.status(400).json({
          success: false,
          error: 'Search query is required'
        });
      }

      let dbQuery = supabase
        .from('prompts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(limit);

      // Search in name, content, description, and tags
      const searchTerms = query.toLowerCase().split(' ');
      
      for (const term of searchTerms) {
        dbQuery = dbQuery.or(
          `name.ilike.%${term}%,content.ilike.%${term}%,description.ilike.%${term}%,tags.cs.{${term}}`
        );
      }

      const { data, error } = await dbQuery;

      if (error) throw error;

      res.json({
        success: true,
        data: data,
        count: data.length
      });
    } catch (error) {
      console.error('Error searching prompts:', error);
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

export default PromptsController;
