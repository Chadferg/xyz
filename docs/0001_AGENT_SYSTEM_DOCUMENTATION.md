# Agent System Documentation

This document provides comprehensive documentation for the agent system architecture, including agent definitions, tracking, and relationships.

## Overview

The system maintains **two distinct agent-related tables** with different purposes and data structures, supporting a sophisticated AI agent ecosystem across the EPCM platform.

**⚠️ IMPORTANT UPDATE**: `agents_tracking` is now the **single source of truth** for agent names. The `agent_names` table has been deprecated in favor of using actual agent implementations derived from the codebase.

## Table Structure

### 1. agents_tracking (Single Source of Truth)
**Purpose**: Tracks **individual AI agents** with detailed operational context across the EPCM platform  
**Columns**:
- id (uuid) - Primary key
- agent_name (text) - Specific agent name (e.g., "Construction AI Assistant")
- company (text) - Organization (e.g., "ConstructAI")
- sector (text) - Sector specialization (e.g., "Engineering Procurement Construction Management")
- organization (text) - **Single organization**: "Organisation - EPCM" (all agents)
- phase (text) - Project phase (e.g., "Planning", "Execution", "Pre-Award", "All Phases")
- page_id (uuid) - Foreign key to pages (nullable)
- page_name (text) - Page name (e.g., "Contracts Post Award", "Director Finance")
- page_prefix (text) - Page routing prefix (e.g., "00435", "00889", "03010")
- contributor_id (uuid) - Foreign key to contributors (nullable)
- created_at (timestamp) - Creation time
- updated_at (timestamp) - Last update time
- is_active (boolean) - Active status
- notes (text) - Detailed description
- last_used (timestamp) - Last usage time

**Data Type**: **Individual AI agent instances** - Contains specific AI agents with operational context

**✅ REAL AGENTS SUCCESSFULLY POPULATED** (16 agents total - all under Organisation - EPCM):

### 00435 - Contracts Post Award (6 agents)
- **Legal Analysis Agent** - Analyzes legal documents using LangChain
- **Financial Analysis Agent** - Performs financial analysis on contracts
- **Contract Analysis Agent** - Comprehensive contract analysis using Flowise AI
- **Contract Notifications Agent** - Automated notifications via n8n workflows
- **Correspondence Reply Agent** - AI-powered correspondence generation
- **Minutes Compile Agent** - Compiles meeting minutes from transcripts

### 00889 - Director Finance (3 agents)
- **Finance Minutes Compile Agent** - Compiles financial meeting minutes
- **Method Statement Agent** - Generates method statements for financial processes
- **Finance Risk Assessment Agent** - Performs financial risk assessments

### 03010 - Email Management (5 agents)
- **Email Categorization Agent** - Auto-categorizes emails by type/priority
- **Email Auto Response Agent** - Generates automated email responses
- **Email AI Search Agent** - AI-powered email archive search
- **Email AI Tools Agent** - AI-powered email management tools
- **Email Bulk AI Tools Agent** - Bulk email processing with AI

### 00300 - Construction (2 agents)
- **Construction Progress Agent** - Tracks construction progress using AI
- **Construction Safety Agent** - Analyzes safety data and generates reports

### 2. agent_modal_assignments (Updated)
**Purpose**: Links actual agents to specific modal configurations and pages  
**Columns**:
- id (integer) - Primary key
- agent_name (text) - **Direct agent name** from agents_tracking (no foreign key)
- modal_configuration_id (uuid) - Foreign key to modal_configurations
- page_id (uuid) - Foreign key to pages
- created_at (timestamp) - Creation time
- updated_at (timestamp) - Last update time
- last_used (timestamp) - Last usage timestamp

**Data Type**: **Direct relationship mapping** - Maps actual agents to modals

### 3. agent_names_deprecated (Legacy - Deprecated)
**Status**: **DEPRECATED** - This table has been renamed to `agent_names_deprecated`
**Reason**: Contains generic categories that don't reflect actual agent implementations
**Migration**: All functionality now uses `agents_tracking.agent_name` directly

## Multi-Organization Support Architecture

**Current Implementation**: All pages and agents are assigned to **"Organisation - EPCM"** as the single organization.

**Future Enhancement**: Pages can be configured to support multiple organizations through:
- **Page-to-Organization mapping table** (many-to-many relationship)
- **Organization-specific agent configurations**
- **Cross-organization agent sharing**

## Table Relationship Summary (Updated)

| Table | Purpose | Data Granularity | Status |
|-------|---------|------------------|--------|
| **agents_tracking** | Individual AI agents | Specific instances | ✅ **ACTIVE - Single Source of Truth** |
| **agent_modal_assignments** | Agent-to-modal mappings | Direct relationships | ✅ **ACTIVE - Updated Structure** |
| **agent_names_deprecated** | Legacy categories | Generic definitions | ❌ **DEPRECATED** |

## Agent Source of Truth

**✅ agents_tracking is now the authoritative source** for:
- Agent names and definitions
- Agent-to-page mappings
- Agent operational context
- Modal associations

**All agent names are derived from actual file implementations** with "03" state prefixes, ensuring consistency between the database and the codebase.

## Migration Summary

**✅ COMPLETED 2025-07-22:**
- ✅ Established `agents_tracking` as single source of truth
- ✅ Deprecated `agent_names` table (renamed to `agent_names_deprecated`)
- ✅ Updated `agent_modal_assignments` to use direct agent names
- ✅ Created unified agent view (`agents_unified`)
- ✅ All agents mapped to actual file implementations with "03" state prefix
- ✅ **Updated organization field to use single "Organisation - EPCM"**
- ✅ Removed generic/test agent names

## Usage Guidelines

**For new agent additions:**
1. Add the agent to `agents_tracking` with actual implementation details
2. Ensure the agent name matches the corresponding file with "03" state prefix
3. Update `agent_modal_assignments` to link the agent to relevant modals

**For queries:**
- Use `agents_tracking` for agent definitions
- Use `agents_unified` view for complete agent information including modal assignments
- Do not use `agent_names_deprecated` (legacy table)

## Maintenance Notes

This documentation should be updated whenever:
- New agents are added to the system
- Agent definitions are modified
- Organization assignments change
- New pages are integrated with agents
- Multi-organization support is implemented
