import { getSupabase } from '@common/js/auth/00175-supabase-client.js';
import { environment } from '@common/js/config/00200-environment.js';
import logger from '@common/js/utils/00200-logger.js';

class UserManagementService {
  constructor() {
    this.supabase = null;
    this.dummyData = this.generateDummyData();
  }

  // Generate dummy data for development mode
  generateDummyData() {
    return {
      users: [
        // Real users from CSV data
        {
          id: '22564dd8-9bcb-41c3-acc5-569e87551fd1',
          email: 'alistair.tennant@constructai.biz',
          status: 'active',
          role: 'admin',
          roles: ['admin'],
          companies: ['project-one-main', 'epcm-contractor'],
          personnel: {
            employee_id: 'EMP001',
            department: 'Administration',
            position: 'System Administrator',
            hire_date: '2023-01-15',
            employment_type: 'full-time'
          },
          created_at: '2023-01-15T10:00:00Z',
          updated_at: '2024-01-15T10:00:00Z'
        },
        {
          id: 'e71d98f5-2200-48ec-9862-3857b277b6a2',
          email: 'tennantalistair@gmail.com',
          status: 'active',
          role: 'admin',
          roles: ['admin'],
          companies: ['project-one-main', 'epcm-contractor'],
          personnel: {
            employee_id: 'EMP002',
            department: 'Administration',
            position: 'Project Administrator',
            hire_date: '2023-01-15',
            employment_type: 'full-time'
          },
          created_at: '2023-01-15T10:00:00Z',
          updated_at: '2024-01-15T10:00:00Z'
        },
        // Additional dummy users
        {
          id: '3',
          email: 'manager@project-one.com',
          status: 'active',
          role: 'manager',
          roles: ['manager', 'user'],
          companies: ['project-one-main'],
          personnel: {
            employee_id: 'EMP003',
            department: 'Operations',
            position: 'Operations Manager',
            hire_date: '2023-02-01',
            employment_type: 'full-time'
          },
          created_at: '2023-02-01T09:00:00Z',
          updated_at: '2024-02-01T09:00:00Z'
        },
        {
          id: '4',
          email: 'user@project-one.com',
          status: 'active',
          role: 'user',
          roles: ['user'],
          companies: ['project-one-main'],
          personnel: {
            employee_id: 'EMP004',
            department: 'Engineering',
            position: 'Engineer',
            hire_date: '2023-03-15',
            employment_type: 'full-time'
          },
          created_at: '2023-03-15T08:00:00Z',
          updated_at: '2024-03-15T08:00:00Z'
        },
        {
          id: '5',
          email: 'contractor@epcm.com',
          status: 'active',
          role: 'contractor',
          roles: ['contractor', 'user'],
          companies: ['epcm-contractor'],
          personnel: {
            employee_id: 'CON001',
            department: 'Construction',
            position: 'Site Supervisor',
            hire_date: '2023-04-01',
            employment_type: 'contract'
          },
          created_at: '2023-04-01T07:00:00Z',
          updated_at: '2024-04-01T07:00:00Z'
        },
        {
          id: '6',
          email: 'inactive@project-one.com',
          status: 'inactive',
          role: 'user',
          roles: ['user'],
          companies: ['project-one-main'],
          personnel: {
            employee_id: 'EMP005',
            department: 'Finance',
            position: 'Accountant',
            hire_date: '2023-01-01',
            employment_type: 'full-time'
          },
          created_at: '2023-01-01T09:00:00Z',
          updated_at: '2024-01-01T09:00:00Z'
        }
      ],
      roles: [
        { id: 'admin', name: 'admin' },
        { id: 'manager', name: 'manager' },
        { id: 'user', name: 'user' },
        { id: 'contractor', name: 'contractor' },
        { id: 'viewer', name: 'viewer' }
      ],
      companies: [
        { id: 'project-one-main', name: 'Project One Main Company' },
        { id: 'epcm-contractor', name: 'EPCM Contractor Ltd' },
        { id: 'government-agency', name: 'Government Regulatory Agency' },
        { id: 'environmental-consultant', name: 'Environmental Consultants Inc' }
      ]
    };
  }

  async init() {
    if (!this.supabase) {
      this.supabase = await getSupabase();
    }
    return this.supabase;
  }

  // Get all users with their roles and personnel info
  async getUsers() {
    try {
      // Always try to use the database first
      // if (environment.isLocal && environment.environment === 'development') {
      //   logger.info('🔧 Development mode: Returning dummy user data');
      //   return this.dummyData.users;
      // }

      await this.init();
      
      // Use separate queries since Supabase can't see the relationships
      // 1. Get all users
      const { data: users, error: usersError } = await this.supabase
        .from('user_management')
        .select('*')
        .order('created_at', { ascending: false });

      if (usersError) throw usersError;

      // 2. Get all role assignments
      const { data: roleAssignments, error: rolesError } = await this.supabase
        .from('user_role_assignments')
        .select('*')
        .eq('is_active', true);

      if (rolesError) throw rolesError;

      // 3. Get all personnel records
      const { data: personnelRecords, error: personnelError } = await this.supabase
        .from('personnel_records')
        .select('*');

      if (personnelError) throw personnelError;

      // 4. Combine the data manually
      return users.map(user => {
        const userRoles = roleAssignments.filter(ra => ra.user_id === user.user_id);
        const userPersonnel = personnelRecords.find(pr => pr.user_id === user.user_id);

        return {
          id: user.user_id,
          email: user.email,
          status: user.status,
          role: userRoles[0]?.role_name || 'user',
          roles: userRoles.map(r => r.role_name),
          companies: userRoles.filter(r => r.company_id).map(r => r.company_id),
          personnel: userPersonnel || null,
          created_at: user.created_at,
          updated_at: user.updated_at
        };
      });

    } catch (error) {
      logger.error('Error fetching users:', error);
      throw error;
    }
  }

