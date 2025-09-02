# 0000_DOCUMENTATION_GUIDE.md

## Status
- [x] Initial draft
- [x] Tech review completed
- [x] Approved for use
- [ ] Audit completed

## Version History
- v1.1 (2025-07-09): Added automated validation requirements
- v1.0 (2025-07-09): Initial version

## Overview
This document establishes standards for all technical documentation in the project.

## Requirements
All documentation must include:
- 5-digit prefix matching related functionality
- Standard sections (Overview, Requirements, Implementation, Status)
- Version history with timestamps
- Clear ownership and review cycles
- Automated validation checks

## Implementation
1. Create new documents using this template
2. Include all standard sections
3. Maintain consistent formatting
4. Implement automated validation:
   ```bash
   node scripts/documentation-audit/status-checker.js
   ```
5. Review documentation monthly

## Status
- [x] Initial draft
- [x] Tech review completed
- [x] Approved for use
- [ ] Audit completed

## Version History
- v1.1 (2025-07-09): Added automated validation requirements
- v1.0 (2025-07-09): Initial version

This guide provides an overview of the project's documentation, including its structure, standards, and key areas of focus.

## Accordion Navigation System Architecture

### Quick Reference: How to Modify Accordion Navigation

**🚨 CRITICAL: The accordion structure is controlled by SERVER-SIDE templates, NOT client-side configuration files.**

**⚠️ DUAL TEMPLATE SYSTEM WARNING:**
The accordion uses **TWO separate template files** that MUST be kept in sync:
- **Server/Production**: `server/src/routes/accordion-sections-routes.js` (MASTER_TEMPLATE)
- **Local Development**: `client/src/common/js/data/accordion-fallback-data.js` (masterTemplate)

#### To Add/Modify Accordion Links:
1. **Primary Location**: Edit `server/src/routes/accordion-sections-routes.js`
   - Update the `MASTER_TEMPLATE` constant with your changes
   - Restart the server for changes to take effect
2. **MANDATORY**: Also edit `client/src/common/js/data/accordion-fallback-data.js`
   - Update the `masterTemplate` array with identical changes
   - Failure to sync both templates causes production/development differences
3. **Secondary (Legacy)**: The client-side file `client/src/common/js/config/00200-ui-display-mappings.js` is used for some client-side routing but does NOT control accordion structure

#### Common Misconceptions:
❌ **Wrong**: Modifying only one template file
❌ **Wrong**: Modifying `client/src/common/js/config/00200-ui-display-mappings.js` will change accordion navigation
✅ **Correct**: Modify BOTH template files with identical changes
✅ **Correct**: Server template for production, fallback template for local development

### Accordion System Components

#### 1. Server-Side Template System (PRIMARY)
- **File**: `server/src/routes/accordion-sections-routes.js`
- **Purpose**: Defines the complete accordion structure for all organizations
- **Key Components**:
  - `MASTER_TEMPLATE`: Complete EPCM accordion structure (~150 sections)
  - `TEMPLATE_VARIATIONS`: Minimal, contractor, and judicial templates
  - `ORGANIZATION_TEMPLATES`: Maps organizations to specific templates
  - Template inheritance system for code reuse

#### 2. Client-Side Components
- **File**: `client/src/modules/accordion/00200-accordion-component.js`
- **Purpose**: React component that renders accordion from server data
- **Data Flow**: Fetches structure from `/api/accordion-sections` endpoint

#### 3. Collaboration System
- **File**: `server/src/routes/accordion-collaboration-routes.js`
- **Purpose**: Manages shared sections between organizations
- **Integration**: Merged into main accordion structure with precedence rules

#### 4. Legacy UI Display Mappings (SECONDARY)
- **File**: `client/src/common/js/config/00200-ui-display-mappings.js`
- **Purpose**: Client-side routing and some UI configuration (NOT accordion structure)
- **Status**: Maintained for backward compatibility and specific client-side features

### Template Structure Example

```javascript
// In server/src/routes/accordion-sections-routes.js
const MASTER_TEMPLATE = [
  {
    id: 'accordion-button-02050',
    title: 'Information Technology',
    display_order: 1550,
    sector: 'global',
    links: [
      { title: 'Information Technology', url: '/information-technology' },
      { title: 'All Documents', url: '/all-documents' },
      { title: 'Email Management', url: '/email-management' }
    ],
    subsections: {
      'subsection-02051': {
        id: 'subsection-02051',
        title: 'Developer settings',
        links: [
          { title: 'Chatbot management', url: '/chatbot-management' },
          { title: 'Prompts Management', url: '/information-technology/prompts-management' },
          // ... more links
        ]
      }
    }
  }
];
```

### Troubleshooting Accordion Issues

#### Link Not Appearing in Accordion?
1. ✅ Check `server/src/routes/accordion-sections-routes.js` MASTER_TEMPLATE
2. ✅ Verify the link is in the correct subsection
3. ✅ Restart the server after changes
4. ✅ Check browser network tab for `/api/accordion-sections` response

#### Page Not Found When Clicking Link?
1. ✅ Add route in `client/src/App.js` Routes section
2. ✅ Ensure component import is correct
3. ✅ Rebuild client application: `cd client && npm run build`

#### Template Changes Not Showing?
1. ✅ Restart server (server-side templates are cached)
2. ✅ Clear browser cache
3. ✅ Check server console for template loading messages

### Related Documentation Files

- **[0975_ACCORDION_MASTER_DOCUMENTATION.md](0975_ACCORDION_MASTER_DOCUMENTATION.md)** - Complete accordion system documentation
- **[0950_ACCORDION_MANAGEMENT.md](0950_ACCORDION_MANAGEMENT.md)** - Accordion management interface
- **[0975_ACCORDION_COLLABORATION_INTEGRATION.md](0975_ACCORDION_COLLABORATION_INTEGRATION.md)** - Organization collaboration features
- **[1300_02050_UI_MANAGEMENT_INTERFACES.md](1300_02050_UI_MANAGEMENT_INTERFACES.md)** - UI management for accordion sections

## Documentation Index

### 0000-0099 Range - Core Documentation
- [0000_DOCUMENTATION_GUIDE.md](0000_DOCUMENTATION_GUIDE.md) - This guide
- [0000_README.md](0000_README.md) - Project README
- [0000_BUILD_ERROR_ANALYSIS.md](0000_BUILD_ERROR_ANALYSIS.md) - Build Error Analysis (Troubleshooting Guide)
- [0050_QUICK_REFERENCE_CARDS.md](0050_QUICK_REFERENCE_CARDS.md) - **Quick Reference Cards** - 30-second implementation guides, troubleshooting, and decision trees for rapid development
- [00950_ACCORDION_GLOBAL_FILTERING_FIX.md](00950_ACCORDION_GLOBAL_FILTERING_FIX.md) - Accordion Global Filtering Fix
- [00960_GLOBAL_TO_SHARED_MIGRATION.md](00960_GLOBAL_TO_SHARED_MIGRATION.md) - Global to Shared Migration
- [00435_CONTRACTS_POST_AWARD_IMAGE_DEBUGGING.md](00435_CONTRACTS_POST_AWARD_IMAGE_DEBUGGING.md) - Contracts Post-Award Image Debugging

### 0100-0199 Range - Getting Started
- [0100_GETTING_STARTED.md](0100_GETTING_STARTED.md) - Getting Started

### 0200-0299 Range - System Architecture
- [0200_SYSTEM_ARCHITECTURE.md](0200_SYSTEM_ARCHITECTURE.md) - System Architecture
- [0250_UTILITIES_ARCHITECTURE.md](0250_UTILITIES_ARCHITECTURE.md) - Utilities Architecture

### 0300-0399 Range - Database & Schema
- [0300_DATABASE_SCHEMA.md](0300_DATABASE_SCHEMA.md) - Database Schema
- [0301_PAGES_TABLE_SCHEMA.md](0301_PAGES_TABLE_SCHEMA.md) - Pages Table Schema (NEW)
- [0302_PAGES_TABLE_POPULATION_GUIDE.md](0302_PAGES_TABLE_POPULATION_GUIDE.md) - Pages Table Population Guide
- [sql_reorganization_plan.md](sql_reorganization_plan.md) - SQL File Reorganization Plan

### 0400-0499 Range - Security
- [0400_SECURITY_MODEL.md](0400_SECURITY_MODEL.md) - Security Model

### 0500-0599 Range - External Services
- [0500_SUPABASE.md](0500_SUPABASE.md) - Supabase (including authentication, database, storage, and vector search integration)

### 0600-0699 Range - Company Management
- [0600_COMPANY_MANAGEMENT.md](0600_COMPANY_MANAGEMENT.md) - Company Management
- [0601_COMPANY_IMPLEMENTATION.md](0601_COMPANY_IMPLEMENTATION.md) - Company Implementation
- [0602_COMPANY_TROUBLESHOOTING.md](0602_COMPANY_TROUBLESHOOTING.md) - Company Troubleshooting
- [0603_COMPANY_INTEGRATION.md](0603_COMPANY_INTEGRATION.md) - Company Integration
- [0605_ORGANISATIONS_ALL_FUNCTIONALITY.md](0605_ORGANISATIONS_ALL_FUNCTIONALITY.md) - Organisations All Functionality

