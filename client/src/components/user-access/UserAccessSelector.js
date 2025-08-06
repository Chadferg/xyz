import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Box, 
  Typography, 
  TextField, 
  Checkbox, 
  FormControlLabel, 
  Button, 
  Chip, 
  Grid, 
  Paper, 
  Divider,
  InputAdornment,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Collapse,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
// Using text-based icons instead of MUI icons to avoid dependency issues
// import SearchIcon from '@mui/icons-material/Search';
// import ClearIcon from '@mui/icons-material/Clear';
// import PersonIcon from '@mui/icons-material/Person';
// import GroupIcon from '@mui/icons-material/Group';
// import ExpandLessIcon from '@mui/icons-material/ExpandLess';
// import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import supabaseClientModule from "@common/js/auth/00175-supabase-client.js";

const UserAccessSelector = ({ 
  selectedUsers = [], 
  onSelectionChange, 
  title = "User Access Control",
  maxHeight = 400,
  showDepartmentFilter = true,
  showRoleFilter = true 
}) => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState('all');
  const [expandedDepartments, setExpandedDepartments] = useState({});
  const [supabaseClient, setSupabaseClient] = useState(null);

  // Department and role options
  const departments = [
    { value: 'all', label: 'All Departments' },
    { value: 'admin', label: 'Administration' },
    { value: 'hr', label: 'Human Resources' },
    { value: 'finance', label: 'Finance' },
    { value: 'construction', label: 'Construction' },
    { value: 'engineering', label: 'Engineering' },
    { value: 'safety', label: 'Safety' },
    { value: 'procurement', label: 'Procurement' },
    { value: 'quality', label: 'Quality Assurance' },
    { value: 'it', label: 'Information Technology' },
    { value: 'legal', label: 'Legal' },
    { value: 'operations', label: 'Operations' },
    { value: 'logistics', label: 'Logistics' },
  ];

  const roles = [
    { value: 'all', label: 'All Roles' },
    { value: 'admin', label: 'Administrator' },
    { value: 'manager', label: 'Manager' },
    { value: 'supervisor', label: 'Supervisor' },
    { value: 'specialist', label: 'Specialist' },
    { value: 'coordinator', label: 'Coordinator' },
    { value: 'analyst', label: 'Analyst' },
    { value: 'technician', label: 'Technician' },
    { value: 'assistant', label: 'Assistant' },
    { value: 'viewer', label: 'Viewer' },
  ];

  // Initialize Supabase client
  useEffect(() => {
    let isMounted = true;
    const initializeClient = async () => {
      try {
        console.log("[UserAccessSelector] Attempting to get Supabase client...");
        const client = await supabaseClientModule.getSupabase();
        if (client && typeof client.from === 'function' && isMounted) {
          console.log("[UserAccessSelector] Setting Supabase client state.");
          setSupabaseClient(client);
        } else if (isMounted) {
          console.error("[UserAccessSelector] Failed to get valid Supabase client instance.");
        }
      } catch (error) {
        console.error("[UserAccessSelector] Error initializing Supabase client:", error);
        if (isMounted) setError("Failed to initialize database connection");
      }
    };
    initializeClient();
    return () => { isMounted = false; };
  }, []);

  // Fetch users from Supabase
  useEffect(() => {
    if (!supabaseClient) return;

    const fetchUsers = async () => {
      try {
        setLoading(true);
        console.log("[UserAccessSelector] Fetching users from Supabase...");
        
        // Fetch user profiles with company information
        const { data: profiles, error: profilesError } = await supabaseClient
          .from('user_profiles')
          .select(`
            id,
            email,
            role,
            active,
            created_at,
            companies (
              id,
              name
            )
          `)
          .eq('active', true)
          .order('email');

        if (profilesError) throw profilesError;

        // Transform the data to include department information
        const transformedUsers = profiles.map(profile => ({
          id: profile.id,
          email: profile.email,
          name: profile.email.split('@')[0], // Extract name from email
          role: profile.role || 'viewer',
          department: getDepartmentFromRole(profile.role),
          company: profile.companies?.name || 'Unknown',
          companyId: profile.companies?.id,
          active: profile.active,
          created_at: profile.created_at
        }));

        setUsers(transformedUsers);
        console.log(`[UserAccessSelector] Loaded ${transformedUsers.length} users`);
      } catch (err) {
        console.error("[UserAccessSelector] Error fetching users:", err);
        setError(`Failed to load users: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [supabaseClient]);

  // Helper function to determine department from role
  const getDepartmentFromRole = (role) => {
    if (!role) return 'admin';
    
    const roleMapping = {
      'admin': 'admin',
      'hr_manager': 'hr',
      'finance_manager': 'finance',
      'construction_manager': 'construction',
      'engineering_manager': 'engineering',
      'safety_manager': 'safety',
      'procurement_manager': 'procurement',
      'quality_manager': 'quality',
      'it_manager': 'it',
      'legal_manager': 'legal',
      'operations_manager': 'operations',
      'logistics_manager': 'logistics',
    };

    return roleMapping[role] || 'admin';
  };

  // Filter users based on search term, department, and role
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      const matchesSearch = !searchTerm || 
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.company.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesDepartment = departmentFilter === 'all' || user.department === departmentFilter;
      const matchesRole = roleFilter === 'all' || user.role === roleFilter;
      
      return matchesSearch && matchesDepartment && matchesRole;
    });
  }, [users, searchTerm, departmentFilter, roleFilter]);

  // Group users by department
  const usersByDepartment = useMemo(() => {
    const grouped = {};
    filteredUsers.forEach(user => {
      const dept = user.department;
      if (!grouped[dept]) {
        grouped[dept] = [];
      }
      grouped[dept].push(user);
    });
    return grouped;
  }, [filteredUsers]);

  // Handle user selection
  const handleUserToggle = useCallback((userId) => {
    const newSelection = selectedUsers.includes(userId)
      ? selectedUsers.filter(id => id !== userId)
      : [...selectedUsers, userId];
    
    onSelectionChange(newSelection);
  }, [selectedUsers, onSelectionChange]);

  // Handle select all in department
  const handleSelectAllInDepartment = useCallback((department) => {
    const deptUsers = usersByDepartment[department] || [];
    const deptUserIds = deptUsers.map(user => user.id);
    const allSelected = deptUserIds.every(id => selectedUsers.includes(id));
    
    let newSelection;
    if (allSelected) {
      // Deselect all in department
      newSelection = selectedUsers.filter(id => !deptUserIds.includes(id));
    } else {
      // Select all in department
      newSelection = [...new Set([...selectedUsers, ...deptUserIds])];
    }
    
    onSelectionChange(newSelection);
  }, [usersByDepartment, selectedUsers, onSelectionChange]);

  // Handle department expansion
  const handleDepartmentToggle = useCallback((department) => {
    setExpandedDepartments(prev => ({
      ...prev,
      [department]: !prev[department]
    }));
  }, []);

  // Clear search
  const handleClearSearch = useCallback(() => {
    setSearchTerm('');
  }, []);

  // Get selected user details for display
  const selectedUserDetails = useMemo(() => {
    return users.filter(user => selectedUsers.includes(user.id));
  }, [users, selectedUsers]);

  if (loading) {
    return (
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Typography>Loading users...</Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ p: 2 }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h6" gutterBottom>
        {title}
      </Typography>
      
      {/* Search and Filters */}
      <Box sx={{ mb: 2 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search users by name, email, or company..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    🔍
                  </InputAdornment>
                ),
                endAdornment: searchTerm && (
                  <InputAdornment position="end">
                    <IconButton size="small" onClick={handleClearSearch}>
                      ✕
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          
          {showDepartmentFilter && (
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Department</InputLabel>
                <Select
                  value={departmentFilter}
                  label="Department"
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                >
                  {departments.map((dept) => (
                    <MenuItem key={dept.value} value={dept.value}>
                      {dept.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          )}
          
          {showRoleFilter && (
            <Grid item xs={12} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel>Role</InputLabel>
                <Select
                  value={roleFilter}
                  label="Role"
                  onChange={(e) => setRoleFilter(e.target.value)}
                >
                  {roles.map((role) => (
                    <MenuItem key={role.value} value={role.value}>
                      {role.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          )}
        </Grid>
      </Box>

      <Grid container spacing={2}>
        {/* Available Users */}
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2, maxHeight, overflow: 'auto' }}>
            <Typography variant="subtitle1" gutterBottom>
              Available Users ({filteredUsers.length})
            </Typography>
            
            <List dense>
              {Object.entries(usersByDepartment).map(([department, deptUsers]) => {
                const deptLabel = departments.find(d => d.value === department)?.label || department;
                const isExpanded = expandedDepartments[department] !== false; // Default to expanded
                const selectedInDept = deptUsers.filter(user => selectedUsers.includes(user.id)).length;
                
                return (
                  <React.Fragment key={department}>
                    <ListItem
                      button
                      onClick={() => handleDepartmentToggle(department)}
                      sx={{ 
                        backgroundColor: 'rgba(0, 0, 0, 0.04)',
                        borderRadius: 1,
                        mb: 1
                      }}
                    >
                      <ListItemIcon>
                        👥
                      </ListItemIcon>
                      <ListItemText
                        primary={`${deptLabel} (${selectedInDept}/${deptUsers.length})`}
                        secondary={`${selectedInDept} selected`}
                      />
                      <Button
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectAllInDepartment(department);
                        }}
                      >
                        {selectedInDept === deptUsers.length ? 'Deselect All' : 'Select All'}
                      </Button>
                      {isExpanded ? '▲' : '▼'}
                    </ListItem>
                    
                    <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                      {deptUsers.map((user) => (
                        <ListItem key={user.id} sx={{ pl: 4 }}>
                          <ListItemIcon>
                            <Checkbox
                              checked={selectedUsers.includes(user.id)}
                              onChange={() => handleUserToggle(user.id)}
                            />
                          </ListItemIcon>
                          <ListItemIcon>
                            👤
                          </ListItemIcon>
                          <ListItemText
                            primary={user.email}
                            secondary={`${user.role} • ${user.company}`}
                          />
                        </ListItem>
                      ))}
                    </Collapse>
                  </React.Fragment>
                );
              })}
              
              {Object.keys(usersByDepartment).length === 0 && (
                <ListItem>
                  <ListItemText primary="No users found matching the current filters." />
                </ListItem>
              )}
            </List>
          </Paper>
        </Grid>

        {/* Selected Users */}
        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2, maxHeight, overflow: 'auto' }}>
            <Typography variant="subtitle1" gutterBottom>
              Selected Users ({selectedUsers.length})
            </Typography>
            
            {selectedUserDetails.length > 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {selectedUserDetails.map((user) => (
                  <Chip
                    key={user.id}
                    label={`${user.email} (${user.role})`}
                    onDelete={() => handleUserToggle(user.id)}
                    size="small"
                    variant="outlined"
                  />
                ))}
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No users selected. Select users from the left panel to grant access to this document.
              </Typography>
            )}
            
            {selectedUsers.length > 0 && (
              <Box sx={{ mt: 2 }}>
                <Button
                  variant="outlined"
                  size="small"
                  onClick={() => onSelectionChange([])}
                  fullWidth
                >
                  Clear All Selections
                </Button>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default UserAccessSelector;
