# Organization & Contributor Documentation

This document provides comprehensive documentation for the organization and contributor system, including user management, access control, and multi-organization architecture.

## Overview

The organization and contributor system manages user identities, permissions, and organizational structures across the EPCM platform. It provides a foundation for multi-tenant support while currently operating in a single-organization mode.

## Current Architecture

### Single Organization Model
**Current Implementation**: All platform resources are assigned to **"Organisation - EPCM"**

### Organization Structure
```json
{
  "organization": {
    "id": "epcm-org-uuid",
    "name": "Organisation - EPCM",
    "type": "EPCM",
    "created_at": "2024-01-01T00:00:00Z",
    "is_active": true,
    "configuration": {
      "max_users": 1000,
      "max_pages": 50,
      "max_agents": 100,
      "max_storage_gb": 1000
    }
  }
}
```

## Contributor System

### Contributor Table Structure
**Purpose**: Stores user identities and organizational assignments  
**Key Columns**:
- id (uuid) - Primary key
- email (text) - Unique email address
- full_name (text) - User's full name
- organization_id (uuid) - Foreign key to organizations
- role (text) - User role (admin, editor, viewer)
- is_active (boolean) - Account status
- created_at (timestamp) - Creation time
- updated_at (timestamp) - Last update time
- last_login (timestamp) - Last login time

### Role-Based Access Control
| Role | Permissions | Description |
|------|-------------|-------------|
| **admin** | Full access | Complete platform control |
| **editor** | Read/Write | Can modify content and agents |
| **viewer** | Read-only | Can view but not modify |

## Multi-Organization Architecture (Future)

### Planned Organization Model
**Future Enhancement**: Support for multiple organizations with isolated resources

### Organization Types
- **EPCM**: Engineering, Procurement, Construction Management
- **Legal**: Law firms and legal departments
- **Finance**: Financial institutions and departments
- **Construction**: Construction companies and contractors
- **Government**: Public sector organizations

### Organization Hierarchy
```
Organization
├── Pages (many-to-many)
├── Agents (organization-specific)
├── Document Stores (isolated)
├── Contributors (organization-scoped)
└── Configurations (customizable)
```

## Access Control System

### Current Permission Model
**Organization-Scoped**: All permissions are currently scoped to "Organisation - EPCM"

### Permission Levels
- **Organization Level**: Organization-wide settings
- **Page Level**: Page-specific access and configurations
- **Agent Level**: Agent-specific permissions
- **Document Level**: Document access control

### RLS Policies
```sql
-- Organization isolation
CREATE POLICY "Users can only access their organization data"
ON all_tables FOR ALL
USING (
  organization_id = auth.jwt()->>'organization_id'
);

-- Contributor access control
CREATE POLICY "Users can access their own profile"
ON contributors FOR SELECT
USING (
  id = auth.jwt()->>'user_id'
);

-- Page access by organization
CREATE POLICY "Users can access pages in their organization"
ON pages FOR SELECT
USING (
  organization_id = auth.jwt()->>'organization_id'
);
```

## User Management

### User Registration
```javascript
// New user registration
POST /api/auth/register
{
  "email": "user@example.com",
  "full_name": "John Doe",
  "organization_id": "epcm-org-uuid",
  "role": "editor"
}

// User invitation
POST /api/auth/invite
{
  "email": "newuser@example.com",
  "role": "viewer",
  "organization_id": "epcm-org-uuid"
}
```

### User Authentication
```javascript
// Login endpoint
POST /api/auth/login
{
  "email": "user@example.com",
  "password": "secure_password"
}

// Token validation
GET /api/auth/validate
Headers: { "Authorization": "Bearer jwt_token" }
```

### User Profile Management
```javascript
// Update profile
PUT /api/users/{user_id}
{
  "full_name": "Updated Name",
  "preferences": {
    "theme": "dark",
    "notifications": true
  }
}

// Change role (admin only)
PUT /api/users/{user_id}/role
{
  "role": "admin"
}
```

## Organization Configuration

### Organization Settings
```json
{
  "organization": {
    "name": "Organization Name",
    "type": "EPCM",
    "settings": {
      "branding": {
        "logo_url": "https://example.com/logo.png",
        "primary_color": "#007bff",
        "secondary_color": "#6c757d"
      },
      "features": {
        "max_users": 100,
        "max_pages": 20,
        "max_agents": 50,
        "max_storage_gb": 500,
        "custom_agents": true,
        "api_access": true
      },
      "integrations": {
        "sso_provider": "google",
        "webhook_url": "https://example.com/webhook"
      }
    }
  }
}
```

### Organization Limits
| Resource | Free Tier | Pro Tier | Enterprise |
|----------|-----------|----------|------------|
| **Users** | 10 | 100 | Unlimited |
| **Pages** | 5 | 20 | Unlimited |
| **Agents** | 10 | 50 | Unlimited |
| **Storage** | 10GB | 500GB | Unlimited |
| **API Calls** | 1K/day | 50K/day | Unlimited |

## Security Features