  // Get available roles
  async getRoles() {
    try {
      // In development mode, return dummy data
      if (environment.isLocal && environment.environment === 'development') {
        logger.info('🔧 Development mode: Returning dummy role data');
        return this.dummyData.roles;
      }

      await this.init();
      
      // Get distinct roles from user_role_assignments
      const { data, error } = await this.supabase
        .from('user_role_assignments')
        .select('role_name')
        .order('role_name');

      if (error) throw error;

      // Get unique roles
      const uniqueRoles = [...new Set(data.map(r => r.role_name))];
      
      return uniqueRoles.map(role => ({
        id: role,
        name: role
      }));

    } catch (error) {
      logger.error('Error fetching roles:', error);
      // Return default roles if query fails
      return [
        { id: 'admin', name: 'admin' },
        { id: 'user', name: 'user' },
        { id: 'manager', name: 'manager' }
      ];
    }
  }

  // Get companies from both companies table and user_management employer field
  async getCompanies() {
    try {
      await this.init();
      
      // Use the available_companies view that combines both sources
      const { data, error } = await this.supabase
        .from('available_companies')
        .select('company_name')
        .order('company_name');

      if (error) {
        logger.warn('Available companies view not found, falling back to dummy data');
        return this.dummyData.companies;
      }

      // Transform to match expected format
      return data.map(company => ({
        id: company.company_name,
        name: company.company_name
      }));

    } catch (error) {
      logger.error('Error fetching companies:', error);
      // Fallback to dummy data
      return this.dummyData.companies;
    }
  }