### 0700-0799 Range - UI & Settings
- [0700_UI_SETTINGS.md](0700_UI_SETTINGS.md) - UI Settings
- [0750_IMAGE_THEME_SETTINGS.md](0750_IMAGE_THEME_SETTINGS.md) - Image Theme Settings

### 0800-0899 Range - Client & Internationalization
- [0800_CLIENT_JS.md](0800_CLIENT_JS.md) - Client JS
- [0800_INTERNATIONALIZATION.md](0800_INTERNATIONALIZATION.md) - Internationalization
- [0810_I18NEXT_CONFIGURATION_FIX.md](0810_I18NEXT_CONFIGURATION_FIX.md) - i18next Configuration Fix

### 0900-0949 Range - Chatbot & Components
- [0900_CHATBOT_IMPLEMENTATION.md](0900_CHATBOT_IMPLEMENTATION.md) - Chatbot Implementation
- [0900_METADATA_STRATEGY.md](0900_METADATA_STRATEGY.md) - Metadata Strategy
- [CHATBOT_ARCHITECTURE_OPTIMIZATION.md](CHATBOT_ARCHITECTURE_OPTIMIZATION.md) - **NEW** Chatbot Architecture Optimization (November 2025)
- [CHATBOT_MODERNIZATION_COMPLETE.md](CHATBOT_MODERNIZATION_COMPLETE.md) - **NEW** Chatbot System Modernization (November 2025)
- [DOCUMENT_CHATBOT_IMPLEMENTATION.md](DOCUMENT_CHATBOT_IMPLEMENTATION.md) - Document Chatbot Implementation with LangChain Integration

#### Hybrid Architecture Implementation (November 2025)
- **Multi-Integration Platform**: Successfully implemented hybrid architecture supporting LangChain, Flowise, and future n8n integrations
- **Database Optimization**: Achieved 89% reduction in chatbot complexity (148 → 16 essential chatbots)
- **Current Working Chatbots**:
  - **LangChain (13 chatbots)**: analyze, compare, compliance, qa, summarize, translate, upsert, modal-docx-upsert
  - **Flowise (3 chatbots)**: Modal-corresp-reply-upsert, Agent_minutes_compilation, Agent_risk_assessment
- **Project Modernization**: Updated from `flowise-integration-test` to professional `simandou-ai-bundle` naming
- **Future Ready**: Infrastructure prepared for n8n automation workflows and additional integration types
- **Status**: Hybrid architecture implemented with minor syntax fixes pending for full production readiness

#### Chat Storage & Analytics System (November 2025)
- **Enhanced Chat Storage with Active Entities Integration**: Production-ready persistent chat storage system that automatically captures full project context (company, organisation, project, phase) from the `active_entities` table for every chat session.
- **Database Schema**: Three-tier architecture with `chat_sessions`, `chat_messages`, and `chat_analytics` tables providing comprehensive conversation tracking, AI processing metadata, and performance analytics.
- **IT Management Dashboard Integration**: Seven specialized analytics views (`v_chat_session_summary`, `v_daily_chat_stats`, `v_company_project_chat_usage`, `v_discipline_performance`, `v_realtime_chat_activity`, `v_chat_issues`, `v_document_usage_analytics`) enabling IT staff to monitor chatbot usage across all disciplines and projects.
- **Automatic Context Population**: Database triggers automatically populate chat sessions with user's active company, organisation, project, and phase information, providing seamless project-aware AI interactions.
- **Production Features**: Row-level security, performance indexing, automatic session statistics updates, error detection, and comprehensive audit trails for compliance and troubleshooting.
- **Migration from In-Memory**: Replaces temporary in-memory conversation storage with persistent Supabase integration, eliminating data loss on server restarts and enabling cross-session conversation history.
- **SQL Files**: 
  - `sql/create_chat_storage_tables.sql` - Complete database schema with triggers and security
  - `sql/create_chat_analytics_views.sql` - Analytics views for IT dashboard integration
, 
### 0950-0974 Range - Accordion & Management Systems
- [0950_ACCORDION_CLEANUP_SUMMARY.md](0950_ACCORDION_CLEANUP_SUMMARY.md) - Accordion Cleanup Summary
- [0950_ACCORDION_DOCUMENTATION_CONSOLIDATION_PLAN.md](0950_ACCORDION_DOCUMENTATION_CONSOLIDATION_PLAN.md) - Accordion Documentation Consolidation Plan
- [0950_ACCORDION_DOCUMENTATION_STATUS.md](0950_ACCORDION_DOCUMENTATION_STATUS.md) - Accordion Documentation Status
- [0950_ACCORDION_HIERARCHY_FIX_SUMMARY.md](0950_ACCORDION_HIERARCHY_FIX_SUMMARY.md) - Accordion Hierarchy Fix Summary
- [0950_ACCORDION_MANAGEMENT_AUDIT.md](0950_ACCORDION_MANAGEMENT_AUDIT.md) - Accordion Management Audit (All issues resolved)
- [0950_ACCORDION_MANAGEMENT.md](0950_ACCORDION_MANAGEMENT.md) - Accordion Management (Fully functional and stable)
- [0950_ACCORDION_MASTER_DOCUMENTATION.md](0950_ACCORDION_MASTER_DOCUMENTATION.md) - Accordion Master Documentation
- [0950_DISCIPLINE_MANAGEMENT_STRATEGY.md](0950_DISCIPLINE_MANAGEMENT_STRATEGY.md) - Discipline Management Strategy
- [0950_DROPDOWN_INVESTIGATION_AND_OCR_IMPLEMENTATION_REPORT.md](0950_DROPDOWN_INVESTIGATION_AND_OCR_IMPLEMENTATION_REPORT.md) - Dropdown Investigation and OCR Implementation
- [0950_DROPDOWN_MANAGEMENT.md](0950_DROPDOWN_MANAGEMENT.md) - Dropdown Management
- [0950_PATH_MANAGEMENT.md](0950_PATH_MANAGEMENT.md) - Path Management
- [0950_SECTOR_MANAGEMENT_PLAN.md](0950_SECTOR_MANAGEMENT_PLAN.md) - Sector Management Plan
- [0950_SECTOR_MANAGEMENT.md](0950_SECTOR_MANAGEMENT.md) - Sector Management

### 0975-0999 Range - Accordion Collaboration System
- [0975_ORGANIZATION_COLLABORATION_SYSTEM.md](0975_ORGANIZATION_COLLABORATION_SYSTEM.md) - Organization Collaboration System
- [0975_ACCORDION_COLLABORATION_INTEGRATION.md](0975_ACCORDION_COLLABORATION_INTEGRATION.md) - Accordion Collaboration Integration Guide
- [0975_MULTI_DATABASE_CONTEXT_SWITCHING_PLAN.md](0975_MULTI_DATABASE_CONTEXT_SWITCHING_PLAN.md) - Multi-Database Context Switching Plan

### 0975-0999 Range - Modal Systems
- [0000_MODAL_ARCHITECTURE_DESIGN.md](0000_MODAL_ARCHITECTURE_DESIGN.md) - Modal Architecture Design
- [0975_00_MODAL_IMPLEMENTATION_PLAN.md](0975_00_MODAL_IMPLEMENTATION_PLAN.md) - Modal Implementation Plan
- [0975_00_MODAL_MANAGEMENT.md](0975_00_MODAL_MANAGEMENT.md) - Modal Management (includes Contracts Post-Award modal examples)
- [0975_2075_INSPECTION_MODALS.md](0975_2075_INSPECTION_MODALS.md) - Inspection Modals
- [0976_MODAL_UI_DESIGN_PLAN.md](0976_MODAL_UI_DESIGN_PLAN.md) - Modal UI Layouts & Interaction Patterns Design
- **Modal Naming Convention:** State prefixes (01-Workspace, 02-Upsert, 03-Agent) help organize modal files by functionality. Example file names:
  - 00435-01-ContractSetupModal.js (Workspace state)
  - 00435-02-UpsertFileModal.js (Upsert state) 
  - 00435-03-MinutesCompileModal.js (Agent state)

### 1000-1099 Range - Core Components
- [1000_CORE_COMPONENTS.md](1000_CORE_COMPONENTS.md) - Core Components

### 1100-1199 Range - Deployment
- [1100_CUSTOMER_DEPLOYMENT.md](1100_CUSTOMER_DEPLOYMENT.md) - Customer Deployment

### 1200-1299 Range - Multi-Tenant & MCP
- [1200_MULTI_TENANT_SETUP.md](1200_MULTI_TENANT_SETUP.md) - Multi Tenant Setup
- [1250_MCP_SERVERS.md](1250_MCP_SERVERS.md) - MCP Servers