### Authentication
- **JWT Tokens**: Secure token-based authentication
- **Refresh Tokens**: Automatic token refresh
- **Session Management**: Secure session handling
- **Password Policies**: Strong password requirements

### Authorization
- **Role-Based Access**: Granular permission control
- **Resource Scoping**: Organization-level isolation
- **API Rate Limiting**: Prevent abuse
- **Audit Logging**: Track all user actions

### Data Protection
- **Encryption at Rest**: Database encryption
- **Encryption in Transit**: HTTPS/TLS
- **PII Protection**: Personal information handling
- **GDPR Compliance**: Data protection regulations

## User Interface Integration

### User Dashboard
- **Organization Overview**: Organization statistics and usage
- **User Management**: Manage organization users
- **Page Management**: Configure organization pages
- **Agent Management**: Manage AI agents
- **Settings**: Organization configuration

### User Profile
- **Personal Information**: Name, email, preferences
- **Activity History**: Recent actions and sessions
- **Permissions**: Current role and access levels
- **API Keys**: Personal API access tokens

## API Integration

### Organization APIs
```javascript
// Get organization details
GET /api/organizations/{organization_id}

// Update organization settings
PUT /api/organizations/{organization_id}
{
  "name": "New Organization Name",
  "settings": { ... }
}

// Get organization users
GET /api/organizations/{organization_id}/users

// Add user to organization
POST /api/organizations/{organization_id}/users
{
  "email": "newuser@example.com",
  "role": "editor"
}
```

### User Management APIs
```javascript
// List all users (admin only)
GET /api/users

// Get user details
GET /api/users/{user_id}

// Update user profile
PUT /api/users/{user_id}

// Deactivate user
DELETE /api/users/{user_id}

// Reset user password
POST /api/users/{user_id}/reset-password
```

## Monitoring & Analytics

### User Analytics
- **Active Users**: Daily/Monthly active users
- **User Engagement**: Feature usage patterns
- **Session Analytics**: Login frequency and duration
- **Permission Usage**: Role-based feature access

### Organization Analytics
- **Resource Usage**: Storage, API calls, agent usage
- **Growth Metrics**: User growth and retention
- **Performance Metrics**: System performance by organization
- **Billing Metrics**: Usage-based billing data

### Monitoring Queries
```sql
-- User activity by organization
SELECT 
  o.name as organization,
  COUNT(DISTINCT c.id) as total_users,
  COUNT(DISTINCT CASE WHEN c.last_login > NOW() - INTERVAL '7 days' THEN c.id END) as active_users,
  AVG(EXTRACT(EPOCH FROM (NOW() - c.created_at))/86400) as avg_account_age_days
FROM organizations o
JOIN contributors c ON o.id = c.organization_id
WHERE o.is_active = true
GROUP BY o.id, o.name;

-- Organization resource usage
SELECT 
  o.name as organization,
  COUNT(DISTINCT p.id) as total_pages,
  COUNT(DISTINCT a.id) as total_agents,
  SUM(ds.storage_used_gb) as total_storage_gb,
  SUM(api_calls.count) as total_api_calls
FROM organizations o
LEFT JOIN pages p ON o.id = p.organization_id
LEFT JOIN agents_tracking a ON o.id = a.organization_id
LEFT JOIN document_stores ds ON o.id = ds.organization_id
LEFT JOIN api_usage api_calls ON o.id = api_calls.organization_id
WHERE o.is_active = true
GROUP BY o.id, o.name;
```

## Troubleshooting

### Common Issues
1. **User access denied**: Check organization membership and role
2. **Organization limits exceeded**: Review resource quotas
3. **Authentication failures**: Verify JWT tokens and session
4. **Permission errors**: Check role-based access control

### Debug Tools
```javascript
// Check user permissions
GET /api/auth/permissions

// Validate organization access
GET /api/organizations/{id}/validate

// Check user session
GET /api/auth/session

// Debug RLS policies
GET /api/debug/rls-check
```

## Best Practices

### User Management
- **Regular Audits**: Review user access regularly
- **Role Principle**: Grant minimum necessary permissions
- **Password Security**: Enforce strong password policies
- **Account Lifecycle**: Proper onboarding and offboarding

### Organization Setup
- **Clear Naming**: Use descriptive organization names
- **Proper Limits**: Set appropriate resource limits
- **Regular Monitoring**: Monitor usage and performance
- **Documentation**: Maintain organization documentation

### Security Practices
- **Regular Updates**: Keep security policies updated
- **Access Reviews**: Periodic access permission reviews
- **Incident Response**: Clear incident response procedures
- **Compliance**: Regular compliance audits

## Future Enhancements

### Planned Features
- **SSO Integration**: Single Sign-On support
- **Multi-Factor Authentication**: Enhanced security
- **API Key Management**: Programmatic access
- **Audit Trail**: Detailed audit logging

### Integration Roadmap
- **Directory Services**: Active Directory integration
- **OAuth Providers**: Google, Microsoft, GitHub login
- **SCIM Provisioning**: Automated user provisioning
- **Advanced Analytics**: Detailed usage analytics
