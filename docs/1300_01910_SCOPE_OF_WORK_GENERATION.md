# Scope of Work Generation Page Documentation (1300.01910)

## Table of Contents
- [1. Overview](#1-overview)
- [2. Implementation Details](#2-implementation-details)
- [3. Database Schema](#3-database-schema)
- [4. Component Structure](#4-component-structure)
- [5. Integration Points](#5-integration-points)
- [6. Access Control](#6-access-control)
- [7. Workflow](#7-workflow)
- [8. Validation Rules](#8-validation-rules)
- [9. Dependencies](#9-dependencies)
- [10. Testing](#10-testing)
- [11. Maintenance](#11-maintenance)

---

## 1. Overview
The Scope of Work Generation Page allows authorized users to:
- Create/manage scopes of work for purchase orders, work orders, and service contracts
- Integrate with procurement workflows
- Maintain audit trails through Supabase RLS policies
- Follow UI/UX patterns from [Procurement Page Standards](/docs/1300_01900_PROCUREMENT_PAGE.md)

![Scope of Work UI](relative/path/to/screenshot.png)

---

## 2. Implementation Details
**Core Technologies**:
- React 18.2+ functional components
- Supabase JS Client v2.22+
- Ant Design v5.9+ components
- react-hook-form v7.45+

**Key Files**:
- Main Component: [`client/src/pages/01900-procurement/components/01900-scope-of-work-page.js`]
- Modal Component: [`client/src/pages/01900-procurement/components/modals/01900-ScopeOfWorkModal.js`]
- Schema: [`sql/create_scope_of_work_table.sql`]

---

## 3. Database Schema
```sql
-- Excerpt from create_scope_of_work_table.sql
CREATE TABLE scope_of_work (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  project_id UUID REFERENCES projects(id),
  status VARCHAR(50) DEFAULT 'draft',
  assigned_to UUID REFERENCES user_management(user_id),
  -- Full schema in linked file
);
```

---

## 4. Component Structure
```mermaid
graph TD
  A[ScopeOfWorkPage] --> B[ScopeOfWorkList]
  A --> C[ScopeOfWorkFilters]
  A --> D[ScopeOfWorkStats]
  B --> E[ScopeOfWorkModal]
  E --> F[FormSections]
  F --> G[AI Prompt Integration]
```

---

## 5. Integration Points
1. **Supabase Services**:
   ```js
   import { createScopeOfWork } from '@services/procurementService';
   ```
2. **Accordion Navigation** ([Configuration](/server/src/routes/accordion-sections-routes.js)):
   ```javascript
   {
     path: 'scope-of-work',
     label: 'Scope Management',
     icon: 'FileTextOutlined'
   }
   ```
3. **Authentication** ([Auth Config](/client/src/common/js/auth/00175-auth-config.js))

---

## 6. Access Control
```sql
-- RLS Policies
CREATE POLICY "View assigned scopes" ON scope_of_work
FOR SELECT USING (auth.uid() = assigned_to);

CREATE POLICY "Manage project scopes" ON scope_of_work
FOR ALL TO project_managers
USING (project_id IN (SELECT id FROM user_projects WHERE user_id = auth.uid()));
```

---

## 7. Workflow
1. User opens procurement dashboard
2. Navigates to "Scope Management" section 
3. Creates new entry via floating action button
4. Completes AI-assisted form
5. Submits for approval (triggers PostgreSQL hooks)

---

## 8. Validation Rules
```javascript
const validationSchema = yup.object().shape({
  title: yup.string().required().max(255),
  estimated_cost: yup.number().min(0).max(1000000),
  deadline: yup.date().min(new Date()),
});
```

---

## 9. Dependencies
```json
"dependencies": {
  "@supabase/supabase-js": "^2.22.0",
  "react-hook-form": "^7.45.0",
  "antd": "^5.9.0"
}
```

---

## 10. Testing
**Key Test Files**:
- `client/src/__tests__/01900-scope-of-work.test.js`
- `server/src/tests/scope_of_work_rls.test.js`

---

## 11. Maintenance
**Scheduled Tasks**:
- Daily backup of scope records
- Monthly validation of RLS policies
- Quarterly review of AI prompt performance