### 1300-1349 Range - Page Implementations & Enterprise Systems
- [1300_ENTERPRISE_APPROVAL_SYSTEM.md](1300_ENTERPRISE_APPROVAL_SYSTEM.md) - **Enterprise Approval System** - Comprehensive approval workflow platform for procurement and safety approvals with e-signatures, governance-managed workflows, and complete audit trails
- [1300_LEGACY_SYSTEM_INTEGRATION.md](1300_LEGACY_SYSTEM_INTEGRATION.md) - **Legacy System Integration Guide** - Comprehensive integration strategies for clients with existing ERP, financial management, and approval systems including migration approaches, API integration patterns, and risk mitigation
- [1300_02050_MASTER_GUIDE.md](1300_02050_MASTER_GUIDE.md) - Information Technology Page Guide
- [1300_02050_PROMPT_MANAGEMENT_SYSTEM.md](1300_02050_PROMPT_MANAGEMENT_SYSTEM.md) - Centralized AI Prompt Management System
- [1300_02200_MASTER_GUIDE.md](1300_02200_MASTER_GUIDE.md) - High-numbered page implementation master reference
- [1300_0000_PAGE_IMPLEMENTATIONS_AUDIT.md](1300_0000_PAGE_IMPLEMENTATIONS_AUDIT.md) - Page Implementations Audit
- [1300_0000_PAGE_IMPLEMENTATIONS.md](1300_0000_PAGE_IMPLEMENTATIONS.md) - Page Implementations
- [1300_00100_HOME_PAGE.md](1300_00100_HOME_PAGE.md) - Home Page
- [1300_00100_LOGIN_PAGE.md](1300_00100_LOGIN_PAGE.md) - Login Page
- [1300_00100_z_index_analysis_report.md](1300_00100_z_index_analysis_report.md) - Z-Index Analysis Report (Relevant to persistent UI issues)
- [1300_00102_ADMINISTRATION_PAGE.md](1300_00102_ADMINISTRATION_PAGE.md) - Administration Page
- [1300_00150_USER_SIGNUP_PAGE.md](1300_00150_USER_SIGNUP_PAGE.md) - User Signup Page
- [1300_00165_DEBUG_PANEL_PAGE.md](1300_00165_DEBUG_PANEL_PAGE.md) - Debug Panel Page
- [1300_00165_SETTINGS_PAGE.md](1300_00165_SETTINGS_PAGE.md) - Settings Page
- [1300_00165_UI_SETTINGS_PAGE.md](1300_00165_UI_SETTINGS_PAGE.md) - UI Settings Page
- [1300_00170_MODAL_MANAGEMENT_PAGE.md](1300_00170_MODAL_MANAGEMENT_PAGE.md) - Modal Management Page
- [1300_00175_AUTH_CALLBACK_PAGE.md](1300_00175_AUTH_CALLBACK_PAGE.md) - Auth Callback Page
- [1300_00180_CONTRIBUTOR_GUIDE.md](1300_00180_CONTRIBUTOR_GUIDE.md) - Contributor Guide
- [1300_00180_CONTRIBUTOR_SYSTEM_IMPLEMENTATION_SUMMARY.md](1300_00180_CONTRIBUTOR_SYSTEM_IMPLEMENTATION_SUMMARY.md) - Contributor System Implementation Summary
- [1300_00180_MODAL_ARCHITECTURE_DESIGN.md](1300_00180_MODAL_ARCHITECTURE_DESIGN.md) - Modal Architecture Design
- [1300_00180_MODAL_DEVELOPMENT_GUIDE.md](1300_00180_MODAL_DEVELOPMENT_GUIDE.md) - Modal Development Guide
- [1300_00180_MODAL_QUICK_REFERENCE.md](1300_00180_MODAL_QUICK_REFERENCE.md) - Modal Quick Reference
- [1300_00180_MODAL_WORKFLOW_GUIDE.md](1300_00180_MODAL_WORKFLOW_GUIDE.md) - Modal Workflow Guide
- [1300_0200_ALL_DOCUMENTS_SYSTEM.md](1300_0200_ALL_DOCUMENTS_SYSTEM.md) - All Documents System (Consolidated Documentation)
- [1300_MASTER_IMPLEMENTATION_ROADMAP.md](1300_MASTER_IMPLEMENTATION_ROADMAP.md) - **NEW** Master Implementation Roadmap (Recent Sessions with AI Assistant)
- [1300_WEEK1_4_IMPLEMENTATION_BREAKDOWN.md](1300_WEEK1_4_IMPLEMENTATION_BREAKDOWN.md) - **NEW** Week 1-4 Detailed Implementation Tasks
- [1300_DOCUMENT_MANAGEMENT_E_SIGNATURE_IMPLEMENTATION.md](1300_DOCUMENT_MANAGEMENT_E_SIGNATURE_IMPLEMENTATION.md) - **NEW** Document Management & E-Signature Integration
- [1300_DOCUMENT_MANAGEMENT_DATABASE_SCHEMA.md](1300_DOCUMENT_MANAGEMENT_DATABASE_SCHEMA.md) - **NEW** Document Management Database Schema
- [1300_SUPABASE_SCHEMA_MANAGEMENT.md](1300_SUPABASE_SCHEMA_MANAGEMENT.md) - **NEW** Supabase Schema Management System
- [1300_00200_COMMERCIAL_PAGE.md](1300_00200_COMMERCIAL_PAGE.md) - Commercial Page
- [1300_00300_CONSTRUCTION_PAGE.md](1300_00300_CONSTRUCTION_PAGE.md) - Construction Page
- [1300_00425_CONTRACTS_PRE_AWARD_PAGE.md](1300_00425_CONTRACTS_PRE_AWARD_PAGE.md) - Contracts Pre-Award Page
- [1300_00435_CONTRACTS_POST_AWARD_PAGE.md](archive/1300_00435_CONTRACTS_POST_AWARD_PAGE.md) - Contracts Post-Award Page
- [1300_00435_PAGE_STRUCTURE_GUIDE.md](1300_00435_PAGE_STRUCTURE_GUIDE.md) - Page Structure Guide for Pages with Accordion Buttons
- [1300_00435_SAMPLE_PAGE_STRUCTURE.md](1300_00435_SAMPLE_PAGE_STRUCTURE.md) - 00435 Contracts Post-Award Page Structure Documentation
- [1300_00835_CHEMICAL_ENGINEERING_PAGE.md](1300_00835_CHEMICAL_ENGINEERING_PAGE.md) - Chemical Engineering Page
- [1300_00850_CIVIL_ENGINEERING_PAGE.md](1300_00850_CIVIL_ENGINEERING_PAGE.md) - Civil Engineering Page
- [1300_00860_ELECTRICAL_ENGINEERING_PAGE.md](1300_00860_ELECTRICAL_ENGINEERING_PAGE.md) - Electrical Engineering Page
- [1300_00870_MECHANICAL_ENGINEERING_PAGE.md](1300_00870_MECHANICAL_ENGINEERING_PAGE.md) - Mechanical Engineering Page
- [1300_00872_DEVELOPER_PAGE.md](1300_00872_DEVELOPER_PAGE.md) - Developer Page
- [1300_00875_SALES_PAGE.md](1300_00875_SALES_PAGE.md) - Sales Page
- [1300_00877_SUNDRY_PAGE.md](1300_00877_SUNDRY_PAGE.md) - Sundry Page
- [1300_00880_BOARD_OF_DIRECTORS_PAGE.md](1300_00880_BOARD_OF_DIRECTORS_PAGE.md) - Board of Directors Page
- [1300_00882_DIRECTOR_CONSTRUCTION_PAGE.md](1300_00882_DIRECTOR_CONSTRUCTION_PAGE.md) - Director Construction Page
- [1300_00883_DIRECTOR_CONTRACTS_PAGE.md](1300_00883_DIRECTOR_CONTRACTS_PAGE.md) - Director Contracts Page
- [1300_00884_DIRECTOR_ENGINEERING_PAGE.md](1300_00884_DIRECTOR_ENGINEERING_PAGE.md) - Director Engineering Page
- [1300_00884-1_DIRECTOR_FINANCE_PAGE.md](1300_00884-1_DIRECTOR_FINANCE_PAGE.md) - Director Finance Page
- [1300_00885_DIRECTOR_HSE_PAGE.md](1300_00885_DIRECTOR_HSE_PAGE.md) - Director HSE Page
- [1300_00886_DIRECTOR_LOGISTICS_PAGE.md](1300_00886_DIRECTOR_LOGISTICS_PAGE.md) - Director Logistics Page
- [1300_00888_DIRECTOR_PROCUREMENT_PAGE.md](1300_00888_DIRECTOR_PROCUREMENT_PAGE.md) - Director Procurement Page
- [1300_00890_DIRECTOR_PROJECTS_PAGE.md](1300_00890_DIRECTOR_PROJECTS_PAGE.md) - Director Projects Page
- [1300_00895_DIRECTOR_PROJECT_PAGE.md](1300_00895_DIRECTOR_PROJECT_PAGE.md) - Director Project Page
- [1300_00900_DOCUMENT_CONTROL_PAGE.md](1300_00900_DOCUMENT_CONTROL_PAGE.md) - Document Control Page
- [1300_01000_ENVIRONMENTAL_PAGE.md](1300_01000_ENVIRONMENTAL_PAGE.md) - Environmental Page
- [1300_01100_ETHICS_PAGE.md](1300_01100_ETHICS_PAGE.md) - Ethics Page
- [1300_01200_FINANCE_PAGE.md](1300_01200_FINANCE_PAGE.md) - Finance Page
- [1300_01200_PETTY_CASH_PAGE.md](1300_01200_PETTY_CASH_PAGE.md) - **Petty Cash Management Page** - Complete petty cash reimbursement system with request submission, approval workflows, document upload, and accordion integration
- [1300_01300_GOVERNANCE_PAGE.md](1300_01300_GOVERNANCE_PAGE.md) - Governance Page
- [1300_01400_HEALTH_PAGE.md](1300_01400_HEALTH_PAGE.md) - Health Page
- [1300_01500_HUMAN_RESOURCES_PAGE.md](1300_01500_HUMAN_RESOURCES_PAGE.md) - Human Resources Page
- [1300_01600_LOCAL_CONTENT_PAGE.md](1300_01600_LOCAL_CONTENT_PAGE.md) - Local Content Page
- [1300_01700_LOGISTICS_PAGE.md](1300_01700_LOGISTICS_PAGE.md) - Logistics Page
- [1300_01700_CLIENT_DATA_INTEGRATION_GUIDE.md](1300_01700_CLIENT_DATA_INTEGRATION_GUIDE.md) - Logistics Client Data Integration Guide
- [1300_01700_MVP_QUICK_START_GUIDE.md](1300_01700_MVP_QUICK_START_GUIDE.md) - Logistics MVP Quick Start Guide
- [1300_01700_ADVANCED_INTEGRATION_GUIDE.md](1300_01700_ADVANCED_INTEGRATION_GUIDE.md) - Logistics Advanced Integration Guide
- [1300_01700_MASTER_GUIDE.md](1300_01700_MASTER_GUIDE.md) - Logistics Tracking & Management System Master Guide
- [1300_01800_OPERATIONS_PAGE.md](1300_01800_OPERATIONS_PAGE.md) - Operations Page
- [1300_01850_OTHER_PARTIES_PAGE.md](1300_01850_OTHER_PARTIES_PAGE.md) - Other Parties Page
- [1300_01900_PROCUREMENT_PAGE.md](1300_01900_PROCUREMENT_PAGE.md) - **🛒 PROCUREMENGT PAGE** - Main procurement interface with supplier directory