  // Create a new user
  async createUser(email, role, employer = '', companyIds = []) {
    try {
      // In development mode, simulate user creation
      if (environment.isLocal && environment.environment === 'development') {
        logger.info('🔧 Development mode: Simulating user creation');
        const newUser = {
          id: Date.now().toString(),
          email: email,
          status: 'active',
          role: role,
          roles: [role],
          employer: employer,
          companies: companyIds,
          personnel: null,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        this.dummyData.users.push(newUser);
        logger.info(`User ${email} created successfully (dummy)`);
        return newUser;
      }

      await this.init();

      // Start a transaction-like operation
      const { data: { user }, error: authError } = await this.supabase.auth.admin.createUser({
        email: email,
        email_confirm: true
      });

      if (authError) throw authError;

      // Add to user_management table with employer field
      const { data: userMgmt, error: userMgmtError } = await this.supabase
        .from('user_management')
        .insert({
          user_id: user.id,
          email: email,
          status: 'active',
          employer: employer
        })
        .select()
        .single();

      if (userMgmtError) throw userMgmtError;

      // Add role assignments
      const roleAssignments = [];
      
      // Add primary role
      roleAssignments.push({
        user_id: user.id,
        role_name: role,
        is_active: true
      });

      // Add company-specific roles if provided
      companyIds.forEach(companyId => {
        roleAssignments.push({
          user_id: user.id,
          role_name: role,
          company_id: companyId,
          is_active: true
        });
      });

      const { error: roleError } = await this.supabase
        .from('user_role_assignments')
        .insert(roleAssignments);

      if (roleError) throw roleError;

      logger.info(`User ${email} created successfully`);
      return userMgmt;

    } catch (error) {
      logger.error('Error creating user:', error);
      throw error;
    }
  }

  // Update user details
  async updateUser(userId, updates) {
    try {
      // In development mode, simulate user update
      if (environment.isLocal && environment.environment === 'development') {
        logger.info('🔧 Development mode: Simulating user update');
        const user = this.dummyData.users.find(u => u.id === userId);
        if (user) {
          Object.assign(user, updates);
          user.updated_at = new Date().toISOString();
          logger.info(`User ${userId} updated successfully (dummy)`);
          return user;
        }
        throw new Error('User not found');
      }

      await this.init();

      // Update user_management table
      const { data, error } = await this.supabase
        .from('user_management')
        .update({
          email: updates.email,
          employer: updates.employer,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId)
        .select()
        .single();

      if (error) throw error;

      // Update role assignments if role changed
      if (updates.role) {
        // Deactivate existing roles
        await this.supabase
          .from('user_role_assignments')
          .update({ is_active: false })
          .eq('user_id', userId);

        // Add new role
        const { error: roleError } = await this.supabase
          .from('user_role_assignments')
          .insert({
            user_id: userId,
            role_name: updates.role,
            is_active: true
          });

        if (roleError) throw roleError;
      }

      logger.info(`User ${userId} updated successfully`);
      return data;

    } catch (error) {
      logger.error('Error updating user:', error);
      throw error;
    }
  }

  // Update user status
  async toggleUserStatus(userId) {
    try {
      // In development mode, simulate status toggle
      if (environment.isLocal && environment.environment === 'development') {
        logger.info('🔧 Development mode: Simulating user status toggle');
        const user = this.dummyData.users.find(u => u.id === userId);
        if (user) {
          user.status = user.status === 'active' ? 'inactive' : 'active';
          user.updated_at = new Date().toISOString();
          logger.info(`User ${userId} status changed to ${user.status} (dummy)`);
          return user;
        }
        throw new Error('User not found');
      }

      await this.init();

      // Get current status
      const { data: currentUser, error: fetchError } = await this.supabase
        .from('user_management')
        .select('status')
        .eq('user_id', userId)
        .single();

      if (fetchError) throw fetchError;

      const newStatus = currentUser.status === 'active' ? 'inactive' : 'active';

      const { data, error } = await this.supabase
        .from('user_management')
        .update({ status: newStatus })
        .eq('user_id', userId)
        .select()
        .single();

      if (error) throw error;

      logger.info(`User ${userId} status changed to ${newStatus}`);
      return data;

    } catch (error) {
      logger.error('Error toggling user status:', error);
      throw error;
    }
  }

  // Reset user password
  async resetUserPassword(userId) {
    try {
      // In development mode, simulate password reset
      if (environment.isLocal && environment.environment === 'development') {
        logger.info('🔧 Development mode: Simulating password reset');
        const user = this.dummyData.users.find(u => u.id === userId);
        if (user) {
          logger.info(`Password reset email sent to ${user.email} (dummy)`);
          return { success: true, message: 'Password reset email sent (simulated)' };
        }
        throw new Error('User not found');
      }

      await this.init();

      // Get user email
      const { data: userMgmt, error: fetchError } = await this.supabase
        .from('user_management')
        .select('email')
        .eq('user_id', userId)
        .single();

      if (fetchError) throw fetchError;

      // Send password reset email
      const { error } = await this.supabase.auth.resetPasswordForEmail(userMgmt.email);

      if (error) throw error;

      logger.info(`Password reset email sent to ${userMgmt.email}`);
      return { success: true, message: 'Password reset email sent' };

    } catch (error) {
      logger.error('Error resetting password:', error);
      throw error;
    }
  }

  // Remove user
  async removeUser(userId) {
    try {
      // In development mode, simulate user removal
      if (environment.isLocal && environment.environment === 'development') {
        logger.info('🔧 Development mode: Simulating user removal');
        const userIndex = this.dummyData.users.findIndex(u => u.id === userId);
        if (userIndex !== -1) {
          this.dummyData.users[userIndex].status = 'inactive';
          this.dummyData.users[userIndex].updated_at = new Date().toISOString();
          logger.info(`User ${userId} removed (soft delete, dummy)`);
          return this.dummyData.users[userIndex];
        }
        throw new Error('User not found');
      }

      await this.init();

      // Soft delete by setting status to inactive
      const { data, error } = await this.supabase
        .from('user_management')
        .update({ status: 'inactive' })
        .eq('user_id', userId)
        .select()
        .single();

      if (error) throw error;

      // Deactivate all role assignments
      const { error: roleError } = await this.supabase
        .from('user_role_assignments')
        .update({ is_active: false })
        .eq('user_id', userId);

      if (roleError) throw roleError;

      logger.info(`User ${userId} removed (soft delete)`);
      return data;

    } catch (error) {
      logger.error('Error removing user:', error);
      throw error;
    }
  }

  // Create personnel record
  async createPersonnelRecord(userId, personnelData) {
    try {
      await this.init();

      const { data, error } = await this.supabase
        .from('personnel_records')
        .insert({
          user_id: userId,
          ...personnelData
        })
        .select()
        .single();

      if (error) throw error;

      logger.info(`Personnel record created for user ${userId}`);
      return data;

    } catch (error) {
      logger.error('Error creating personnel record:', error);
      throw error;
    }
  }

  // Update personnel record
  async updatePersonnelRecord(userId, personnelData) {
    try {
      await this.init();

      const { data, error } = await this.supabase
        .from('personnel_records')
        .update(personnelData)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) throw error;

      logger.info(`Personnel record updated for user ${userId}`);
      return data;

    } catch (error) {
      logger.error('Error updating personnel record:', error);
      throw error;
    }
  }

  // Get personnel record by user ID
  async getPersonnelRecord(userId) {
    try {
      await this.init();

      const { data, error } = await this.supabase
        .from('personnel_records')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') throw error; // PGRST116 is "not found"

      return data;

    } catch (error) {
      logger.error('Error fetching personnel record:', error);
      throw error;
    }
  }
}

export default new UserManagementService();
