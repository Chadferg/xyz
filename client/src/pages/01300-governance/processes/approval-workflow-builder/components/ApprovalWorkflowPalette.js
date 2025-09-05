import React, { useState, useEffect } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { getSupabase } from '@common/js/auth/00175-supabase-client.js';

const DraggableComponent = ({ id, label, description, icon, defaultConfig, color }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id,
    data: {
      type: 'palette-item',
      label,
      defaultConfig
    }
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    opacity: isDragging ? 0.5 : 1,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`palette-component ${isDragging ? 'dragging' : ''} ${color ? `color-${color}` : ''}`}
      title={description}
    >
      <div className="component-icon">{icon}</div>
      <div className="component-label">{label}</div>
      <div className="component-description">{description}</div>
    </div>
  );
};

const ApprovalWorkflowPalette = () => {
  const [userRoles, setUserRoles] = useState([]);
  const [loadingRoles, setLoadingRoles] = useState(true);

  // Load user roles from database for active organization
  useEffect(() => {
    const loadOrganizationRoles = async () => {
      try {
        console.log('[ApprovalWorkflowPalette] Loading organization roles...');
        const supabase = await getSupabase();

        // First, get the active organization from the active entities
        let activeOrganization = null;
        let activeCompany = null;
        try {
          const { data: activeEntities } = await supabase
            .from('active_entities')
            .select('organisation_id, company_id')
            .limit(1);
          activeOrganization = activeEntities?.[0]?.organisation_id;
          activeCompany = activeEntities?.[0]?.company_id;
          console.log('[ApprovalWorkflowPalette] Active entities:', {
            organization: activeOrganization,
            company: activeCompany
          });
        } catch (error) {
          console.warn('[ApprovalWorkflowPalette] Could not get active entities:', error);
        }

        // If no active organization, show message to user
        if (!activeOrganization) {
          console.warn('[ApprovalWorkflowPalette] No active organization found');
          setUserRoles([
            'Organization Not Selected',
            'Please select an organization first'
          ]);
          setLoadingRoles(false);
          return;
        }

        // Query roles from the active organization
        let query = supabase
          .from('user_roles')
          .select('role, department_code, level');

        // If we have an active organization, filter by it
        if (activeOrganization) {
          query = query.eq('organization_id', activeOrganization);
        }

        const { data, error } = await query.order('role');

        if (error) {
          console.warn('[ApprovalWorkflowPalette] Error loading organization roles:', error);
          // Try fallback queries for organization roles
          await loadFallbackRoles(supabase, activeOrganization);
        } else {
          // Remove duplicates and format roles
          const uniqueRoles = [...new Set(data.map(item => item.role))];
          if (uniqueRoles.length === 0) {
            console.log('[ApprovalWorkflowPalette] No roles found for active organization, loading fallback roles');
            await loadFallbackRoles(supabase, activeOrganization);
          } else {
            console.log('[ApprovalWorkflowPalette] Loaded organization roles:', uniqueRoles);
            setUserRoles(uniqueRoles);
          }
        }
      } catch (error) {
        console.warn('[ApprovalWorkflowPalette] Failed to load organization roles, using fallbacks:', error);
        setUserRoles([
          'Procurement Manager',
          'Safety Officer',
          'Finance Director',
          'Quality Manager',
          'Project Director',
          'Compliance Officer',
          'Construction Manager',
          'Engineering Manager',
          'HR Manager',
          'IT Manager'
        ]);
      } finally {
        setLoadingRoles(false);
      }
    };

    const loadFallbackRoles = async (supabase, activeOrganization) => {
      try {
        console.log('[ApprovalWorkflowPalette] Loading fallback roles...');

        // Try to get roles from related tables
        const fallbackQueries = [
          // Try organization-specific roles from different tables
          supabase.from('organization_roles').select('role_name'),
          supabase.from('roles').select('name, role_type'),
          supabase.from('department_roles').select('role_name'),
          supabase.from('disciplines').select('name')
        ];

        for (const query of fallbackQueries) {
          try {
            const { data, error } = await query.limit(10);
            if (!error && data && data.length > 0) {
              const roles = data.map(item =>
                item.role_name || item.name || item.role_type || item.name
              ).filter(Boolean);
              if (roles.length > 0) {
                const uniqueRoles = [...new Set(roles)];
                console.log('[ApprovalWorkflowPalette] Found fallback roles:', uniqueRoles);
                setUserRoles(uniqueRoles);
                return;
              }
            }
          } catch (e) {
            continue;
          }
        }

        // Ultimate fallback - common business roles
        console.log('[ApprovalWorkflowPalette] Using ultimate fallback roles');
        setUserRoles([
          'Procurement Manager',
          'Safety Officer',
          'Finance Director',
          'Quality Manager',
          'Project Director',
          'Compliance Officer',
          'Construction Manager',
          'Engineering Manager',
          'HR Manager',
          'IT Manager',
          'Legal Counsel',
          'Operations Manager'
        ]);
      } catch (error) {
        console.error('[ApprovalWorkflowPalette] Fallback loading failed:', error);
        setUserRoles([
          'Procurement Manager',
          'Safety Officer',
          'Finance Director',
          'Quality Manager',
          'Project Director',
          'Compliance Officer'
        ]);
      }
    };

    loadOrganizationRoles();
  }, []);

  // Generate approver role components from user roles
  const generateApproverComponents = () => {
    // Handle special cases for organization not selected
    if (userRoles.includes('Organization Not Selected')) {
      return [{
        id: 'organization-warning',
        label: 'Organization Not Selected',
        description: 'Please select an organization to see available roles',
        icon: '⚠️',
        defaultConfig: {}
      }];
    }

    if (userRoles.includes('Please select an organization first')) {
      return [{
        id: 'organization-hint',
        label: 'Select Organization',
        description: 'Choose an organization to load available approver roles',
        icon: '🏢',
        defaultConfig: {}
      }];
    }

    return userRoles.map((role, index) => ({
      id: `approver-${role.toLowerCase().replace(/\s+/g, '-')}-${index}`,
      label: role,
      description: `${role} approval and review`,
      icon: getRoleIcon(role),
      defaultConfig: {
        required: true,
        timeoutHours: getDefaultTimeout(role),
        escalationHours: getDefaultEscalation(role),
        conditions: { role: role.toLowerCase().replace(/\s+/g, '-') }
      }
    }));
  };

  // Helper function to get appropriate icon for role
  const getRoleIcon = (role) => {
    const iconMap = {
      'Procurement Manager': '📋',
      'Safety Officer': '🛡️',
      'Finance Director': '💰',
      'Quality Manager': '✅',
      'Project Director': '🎯',
      'Compliance Officer': '⚖️',
      'Manager': '👔',
      'Director': '🏢',
      'Officer': '👮',
      'Supervisor': '👁️'
    };

    // Try to match role with known icons
    for (const [key, icon] of Object.entries(iconMap)) {
      if (role.toLowerCase().includes(key.toLowerCase())) {
        return icon;
      }
    }

    return '👤'; // Default icon
  };

  // Helper function to get default timeout based on role hierarchy
  const getDefaultTimeout = (role) => {
    const timeoutMap = {
      'Director': 72,
      'Finance Director': 36,
      'Compliance Officer': 48,
      'Manager': 48,
      'Officer': 24,
      'Supervisor': 24
    };

    for (const [key, timeout] of Object.entries(timeoutMap)) {
      if (role.toLowerCase().includes(key.toLowerCase())) {
        return timeout;
      }
    }

    return 48; // Default timeout
  };

  // Helper function to get default escalation
  const getDefaultEscalation = (role) => {
    return getDefaultTimeout(role) + 24; // 24 hours escalation buffer
  };

  const componentCategories = [
    {
      title: 'Approver Roles',
      color: 'primary',
      components: loadingRoles ? [
        {
          id: 'loading-roles',
          label: 'Loading Roles...',
          description: 'Fetching user roles from database',
          icon: '⏳',
          defaultConfig: {}
        }
      ] : generateApproverComponents()
    },
    {
      title: 'Conditional Logic',
      color: 'success',
      components: [
        {
          id: 'amount-threshold',
          label: 'Amount Threshold',
          description: 'Route based on document or contract amount',
          icon: '💵',
          defaultConfig: {
            condition: 'greater-than-equal',
            threshold: 5000,
            currency: 'GBP',
            operator: 'AND'
          }
        },
        {
          id: 'risk-level',
          label: 'Risk Level',
          description: 'Route based on risk assessment level',
          icon: '⚠️',
          defaultConfig: {
            condition: 'equals',
            riskLevel: 'medium',
            assessmentRequired: true,
            operator: 'OR'
          }
        },
        {
          id: 'department-filter',
          label: 'Department Filter',
          description: 'Route based on originating department',
          icon: '🏢',
          defaultConfig: {
            condition: 'in',
            departments: [],
            operator: 'AND'
          }
        },
        {
          id: 'document-type',
          label: 'Document Type',
          description: 'Route based on document classification',
          icon: '📄',
          defaultConfig: {
            condition: 'equals',
            documentTypes: [],
            operator: 'AND'
          }
        }
      ]
    },
    {
      title: 'Routing Elements',
      color: 'info',
      components: [
        {
          id: 'sequential-approval',
          label: 'Sequential Approval',
          description: 'Approvers approve in specified order',
          icon: '➡️',
          defaultConfig: {
            type: 'sequential',
            allRequired: true,
            requireAll: false,
            timeoutTotal: null
          }
        },
        {
          id: 'parallel-approval',
          label: 'Parallel Approval',
          description: 'Multiple approvers can review simultaneously',
          icon: '⏸️',
          defaultConfig: {
            type: 'parallel',
            minimumApprovals: 2,
            waitForAll: false,
            timeoutIndividual: 24
          }
        },
        {
          id: 'conditional-routing',
          label: 'Conditional Routing',
          description: 'Route based on previous approval outcomes',
          icon: '🔀',
          defaultConfig: {
            conditions: [],
            defaultRoute: null,
            maxBranches: 3
          }
        },
        {
          id: 'escalation-trigger',
          label: 'Escalation Trigger',
          description: 'Automatic escalation if approval not received',
          icon: '⏰',
          defaultConfig: {
            triggerHours: 48,
            escalateTo: 'supervisor',
            autoEscalate: true,
            notificationInterval: 8
          }
        }
      ]
    },
    {
      title: 'Specialized Approvals',
      color: 'warning',
      components: [
        {
          id: 'multi-department',
          label: 'Multi-Department',
          description: 'Approval spanning multiple departments',
          icon: '🏛️',
          defaultConfig: {
            departments: [],
            coordinator: null,
            unifiedApproval: false
          }
        },
        {
          id: 'external-approval',
          label: 'External Approval',
          description: 'Approval from external parties',
          icon: '🌐',
          defaultConfig: {
            externalParty: '',
            emailRequired: true,
            signingRequired: false
          }
        },
        {
          id: 'committee-approval',
          label: 'Committee Approval',
          description: 'Approval by committee members',
          icon: '👥',
          defaultConfig: {
            committee: [],
            quorum: 50,
            allowProxy: true
          }
        },
        {
          id: 'technical-review',
          label: 'Technical Review',
          description: 'Technical expert evaluation',
          icon: '🔬',
          defaultConfig: {
            expertise: [],
            complexityLevel: 'medium',
            peerReview: false
          }
        }
      ]
    },
    {
      title: 'Notifications & Rules',
      color: 'secondary',
      components: [
        {
          id: 'reminder-notification',
          label: 'Reminder Notification',
          description: 'Scheduled reminder notifications',
          icon: '🔔',
          defaultConfig: {
            initialDelay: 8,
            frequency: 'daily',
            channels: ['internal', 'email'],
            escalationLevel: 'soft'
          }
        },
        {
          id: 'approval-completion',
          label: 'Approval Completion',
          description: 'Trigger actions when approval completes',
          icon: '🎉',
          defaultConfig: {
            notifyAll: false,
            generateReport: true,
            triggerIntegration: false
          }
        },
        {
          id: 'rejection-handling',
          label: 'Rejection Handling',
          description: 'Process for handling rejected approvals',
          icon: '❌',
          defaultConfig: {
            allowResubmit: true,
            notifyOriginator: true,
            requireRevision: false
          }
        }
      ]
    }
  ];

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Filter components based on search and category
  const filteredCategories = componentCategories.map(category => ({
    ...category,
    components: category.components.filter(component =>
      component.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      component.description.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(category =>
    category.components.length > 0 &&
    (selectedCategory === 'all' || category.color === selectedCategory)
  );

  return (
    <div className="approval-workflow-palette">
      <div className="palette-header">
        <h3>Workflow Component Palette</h3>
        <p>Drag components to build your approval workflow</p>

        {/* Search Bar */}
        <div style={{ marginTop: '12px' }}>
          <input
            type="text"
            placeholder="Search components..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid #dee2e6',
              borderRadius: '6px',
              fontSize: '14px',
              outline: 'none'
            }}
          />
        </div>

        {/* Category Filter */}
        <div style={{
          display: 'flex',
          gap: '4px',
          marginTop: '8px',
          flexWrap: 'wrap'
        }}>
          <button
            onClick={() => setSelectedCategory('all')}
            style={{
              padding: '4px 8px',
              border: selectedCategory === 'all' ? '2px solid #007bff' : '1px solid #dee2e6',
              borderRadius: '4px',
              background: selectedCategory === 'all' ? '#e3f2fd' : '#fff',
              color: selectedCategory === 'all' ? '#007bff' : '#6c757d',
              fontSize: '12px',
              cursor: 'pointer',
              fontWeight: selectedCategory === 'all' ? '600' : '400'
            }}
          >
            All
          </button>
          <button
            onClick={() => setSelectedCategory('primary')}
            style={{
              padding: '4px 8px',
              border: selectedCategory === 'primary' ? '2px solid #007bff' : '1px solid #dee2e6',
              borderRadius: '4px',
              background: selectedCategory === 'primary' ? '#e3f2fd' : '#fff',
              color: selectedCategory === 'primary' ? '#007bff' : '#6c757d',
              fontSize: '12px',
              cursor: 'pointer',
              fontWeight: selectedCategory === 'primary' ? '600' : '400'
            }}
          >
            Approvers
          </button>
          <button
            onClick={() => setSelectedCategory('success')}
            style={{
              padding: '4px 8px',
              border: selectedCategory === 'success' ? '2px solid #28a745' : '1px solid #dee2e6',
              borderRadius: '4px',
              background: selectedCategory === 'success' ? '#d4edda' : '#fff',
              color: selectedCategory === 'success' ? '#28a745' : '#6c757d',
              fontSize: '12px',
              cursor: 'pointer',
              fontWeight: selectedCategory === 'success' ? '600' : '400'
            }}
          >
            Conditions
          </button>
          <button
            onClick={() => setSelectedCategory('info')}
            style={{
              padding: '4px 8px',
              border: selectedCategory === 'info' ? '2px solid #17a2b8' : '1px solid #dee2e6',
              borderRadius: '4px',
              background: selectedCategory === 'info' ? '#d1ecf1' : '#fff',
              color: selectedCategory === 'info' ? '#17a2b8' : '#6c757d',
              fontSize: '12px',
              cursor: 'pointer',
              fontWeight: selectedCategory === 'info' ? '600' : '400'
            }}
          >
            Routing
          </button>
          <button
            onClick={() => setSelectedCategory('warning')}
            style={{
              padding: '4px 8px',
              border: selectedCategory === 'warning' ? '2px solid #ffc107' : '1px solid #dee2e6',
              borderRadius: '4px',
              background: selectedCategory === 'warning' ? '#fff3cd' : '#fff',
              color: selectedCategory === 'warning' ? '#856404' : '#6c757d',
              fontSize: '12px',
              cursor: 'pointer',
              fontWeight: selectedCategory === 'warning' ? '600' : '400'
            }}
          >
            Special
          </button>
        </div>
      </div>

      <div className="palette-content" style={{
        height: 'calc(100vh - 420px)',
        overflowY: 'auto',
        overflowX: 'hidden',
        scrollbarWidth: 'thin',
        scrollbarColor: '#6c757d transparent'
      }}>
        {filteredCategories.map((category, categoryIndex) => (
          <div key={categoryIndex} className={`component-category category-${category.color}`}>
            <h4 className="category-title">{category.title} ({category.components.length})</h4>
            <div className="category-components">
              {category.components.length > 0 ? (
                category.components.map((component) => (
                  <DraggableComponent
                    key={component.id}
                    id={component.id}
                    label={component.label}
                    description={component.description}
                    icon={component.icon}
                    defaultConfig={component.defaultConfig}
                    color={category.color}
                  />
                ))
              ) : (
                <div style={{ padding: '8px', color: '#6c757d', fontStyle: 'italic' }}>
                  No components in this category
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="palette-footer">
        <div className="usage-hint">
          <strong>💡 Tips:</strong>
          <ul>
            <li>Start with approver roles and build the basic flow</li>
            <li>Add conditions to create smart routing rules</li>
            <li>Use routing elements for complex approval patterns</li>
            <li>Configure escalation triggers for critical approvals</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ApprovalWorkflowPalette;