#### 🔗 **CROSS-REFERENCE: TENDERING & PROCUREMENT PLANS INDEX**

This section provides **cross-referenced access** to all tendering and procurement system plans and documentation for later retrieval:

**🏗️ TENDERING SYSTEM MASTER PLAN:**
- [1300_MASTER_IMPLEMENTATION_ROADMAP.md](./1300_MASTER_IMPLEMENTATION_ROADMAP.md) - Complete implementation roadmap (Week 9-12: Tendering System)
- [1300_WEEK1_4_IMPLEMENTATION_BREAKDOWN.md](./1300_WEEK1_4_IMPLEMENTATION_BREAKDOWN.md) - Early procurement setup and test data scenarios

**📄 PRE-AWARD TENDERING SYSTEM:**
- [1300_00425_CONTRACTS_PRE_AWARD_PAGE.md](./1300_00425_CONTRACTS_PRE_AWARD_PAGE.md) - Complete pre-award tendering system specification
- [1300_02030_CONSTRUCTION_PROCUREMENT_TRACKING.md](./1300_02030_CONSTRUCTION_PROCUREMENT_TRACKING.md) - Project procurement tracking implementation

**🏢 SUPPLIER MANAGEMENT:**
- [1300_01900_CONSOLIDATED_SUPPLIER_DIRECTORY_DOCUMENTATION.md](./1300_01900_CONSOLIDATED_SUPPLIER_DIRECTORY_DOCUMENTATION.md) - Supplier management and approval system
- [1300_01900_PROCUREMENT_DATABASE_INTEGRATION.md](./1300_01900_PROCUREMENT_DATABASE_INTEGRATION.md) - Procurement database integration

**📋 CONTRACT MANAGEMENT:**
- [1300_00435_CONTRACTS_POST_AWARD_PAGE.md](./1300_00435_CONTRACTS_POST_AWARD_PAGE.md) - Post-award contract administration
- [1300_DOCUMENT_MANAGEMENT_E_SIGNATURE_IMPLEMENTATION.md](./1300_DOCUMENT_MANAGEMENT_E_SIGNATURE_IMPLEMENTATION.md) - E-signature integration

