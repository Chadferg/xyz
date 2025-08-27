# 00435 Contracts Post-Award Documentation Master Guide

## Overview Map
```mermaid
graph TD
    A[Master Guide] --> B[Implementation]
    A --> C[Workflows]
    A --> D[Components]
    A --> E[UI Elements]
    B --> B1[[Agent Chatbot Implementation]]
    B --> B2[[Complete Technical Specs]]
    C --> C1[[Drawing Analysis Workflow]]
    D --> D1[[Button States]]
    D --> D2[[Modal System]]
    E --> E1[[Chatbot UI]]
    E --> E2[[State Management]]
```

## Core Documentation Suite

### 1. Agent Chatbot Implementation
**File**: [1300_00435_AGENT-CHATBOT-IMPLEMENTATION-SUMMARY.md](./1300_00435_AGENT-CHATBOT-IMPLEMENTATION-SUMMARY.md)  
**Focus**: High-level architecture and key integrations  
**Contains**:
- System message requirements
- API endpoint configurations
- UI/UX standards
- Troubleshooting matrix

**Related Docs**:
→ For technical details: [Complete Implementation](./1300_00435_LANGCHAIN_CHATBOT_COMPLETE_IMPLEMENTATION.md)  
→ For UI states: [Button States](./1300_00435_BUTTON_STATES.md)

### 2. Complete Technical Specifications 
**File**: [1300_00435_LANGCHAIN_CHATBOT_COMPLETE_IMPLEMENTATION.md](./1300_00435_LANGCHAIN_CHATBOT_COMPLETE_IMPLEMENTATION.md)  
**Focus**: Deep technical implementation details  
**Contains**:
- Component architecture
- CSS variable system
- Event handling patterns
- Performance benchmarks

**Cross-Reference**:
← Used by: Agent Implementation Summary  
→ Required for: Workflow Customization

### 3. Workflow Processes
**File**: [DRAWING_ANALYSIS_WORKFLOW_FIX_SUMMARY.md](./DRAWING_ANALYSIS_WORKFLOW_FIX_SUMMARY.md)  
**Focus**: Architectural drawing analysis sequence  
**Key Sections**:
1. File upload validation
2. LangChain processing
3. GPT-4o integration
4. Result display flow

**Verification Links**:
✓ [Implementation Summary: Section 3.2](./1300_00435_AGENT-CHATBOT-IMPLEMENTATION-SUMMARY.md#verification-checklist)  
✓ [Button States: Workflow Triggers](./1300_00435_BUTTON_STATES.md#workflow-initiation)

## UI Element Documentation

### 4. Button State Management
**File**: [1300_00435_BUTTON_STATES.md](./1300_00435_BUTTON_STATES.md)  
**Critical Information**:
- State transition matrix
- CSS class hierarchy
- Event propagation rules
- Accessibility requirements

**Implementation Links**:
→ See actual CSS: [chatbot-base.css](../../client/src/components/chatbots/base/chatbot-base.css)  
→ State logic: [DrawingsAnalysisModal.js](../../client/src/pages/00435-contracts-post-award/components/modals/00435-03-DrawingsAnalysisModal.js)

## Maintenance Guide

### Version Control
| Document | Current Version | Last Updated |
|----------|-----------------|--------------|
| [Implementation Summary](./1300_00435_AGENT-CHATBOT-IMPLEMENTATION-SUMMARY.md) | 2.1 | 2025-08-26 |
| [Complete Implementation](./1300_00435_LANGCHAIN_CHATBOT_COMPLETE_IMPLEMENTATION.md) | 1.4 | 2025-08-25 |
| [Button States](./1300_00435_BUTTON_STATES.md) | 1.2 | 2025-08-24 |

### Update Protocol
1. Update individual component docs first
2. Update version numbers in changelogs
3. Refresh cross-references in this master guide
4. Verify Mermaid diagram relationships
5. Run documentation integrity check:
```bash
npm run docs:validate 00435
```

## Search Index
**Quick Find Keywords**:
- `#workflow` - Process diagrams and sequences
- `#ui` - Style guides and component behavior  
- `#api` - Endpoint specifications
- `#troubleshooting` - Error resolution

**Full Document Inventory**:
```txt
1. 1300_00435_AGENT-CHATBOT-IMPLEMENTATION-SUMMARY.md
2. 1300_00435_LANGCHAIN_CHATBOT_COMPLETE_IMPLEMENTATION.md  
3. 1300_00435_BUTTON_STATES.md
4. DRAWING_ANALYSIS_WORKFLOW_FIX_SUMMARY.md