**🔧 RISK ASSESSMENT & EVALUATION:**
- [1300_MASTER_IMPLEMENTATION_ROADMAP.md#risk-management--mitigation](./1300_MASTER_IMPLEMENTATION_ROADMAP.md#risk-management--mitigation) - Risk assessment for tendering system
- [1300_MASTER_IMPLEMENTATION_ROADMAP.md#construction-procurement-platform](./1300_MASTER_IMPLEMENTATION_ROADMAP.md#construction-procurement-platform) - Complete risk evaluation

**📈 CROSS-REFERENCED DOCUMENTS:**
1. **[Start Here]** Master plan: `1300_MASTER_IMPLEMENTATION_ROADMAP.md` (Sections 3-4)
2. **[Implementation Details]** Full specs: `1300_00425_CONTRACTS_PRE_AWARD_PAGE.md`
3. **[Supplier Management]** Directory system: `1300_01900_CONSOLIDATED_SUPPLIER_DIRECTORY_DOCUMENTATION.md`
4. **[Risk Analysis]** Complete evaluation: `1300_MASTER_IMPLEMENTATION_ROADMAP.md#risk-management`
5. **[Early Setup]** Test data: `1300_WEEK1_4_IMPLEMENTATION_BREAKDOWN.md` (Week 3-4 procurement scenarios)
- [1300_02025_QUANTITY_SURVEYING_PAGE.md](1300_02025_QUANTITY_SURVEYING_PAGE.md) - Quantity Surveying Page
- [1300_02035_SCHEDULING_PAGE.md](1300_02035_SCHEDULING_PAGE.md) - Scheduling Page
- [1300_02050_INFORMATION_TECHNOLOGY_PAGE.md](1300_02050_INFORMATION_TECHNOLOGY_PAGE.md) - Information Technology Page
- [1300_02050_UI_MANAGEMENT_INTERFACES.md](1300_02050_UI_MANAGEMENT_INTERFACES.md) - UI Management Interfaces for Accordion Sections
- [1300_02075_INSPECTION_PAGE.md](1300_02075_INSPECTION_PAGE.md) - Inspection Page
- [1300_02075_INSPECTION_PDF_PROCESSING.md](1300_02075_INSPECTION_PDF_PROCESSING.md) - Inspection PDF Processing
- [1300_02100_PUBLIC_RELATIONS_PAGE.md](1300_02100_PUBLIC_RELATIONS_PAGE.md) - Public Relations Page
- [1300_02200_LOGISTICS_PAGE.md](1300_02200_LOGISTICS_PAGE.md) - Logistics Page
- [1300_02200_QUALITY_ASSURANCE_PAGE.md](1300_02200_QUALITY_ASSURANCE_PAGE.md) - Quality Assurance Page
- [1300_02250_QUALITY_CONTROL_PAGE.md](1300_02250_QUALITY_CONTROL_PAGE.md) - Quality Control Page
- [1300_02400_SAFETY_PAGE.md](1300_02400_SAFETY_PAGE.md) - Safety Page
- [1300_02500_SECURITY_PAGE.md](1300_02500_SECURITY_PAGE.md) - Security Page
- [1300_02700_SAFETY_PAGE.md](1300_02700_SAFETY_PAGE.md) - Safety Page (Fully Migrated)
- [1300_03000_LANDSCAPING_PAGE.md](1300_03000_LANDSCAPING_PAGE.md) - Landscaping Page
- [1300_03010_EMAIL_MANAGEMENT.md](1300_03010_EMAIL_MANAGEMENT.md) - Complete Email Management System Documentation

#### Email Management System (03010) - **COMPLETED** (July 2025)

**Comprehensive AI-Enhanced Email Management Platform:**
- **Full Implementation**: Complete email management system with AI processing capabilities
- **Database Integration**: Direct Supabase integration with comprehensive test data (8 realistic business emails)
- **AI Processing Tools**: 8 specialized AI tools including email summarizer, sentiment analyzer, action extractor, priority detector, contact extractor, email translator, smart reply, and thread analyzer
- **Multi-Tab Interface**: Organized email display across Inbox, Sent, Drafts, Archived, Flagged, and Threads tabs
- **Advanced Features**: Search and filtering, multi-select operations, email composition, detailed email views, signature management
- **Real-Time Processing**: Visual processing indicators with progress tracking for AI enhancement tasks
- **Test Data**: Comprehensive test dataset covering all email scenarios (urgent alerts, budget approvals, project updates, drafts, spam, etc.)

**Technical Implementation:**
- **React Components**: Modern email management interface with Bootstrap styling
- **Database Schema**: Complete emails table with AI processing columns and user management integration
- **RLS Security**: Row Level Security implementation for multi-user access control
- **Status Management**: Email processing pipeline with visual indicators (received → parsing → AI processing → ready)
- **Modal System**: Integrated modals for email composition, details, AI tools, signatures, and smart replies
- **Authentication**: Supabase authentication integration with fallback mechanisms

**Key Features:**
- **Email Organization**: Tab-based filtering (Inbox: 6 emails, Sent: 1 email, Drafts: 1 email)
- **AI Enhancement**: Background AI processing with real-time progress indicators
- **Search & Filter**: Advanced filtering by status, attachments, content, and sender
- **Bulk Operations**: Multi-select functionality for batch AI processing
- **Email Composition**: Full-featured email composer with signature integration
- **Thread Management**: Conversation grouping and thread analysis
- **Smart Replies**: AI-generated contextual response suggestions

**Database Tables:**
- `emails`: Main email storage with AI processing columns
- `email_signatures`: User signature management
- `user_management`: User authentication and profile data

**Files Implemented:**
- `client/src/pages/03010-email-management/components/03010-modern-email-management-page.js` - Main email interface
- `client/src/pages/03010-email-management/components/modals/` - Email modals (detail, AI tools, composition, signatures)
- `client/src/pages/03010-email-management/components/status/03010-EmailStatusIndicator.js` - Processing status display
- `client/src/pages/03010-email-management/components/threads/03010-EmailThreadView.js` - Thread management
- `sql/create-email-signatures-table.sql` - Database schema
- `populate-comprehensive-email-test-data.sql` - Test data population

**Status**: Production-ready email management system with comprehensive AI processing capabilities and realistic test data for development and demonstration purposes.

### 1350-1399 Range - Vector Search System
- [1350_AI_DOCUMENT_ANALYSIS_SYSTEM_STATUS.md](1350_AI_DOCUMENT_ANALYSIS_SYSTEM_STATUS.md) - AI Document Analysis System Status
- [1350_SUPABASE_VECTOR_SEARCH_SETUP.md](1350_SUPABASE_VECTOR_SEARCH_SETUP.md) - Supabase Vector Search Setup
- [1350_supabase_search_test_summary.md](1350_supabase_search_test_summary.md) - Supabase Search Test Summary
- [1352_FLOWISE_SUPABASE_SETUP.md](1352_FLOWISE_SUPABASE_SETUP.md) - Flowise Supabase Setup
- [1360_FLOWISE_DOCUMENT_STORE_IMPLEMENTATION_PLAN.md](1360_FLOWISE_DOCUMENT_STORE_IMPLEMENTATION_PLAN.md) - Flowise Document Store Implementation Plan
- [1361_EDGE_FUNCTION_DEPLOYMENT_GUIDE.md](1361_EDGE_FUNCTION_DEPLOYMENT_GUIDE.md) - Edge Function Deployment Guide
- [1361_FLOWISE_DOCUMENT_STORE_DEPLOYMENT_GUIDE.md](1361_FLOWISE_DOCUMENT_STORE_DEPLOYMENT_GUIDE.md) - Flowise Document Store Deployment Guide
- [1362_FLOWISE_RECORD_MANAGER_SETUP_GUIDE.md](1362_FLOWISE_RECORD_MANAGER_SETUP_GUIDE.md) - Flowise Record Manager Setup Guide
- [1363_LOADER_TEMPLATES_MANAGEMENT.md](1363_LOADER_TEMPLATES_MANAGEMENT.md) - Loader Templates Management
- [1363_DEPARTMENT_AWARE_EMBEDDINGS_FINAL_SOLUTION.md](1363_DEPARTMENT_AWARE_EMBEDDINGS_FINAL_SOLUTION.md) - Department-Aware Embeddings: Final Solution
- [1370_DOCUMENT_VIEW_FUNCTIONALITY.md](1370_DOCUMENT_VIEW_FUNCTIONALITY.md) - Document View Functionality
- [1371_COMPLETE_FLOWISE_INTEGRATION_TEST.md](1371_COMPLETE_FLOWISE_INTEGRATION_TEST.md) - Complete Flowise Integration Test
- [1372_VECTOR_STORE_SECURITY_ARCHITECTURE.md](1372_VECTOR_STORE_SECURITY_ARCHITECTURE.md) - Vector Store Security Architecture with Discipline-Specific Isolation
- [1373_FLOWISE_DASHBOARD_PERSISTENCE_FIX_VALIDATION.md](1373_FLOWISE_DASHBOARD_PERSISTENCE_FIX_VALIDATION.md) - Flowise Dashboard Persistence Fix Validation
- [1373_VECTOR_SEARCH_SYSTEM.md](1373_VECTOR_SEARCH_SYSTEM.md) - Vector Search System
- [1374_VECTOR_SEARCH_IMPLEMENTATION.md](1374_VECTOR_SEARCH_IMPLEMENTATION.md) - Vector Search Implementation Guide
- [1375_FLOWISE_VECTOR_SEARCH.md](1375_FLOWISE_VECTOR_SEARCH.md) - Flowise Vector Search Integration
- [1380_UNIFIED_FILE_UPLOADER_LANGCHAIN_INTEGRATION.md](1380_UNIFIED_FILE_UPLOADER_LANGCHAIN_INTEGRATION.md) - Unified File Uploader with LangChain Integration

### 1400-1499 Range - CSS Architecture
- [1400_CSS_ARCHITECTURE.md](1400_CSS_ARCHITECTURE.md) - CSS Architecture

### 1500-1599 Range - Webpack Architecture
- [1500_WEBPACK_ARCHITECTURE.md](1500_WEBPACK_ARCHITECTURE.md) - Webpack Architecture
- [1510_WEBPACK_CONFIGURATION_FILE.md](1510_WEBPACK_CONFIGURATION_FILE.md) - Webpack Configuration File

### 1600-1699 Range - Document Numbering System
- [1600_DOCUMENT_NUMBERING_COMPLETE_SYSTEM.md](1600_DOCUMENT_NUMBERING_COMPLETE_SYSTEM.md) - Document Numbering System (Complete Implementation)
- [1600_DEMO FILE FOR SECTORS.md](1600_DEMO FILE FOR SECTORS.md) - Demo File for Sectors

#### Document Numbering System Updates (January 2025)

**Organisation-Based Document Numbering Implementation:**
- **Root Cause Resolution**: Fixed "Document type configuration not found" errors by implementing organisation-based document numbering
- **Database Schema**: Updated document type configurations to use organisations as the primary entity instead of companies
- **SQL Migration**: Created `populate-all-document-types-for-companies.sql` script to populate document types for all organisations
- **Frontend Updates**: Modified UpsertFileModal to use organisation dropdown instead of company dropdown
- **API Integration**: Updated document numbering service calls to use organisation IDs
- **Schema Compliance**: Handles mixed British/American spelling conventions (organisations table, organization_id column)

**Key Changes:**
- Document types are now configured at the organisation level (the correct entity for document numbering)
- All 7 standard document types (Claim, Contract Agreement, Correspondence, Minutes of Meeting, Request for Quotation, Site Instruction, Variation Notice) are created for each organisation
- Frontend forms now display "Organisation" instead of "Company" for document uploads
- Document numbering preview and generation use organisation-based parameters
- Proper foreign key relationships maintained with valid company_id references

**Files Modified:**
- `client/src/pages/00435-contracts-post-award/components/modals/00435-02-UpsertFileModal.js` - Updated to use organisations
- `populate-all-document-types-for-companies.sql` - SQL script for populating document types
- `client/src/services/documentNumberingService.js` - Service integration
- `server/api/document-numbering/` - Backend API endpoints

**Impact:**
- Resolves document numbering configuration errors
- Provides consistent organisation-based document management
- Maintains backward compatibility with existing data structures
- Enables proper document number generation for all organisations

### 9999 Range - Migration Files
- [9999_MIGRATION_PLAN.md](9999_MIGRATION_PLAN.md) - Migration Plan
- [9999_MIGRATION_TRACKER.md](9999_MIGRATION_TRACKER.md) - Migration Tracker

[Previous content up to "Client & Internationalization" section remains the same...]

#### 0800\_ - Client & Internationalization

- Client-side architecture
- Language management
- Localization strategies
- RTL support
- Common JavaScript utilities (0200-all-common):
  - Environment configuration and detection
  - Event system for application-wide communication
  - DOM manipulation utilities
  - Data handling and validation
  - Performance optimization (debounce/throttle)

#### 0250\_ - Utilities Architecture

- Utility scripts and tools
  - String manipulation and formatting
  - Cookie management
  - File handling utilities
- Path resolution and services
    - Webpack Configuration:
      - Manages the bundling of JavaScript, CSS, HTML, and other assets for the client-side application.
      - The project has transitioned to a Single-Page Application (SPA) structure, with webpack configured for a single entry point and dynamic content rendering via React.
      - Key aspects of the configuration include a single entry point, output management (to `client/dist2/`), various loaders for different file types (JavaScript/JSX, CSS, assets), an extensive set of plugins (e.g., `HtmlWebpackPlugin`, `MiniCssExtractPlugin`, `CopyWebpackPlugin`), and a development server setup.
      - For a high-level overview of webpack's role and best practices in this project, see [1500 Webpack Architecture](./1500_WEBPACK_ARCHITECTURE.md).
      - For a detailed explanation of the `client/config/webpack.config.js` file and its specific settings, see [1510 Webpack Configuration File Details](./1510_WEBPACK_CONFIGURATION_FILE.md).

#### 0750\_ - Image Theme Settings

- Dynamic selection of image sets (themes) based on folders in `public/assets/`.
- Managed via the "Dev settings" UI.
- See [0750 Image Theme Settings](./0750_IMAGE_THEME_SETTINGS.md) for full details.

#### 0900\_ - Chatbot & UI Components

- Component library
- Design patterns
- Accessibility standards
- Performance optimization
- Chatbot implementation
- [Metadata Strategy](./0900_METADATA_STRATEGY.md) - **NEW** Guide for standardizing document metadata.
- **AI Document Tools Color Scheme Standardization** - **COMPLETED** (June 2025):
  - All 6 AI Document Tools now use consistent orange color scheme (#FFA500)
  - Fixed blue icon conflicts by removing custom external icons
  - Standardized user message backgrounds (#FFE8CC) and send buttons (#FFA500)
  - Tools affected: Document Translator, Version Comparator, Compliance Checker
  - Maintained full functionality while achieving visual consistency
  - Components: DocumentTranslatorChatbot, DocumentVersionComparatorChatbot, DocumentComplianceCheckerChatbot
- React Components:
  - Component structure
  - Context providers
  - Custom hooks
  - State management
  - Component lifecycle
  - Performance optimization
  - Testing strategies

[Previous content for sections 1000-1200 remains the same...]

#### 1300\_ - Page Implementations

- Login page (00100-user-login)
- Settings page (00165-settings)
- Home page (00100-home):
  - React component structure
  - Integration with accordion module
  - State management
  - Settings manager integration
  - **Note on Background Image**: The background image on this page currently does not display due to a persistent UI rendering issue. Refer to [Z-Index Analysis Report](./1300_00100_z_index_analysis_report.md) for detailed troubleshooting and [Sector Management System](./0950_SECTOR_MANAGEMENT.md) for related implementation details.
  - **Dynamic Page Loading**: Pages are now dynamically loaded and filtered based on active sector and organization settings, with metadata stored in the `pages` database table.
- **All Documents page (0200-all-documents)**: 
  - **Purpose**: General document management interface for all departments
  - **URL**: `http://localhost:3000/0200-all-documents`
  - **Key Features**:
    - Document search and filtering across all disciplines
    - Document upload and version management
    - AI-enhanced search and interaction with document content
    - Access control based on user permissions and disciplines
    - Integration with vector search system
  - **Database Integration**: Interacts with document control tables (`a_00900_doccontrol_documents`, `a_00900_doccontrol_document_versions`, `a_00900_doccontrol_data`)
  - **Modals**: Document upload, document details, document agents
  - **State Management**: Three-state system (Agents, Upsert, Workspace)
  - **Distinction**: Complements the specialist Document Control page (0900) by providing general access for all departments
- Document Control page (00900-document-control):
  - **Purpose**: Specialist interface for dedicated document control personnel
  - **URL**: `http://localhost:3000/00900-document-control`
  - **Advanced Features**: Document revisions, approvals, specialist workflows
- Logistics page (01700-logistics)
- Quality Assurance page (02200-quality-assurance): Note: This page has a persistent UI rendering issue in some environments despite extensive troubleshooting and code consistency with working pages. Refer to [Audit: Page Implementation Standardization Progress](./1300_0000_PAGE_IMPLEMENTATIONS_AUDIT.md) for detailed troubleshooting notes and current status.
- Safety page (02400-safety)
- **Procurement Supplier Directory (01900-supplier-directory)**:
  - **Purpose**: Comprehensive supplier management and approval system
  - **URL**: `http://localhost:3060/supplier-directory`
  - **Key Features**:
    - Advanced search and filtering system with multi-field search
    - Approval workflow management with status tracking
    - Import/export functionality for supplier data
    - Duplicate detection with intelligent matching
    - URL validation and formatting
    - Metadata tracking for traceability
    - Dashboard statistics with key metrics
    - Responsive, accessible design following 00200 page patterns
  - **Database Integration**: Enhanced suppliers table with comprehensive fields (website, approval_status, goods_services, rating, completed_projects, registration_date, last_activity, tax_number, compliance_status, source_url, scrape_method, scraped_at)
  - **Modals**: Supplier details, bulk actions, import wizard
  - **State Management**: Complex state management with React hooks
  - **Documentation**: [1300_01900_CONSOLIDATED_SUPPLIER_DIRECTORY_DOCUMENTATION.md](./1300_01900_CONSOLIDATED_SUPPLIER_DIRECTORY_DOCUMENTATION.md)
- **Complete Page List**: For a comprehensive list of all pages, their sector associations, organization access permissions, and accordion structure, see [Page List Documentation](./1300_0000_PAGE_LIST.md).
- Common patterns and standards:
  - React component organization
  - State management patterns
  - Performance optimization
  - Testing strategies

#### 1350\_ - Vector Search System

- **Vector Search System**: Comprehensive Supabase-based vector search implementation for document similarity search across 100+ disciplines using OpenAI embeddings.
- **Multi-Discipline Support**: Dynamic search criteria management through database configuration, supporting contracts post-award, civil engineering, electrical engineering, mechanical engineering, and extensible to additional disciplines.
- **Integration Components**:
  - Universal search functions for all disciplines
  - Discipline-specific search functions with proper table name mapping
  - JavaScript client libraries for web applications
  - Flowise integration for AI-powered document retrieval
  - Edge Functions for HTTP-based access (alternative approach)
- **Key Features**:
  - Dynamic search criteria stored in database table
  - Automatic function resolution based on table names
  - Support for 1536-dimensional OpenAI embeddings
  - Performance optimization with proper indexing
  - Comprehensive error handling and validation
- **Implementation**: See [1350 Vector Search System](./1350_VECTOR_SEARCH_SYSTEM.md) for system overview, [1351 Vector Search Implementation](./1351_VECTOR_SEARCH_IMPLEMENTATION.md) for setup guide, and [1352 Flowise Vector Search Integration](./1352_FLOWISE_VECTOR_SEARCH.md) for Flowise-specific configuration.

[Previous content for remaining sections remains the same...]

### Environment Variables

The following environment variables are used in the project:

- `LLAMA_PARSER_ENDPOINT`: The API endpoint for the Llama Parser service (e.g., `https://cloud.llamaindex.ai`).
- `LLAMA_CLOUD_API_KEY`: The API key for accessing the Llama Parser service.

### Documentation Standards (v2.0)

#### Review Cycles & Maintenance
- Documentation should be reviewed:
  - Monthly for core documentation (0000-0099 range)
  - Quarterly for functional area documentation (0100-0999 range)  
  - Semi-annually for technical components (1000-1999 range)
- Documentation owners should:
  - Update documentation when features change
  - Archive deprecated documentation
  - Maintain version history of significant changes

#### Audit Checklist
- [ ] Verify all documentation files follow naming conventions
- [ ] Check cross-references between documents
- [ ] Validate all code examples are up-to-date
- [ ] Confirm documentation matches current implementation
- [ ] Review for consistent terminology
- [ ] Check for outdated or deprecated content

#### File Naming Conventions

##### Documentation Files (.md)

- Use 4-digit prefixes in hundreds (e.g., 0100_)
- Use uppercase for file names (e.g., DOCUMENTATION_GUIDE.md)
- Use underscores to separate words
- Place files in the `docs/` directory
- Standardized prefixes:
  - 0000-0099: Core documentation
  - 0100-0999: Functional areas
  - 1000-1999: Technical components
  - 2000-9999: Special cases
  - All prefixes must be exactly 4 digits

Example:

```
docs/
├── 0000_DOCUMENTATION_GUIDE.md
├── 0100_GETTING_STARTED.md
└── 1300_00100_LOGIN_PAGE.md
```

##### JavaScript Files (.js)

- Use 5-digit prefixes in hundreds (e.g., 00200*)
- Use lowercase for file names
- Use hyphens to separate words
- Place files in appropriate directories based on functionality:
  - React components: components/ directory
  - Context providers: context/ directory
  - Custom hooks: hooks/ directory
  - Utility functions: utils/ directory
  - Common code: common/ directory

Example:

```
client/src/modules/accordion/
├── 00200-accordion-manager.js
├── 00200-accordion-component.js
├── context/
│   └── 00200-accordion-context.js
└── hooks/
    ├── 00200-accordion-state.js
    └── 00200-accordion-cache.js
```

##### 5-Digit Page Number Interpretation

Page numbers and their associated ranges (e.g., for sectors) are represented using a 5-digit format (e.g., `00102`, `02050`). It is important to note that leading zeros are for formatting convenience and visual alignment only. The numerical value should be interpreted without these leading zeros.

- **Individual Page Numbers**: A page number like `00102` should be interpreted as `102`.
- **Page Ranges**: A range such as `00200-09999` should be interpreted as `200` to `9999`.

This convention ensures consistency in file naming and logical grouping while allowing for a clear numerical understanding of page identifiers and their associated ranges.

### Component Documentation

Components should be documented directly in their source files using JSDoc comments for JavaScript/React files and structured HTML comments for template files.

#### React Component Documentation

```javascript
/**
 * @component ComponentName
 * @description Brief description of the component's purpose
 *
 * @prop {Type} propName - Description of the prop
 * @prop {Type} anotherProp - Description of another prop
 *
 * @example
 * import { ComponentName } from '@components/ComponentName';
 *
 * <ComponentName prop="value" />
 */
```

#### Context Provider Documentation

```javascript
/**
 * @context ContextName
 * @description Purpose of this context
 *
 * @property {Type} value - Description of context value
 * @property {Function} action - Description of context action
 *
 * @example
 * import { useContext } from '@context/ContextName';
 */
```

#### Custom Hook Documentation

```javascript
/**
 * @hook useHookName
 * @description Purpose of this hook
 *
 * @param {Type} param - Description of parameter
 * @returns {Type} Description of return value
 *
 * @example
 * import { useHookName } from '@hooks/useHookName';
 */
```

[Previous content for remaining sections remains the same...]

## Version History

### Current Version: 1.5.0

- **Database Schema Update**: Introduced `pages` table for dynamic page management.
- **Dynamic Page Management**: Implemented backend and frontend logic for adding, storing, and filtering pages by sector and organization.
- **Accordion Filtering**: Enhanced accordion to dynamically display pages based on active sector and organization from database.
- **Organization Management**: Improved consistency in active organization handling across the application.
- Added React component documentation standards
- Updated webpack alias documentation
- Enhanced JavaScript file organization guidelines
- Added component structure documentation
- Updated page implementations with React patterns

[Previous version history remains the same...]

## Optimized Architecture for Organization-Specific Deployments

This section provides a high-level overview of the recommended architecture for supporting multiple organizations with bespoke requirements through independent deployments. For a detailed explanation, refer to the [System Architecture](./0200_SYSTEM_ARCHITECTURE.md#optimized-architecture-for-organization-specific-deployments) document.

This approach eliminates the complexity of multi-tenancy by providing each organization with its own customized application instance. Key aspects include separate codebases, independent deployments, isolated development, and bespoke customization.

The strategy involves using a master template to generate organization-specific codebases, managing prefix ranges for page organization, and utilizing automated scripts for template generation and prefix renumbering. Configuration and asset management are also handled on an organization-specific basis.

For details on the automated scripts used in the template generation process, refer to the [Utilities Architecture](./0250_UTILITIES_ARCHITECTURE.md#automated-template-generation-utilities) document.






#### Configuration Management

**Environment-Specific Settings:**
```javascript
// .env.orgA
ORG_ID=orgA
ORG_NAME="Organization A"
ORG_DOMAIN=orga.company.com
ORG_PREFIX_START=100
ORG_PREFIX_END=3010
DATABASE_URL=postgresql://orga-db.company.com
API_ENDPOINT=https://api-orga.company.com

// .env.orgB  
ORG_ID=orgB
ORG_NAME="Organization B"
ORG_DOMAIN=orgb.company.com
ORG_PREFIX_START=3100
ORG_PREFIX_END=4999
DATABASE_URL=postgresql://orgb-db.company.com
API_ENDPOINT=https://api-orgb.company.com
```

#### Build Process Optimization

**Organization-Specific Webpack Configuration:**
```javascript
// webpack.config.js
const orgId = process.env.ORG_ID || 'orgA';
const orgConfig = require(`./config/org-${orgId}.config.js`);

module.exports = {
  entry: {
    index: `./client/src/organizations/${orgId}/index.jsx`
  },
  resolve: {
    alias: {
      '@org-config': path.resolve(__dirname, `./config/org-${orgId}`),
      '@org-assets': path.resolve(__dirname, `./public/assets/${orgId}`)
    }
  },
  plugins: [
    new webpack.DefinePlugin({
      'process.env.ORG_CONFIG': JSON.stringify(orgConfig)
    })
  ]
};
```

### Risk Assessment and Mitigation

#### Low-Risk Factors

**Simplified Architecture:**
- **No Multi-Tenancy Complexity**: Standard single-application deployment model
- **Proven Technology Stack**: Uses existing React/Webpack architecture
- **Clear Separation**: No shared runtime dependencies between organizations
- **Standard Security Model**: Traditional single-tenant security approaches

#### Potential Challenges and Solutions

**Challenge 1: Template Synchronization**
- **Risk**: Keeping organization codebases in sync with template improvements
- **Solution**: Automated merge tools and selective update mechanisms
- **Mitigation**: Clear documentation of breaking changes and migration guides

**Challenge 2: Code Duplication**
- **Risk**: Duplicated code across organization deployments
- **Solution**: Shared utility libraries and common component packages
- **Mitigation**: Regular refactoring to extract common functionality

**Challenge 3: Maintenance Overhead**
- **Risk**: Managing multiple codebases and deployments
- **Solution**: Automated deployment pipelines and monitoring tools
- **Mitigation**: Standardized operational procedures and documentation

### Implementation Timeline

#### Phase 1: Template Generation Infrastructure (Weeks 1-2)
- Develop automated template creation scripts
- Implement prefix renumbering utilities
- Create organization-specific configuration management
- Set up basic deployment pipeline

#### Phase 2: First Organization Template (Weeks 3-4)
- Generate Organization B from template
- Test prefix renumbering and asset management
- Validate independent deployment process
- Perform comprehensive functionality testing

#### Phase 3: Scaling and Optimization (Weeks 5-6)
- Create additional organization templates
- Optimize build and deployment processes
- Implement monitoring and maintenance tools
- Document operational procedures

### Success Metrics

**Technical Metrics:**
- Template generation time: < 30 minutes per organization
- Build time: Comparable to single-organization builds
- Deployment success rate: > 99%
- Cross-organization isolation: 100% (no shared runtime state)

**Operational Metrics:**
- Independent release capability: Each organization can deploy independently
- Customization flexibility: Organizations can modify 100% of their codebase
- Maintenance efficiency: Template updates propagate to organizations within 1 week
- Developer productivity: No coordination overhead between organization teams

This architecture provides a robust, scalable solution for organization-specific deployments while maintaining the simplicity and reliability of single-tenant applications.

### Design Consistency Assessment

Before diving into architectural choices, it's crucial to assess the level of design consistency across your multi-tenant application:

*   **High Design Consistency:** Most pages follow the same design patterns, layouts, and UI components across all tenants. Customization is primarily limited to branding (logos, color schemes), content, and feature visibility.
*   **Low Design Consistency:** Tenants require significantly different UI/UX, unique page layouts, bespoke components, or entirely different user workflows.

This assessment is a primary driver for the architectural decision.

### Scenario 1: Retaining the Existing Monolithic Structure

In this scenario, a single codebase serves all companies. Differentiation is achieved primarily through configuration, feature flags, and data filtering based on the active organization.

**Pros:**

*   **Lower Initial Overhead:** Simpler to develop, build, and deploy initially.
*   **Easier Universal Updates:** Bug fixes and new features in the core application are immediately available to all companies.
*   **Centralized Code Management:** All code is in one place, simplifying code sharing and dependency management within the monolith.

**Cons:**

*   **Limited Customization:** Bespoke UI/UX or significantly different page layouts per company are difficult to implement without heavily complicating the codebase with conditional logic.
*   **Complex Page Management:** Managing the visibility of a large number of pages across many companies through configuration can become cumbersome.
*   **Code Bloat:** The client bundle contains code for all pages, potentially increasing load times.
*   **Increased Maintenance Complexity:** As company-specific logic and UI variations are added, the codebase can become harder to understand and maintain.
*   **Risk of Customization Conflicts:** Changes for one company might inadvertently affect others.

**Implications:**

*   Customization is primarily limited to what can be controlled via configuration, feature flags, and data.
*   Page visibility is managed through a centralized configuration (`sectionMappings`) filtered by the active organization/sector.
*   Agent logic resides in company-specific Flowise flows, with the client-side code handling interactions based on configuration.
*   Code revisions are managed in a single repository, with potential for conflicts when merging company-specific features.
*   Development teams work on a single codebase, requiring close coordination for company-specific work.

### Scenario 2: Transitioning to a Micro-Frontend Architecture

In this scenario, the client application is decomposed into smaller, independent micro-frontends (e.g., a shared core shell and company-specific micro-frontends). Company-specific code is dynamically loaded based on the active organization.

**Pros:**

*   **High Customization:** Enables significant UI/UX differences and entirely bespoke pages/features per company by allowing company-specific codebases.
*   **Code Isolation:** Provides better isolation between company-specific logic and UI, reducing the risk of unintended side effects.
*   **Independent Deployments:** Company-specific features can be developed and deployed independently of the shared core or other company micro-frontends.
*   **Scalability:** Can be more scalable for large organizations with dedicated development teams working on their specific customizations.

**Cons:**

*   **Higher Initial Overhead:** More complex to design, build, and deploy initially due to the distributed nature of the architecture.
*   **Increased Infrastructure Complexity:** Requires setting up infrastructure for building, deploying, and hosting multiple micro-frontends.
*   **Complex Integration and Orchestration:** Integrating micro-frontends within the shell and managing communication between them adds complexity.
*   **Code Revision Management:** Requires careful planning for managing shared code vs. company-specific code, potentially using a monorepo and clear extension points.
*   **Debugging Challenges:** Debugging issues across multiple dynamically loaded bundles can be more complex.

**Implications:**

*   Company-specific code (pages, components, logic) resides in separate micro-frontend bundles loaded at runtime.
*   A shared core micro-frontend provides common functionalities (shell, shared components, utilities).
*   Page management might involve company-specific configurations or code within their micro-frontends.
*   Agent interaction logic is part of the company-specific micro-frontend, interacting with company-specific Flowise instances.
*   Code revisions are managed with strategies for shared core updates and independent company customizations (e.g., monorepo, extension points).
*   Development teams can be aligned with specific companies or micro-frontends.

### Risk Assessment in Terms of AI Assistant Capabilities

Transitioning to a micro-frontend architecture is complex and high-risk, and this is also true when involving an AI assistant like myself. While I possess extensive knowledge and tool capabilities, limitations exist in:

*   Deep architectural decision-making requiring nuanced business understanding.
*   Grasping implicit dependencies and subtle code nuances.
*   Debugging complex runtime issues across distributed systems.
*   Visual verification and comprehensive UX assessment.
*   Adapting to entirely unforeseen issues creatively.

**Minimizing Risk with AI Assistant Involvement:**

To mitigate these risks and leverage my strengths during such a transition:

*   **Human-Led Architecture and Planning:** Human architects and senior developers should drive the high-level design and planning.
*   **Clear and Specific Instructions:** Provide me with detailed tasks for implementation.
*   **Phased Implementation:** Break down the work into small, verifiable steps.
*   **Leverage AI for Analysis and Repetitive Tasks:** Use me for code analysis, identifying patterns, and automating refactoring.
*   **Continuous Human Verification:** Thoroughly review code changes, perform testing, and visually verify results.
*   **Clear Context Communication:** Provide all relevant documentation and rationale.
*   **Utilize PLAN MODE for Strategy:** Continue strategic discussions in PLAN MODE before implementing changes.

By combining human expertise with AI capabilities in a collaborative and structured manner, the risks can be significantly reduced, enabling a more effective transition.

### Enhanced Risk Quantification

To provide a more concrete understanding of potential failure points, consider these specific risks:

*   **Database Schema Conflicts:** Integrating multiple micro-frontends, especially if they interact with shared data, can lead to complex schema evolution and potential conflicts.
*   **Authentication/Authorization Complexity:** Managing user identities and permissions across distributed frontends requires robust and consistent mechanisms, increasing the attack surface if not handled carefully.
*   **State Management Synchronization Issues:** Maintaining consistent application state across independent micro-frontends can be challenging, leading to data inconsistencies and difficult-to-debug issues.
*   **Performance Degradation:** Dynamically loading multiple bundles can increase initial load times and introduce performance bottlenecks if not optimized.
*   **Network Latency:** Increased inter-service communication can introduce latency, impacting user experience.

### Strengthened Risk Mitigation Strategy

Beyond the existing strategies, consider these additional measures:

*   **Prototype-First Approach:** Before full-scale implementation, build a small, isolated proof-of-concept for a single micro-frontend to validate the architectural choices and integration patterns.
*   **Clear Rollback Strategy:** Define and test clear procedures for reverting changes or entire micro-frontends if critical issues arise post-deployment.
*   **Comprehensive Performance Monitoring:** Implement specific metrics and tools to track load times, API response times, and inter-micro-frontend communication during and after the transition.
*   **Structured User Acceptance Testing (UAT):** Develop rigorous UAT protocols for each micro-frontend and for the integrated system to ensure all functionalities and UX aspects meet requirements.
*   **Automated End-to-End Testing:** Implement automated tests that span across multiple micro-frontends to catch integration issues early.

### Decision Framework for Architectural Choice

To guide the decision between monolithic and micro-frontend architectures, consider the following criteria, with **Design Consistency** being a primary determinant:

*   **Design Consistency (Primary Factor):**
    *   **High Consistency (Monolithic Favored):** If most pages follow the same design and require little customization, a monolithic approach is generally more efficient and less complex. Multi-tenancy can be effectively managed through configuration, data filtering, and minor theme adjustments.
    *   **Low Consistency (Micro-Frontend Favored):** If tenants require significantly different UI/UX, unique page layouts, or entirely bespoke features, a micro-frontend architecture provides the necessary isolation and flexibility.

*   **Number of Companies/Tenants:**
    *   **Monolithic (Recommended for < 20 Tenants):** Highly suitable for a small number of tenants (e.g., less than 20) with consistent design requirements. The simplicity and lower overhead make it the preferred choice.
    *   **Micro-Frontend:** Becomes more viable for a large or rapidly growing number of tenants (e.g., 50+), especially when combined with diverse and evolving customization needs.

*   **Degree of Customization Required (beyond design):**
    *   **Monolithic:** Customization is primarily limited to what can be controlled via configuration, feature flags, and data.
    *   **Micro-Frontend:** Enables significant UI/UX differences, entirely bespoke pages/features, and distinct user workflows.

*   **Development Team Structure and Expertise:**
    *   **Monolithic:** Centralized teams, potentially leading to bottlenecks for company-specific work. Requires careful coordination to avoid conflicts.
    *   **Micro-Frontend:** Can align teams with specific micro-frontends, fostering autonomy and specialized expertise. Requires strong communication and governance for shared components and integration.

*   **Timeline and Budget Constraints:**
    *   **Monolithic:** Generally lower initial cost and faster time-to-market for basic multi-tenancy due to simpler setup.
    *   **Micro-Frontend:** Higher initial investment in design, infrastructure, and tooling due to distributed nature. However, it can offer faster long-term development and deployment for highly customized solutions once the initial setup is mature.

### Technical Debt Considerations

*   **Monolithic:** Technical debt accumulates in a single codebase, affecting all tenants. Refactoring can be a large, risky undertaking.
*   **Micro-Frontend:** Technical debt can be isolated within individual micro-frontends, allowing for more targeted refactoring. However, there's a risk of duplicating technical debt across multiple micro-frontends if not managed with shared libraries and clear guidelines.

</file_content>

Now that you have the latest state of the file, try the operation again with fewer, more precise SEARCH blocks. For large files especially, it may be prudent to try to limit yourself to <5 SEARCH/REPLACE blocks at a time, then wait for the user to respond with the result of the operation before following up with another replace_in_file call to make additional edits.
(If you run into this error 3 times in a row, you may use the write_to_file tool as a fallback.)
</error><environment_details>
# VSCode Visible Files
docs/0000_DOCUMENTATION_GUIDE.md

# VSCode Open Tabs
docs/1300_01900_PROCUREMENT_PAGE.md
docs/1300_02050_INFORMATION_TECHNOLOGY_PAGE.md
docs/0700_UI_SETTINGS.md
docs/0750_IMAGE_THEME_SETTINGS.md
docs/0950_ACCORDION_MANAGEMENT.md
docs/0950_SECTOR_MANAGEMENT.md
client/src/common/js/config/00200-sector-config.js
docs/0200_SYSTEM_ARCHITECTURE.md
docs/0000_DOCUMENTATION_GUIDE.md
docs/0100_GETTING_STARTED.md
docs/0250_UTILITIES_ARCHITECTURE.md
client/src/App.js
scripts/generateAccordionConfig.js
docs/0950_ACCORDION_MANAGEMENT_AUDIT.md

# Current Time
14/06/2025, 10:19:03 am (Africa/Johannesburg, UTC+2:00)

# Context Window Usage
587,525 / 1,048.576K tokens used (56%)

# Current Mode
ACT MODE
</environment_details>
