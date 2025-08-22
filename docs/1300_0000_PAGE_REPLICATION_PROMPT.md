# Page Replication Prompt

## Objective
Create a new page that replicates the functionality and structure of the 00435 Contracts Post-Award page template, ensuring consistency across all engineering discipline pages while maintaining proper routing, accordion integration, and functionality.

## Reference Template
Use the **00435 Contracts Post-Award page** as your primary template and guide. This template is located at:
- Component: [`client/src/pages/00435-contracts-post-award/components/00435-contracts-post-award-page.js`](client/src/pages/00435-contracts-post-award/components/00435-contracts-post-award-page.js)
- Index: [`client/src/pages/00435-contracts-post-award/00435-index.js`](client/src/pages/00435-contracts-post-award/00435-index.js)
- CSS: [`client/src/common/css/pages/00435-contracts-post-award/00435-pages-style.css`](client/src/common/css/pages/00435-contracts-post-award/00435-pages-style.css)

## Page Information Required
Before starting implementation, provide the following information:
1. **Page Code**: The 5-digit page code (e.g., 00871 for Process Engineering)
2. **Page Name**: The full page name (e.g., "Process Engineering")
3. **URL Path**: The URL path for routing (e.g., "/process-engineering")
4. **Discipline Focus**: Brief description of the discipline/department focus

## Required File Structure
Create the following files with the exact naming convention:

### 1. Component File
**Path**: `client/src/pages/00XXX-[page-name]/components/00XXX-[page-name]-page.js`
- Replace `00XXX` with your 5-digit page code
- Replace `[page-name]` with kebab-case page name

### 2. Index File
**Path**: `client/src/pages/00XXX-[page-name]/00XXX-index.js`
- Replace `00XXX` with your 5-digit page code
- Replace `[page-name]` with kebab-case page name

### 3. CSS File
**Path**: `client/src/common/css/pages/00XXX-[page-name]/00XXX-pages-style.css`
- Replace `00XXX` with your 5-digit page code
- Replace `[page-name]` with kebab-case page name

## Component Requirements

### Core Structure
1. **React Component**: Use React with hooks ([`useState`](https://react.dev/reference/react/useState), [`useEffect`](https://react.dev/reference/react/useEffect))
2. **State Management**: Implement three-state system:
   - `agents`: For discipline-specific AI agents
   - `upserts`: For document upload/import functionality
   - `workspace`: For workspace management tools
3. **Modal Integration**: Use [`useModal`](client/src/components/modal/hooks/00170-useModal.js) hook with proper modal IDs
4. **Accordion Integration**: Integrate with [`AccordionProvider`](client/src/modules/accordion/context/00200-accordion-context.js) and [`AccordionComponent`](client/src/modules/accordion/00200-accordion-component.js)
5. **Chatbot Integration**: Implement [`ChatbotBase`](client/src/components/chatbots/base/ChatbotBase.js) with discipline-specific configuration
6. **Background Image**: Use [`getThemedImagePath`](client/src/common/js/ui/00210-image-theme-helper.js) for background image handling

### Required Imports
```javascript
import React, { useState, useEffect } from "react";
import ChatbotBase from "@components/chatbots/base/ChatbotBase";
import { AccordionComponent } from "@modules/accordion/00200-accordion-component.js";
import { AccordionProvider } from "@modules/accordion/context/00200-accordion-context.js";
import settingsManager from "@common/js/ui/00200-ui-display-settings.js";
import { useModal } from '@components/modal/hooks/00170-useModal.js';
import { getThemedImagePath } from "@common/js/ui/00210-image-theme-helper.js";
```

### State Button Implementation
Implement three state buttons with proper event handling:
```javascript
<button
  type="button"
  className={`state-button ${currentState === "agents" ? "active" : ""}`}
  onClick={() => handleStateChange("agents")}
>
  Agents
</button>
<button
  type="button"
  className={`state-button ${currentState === "upserts" ? "active" : ""}`}
  onClick={() => handleStateChange("upserts")}
>
  Upserts
</button>
<button
  type="button"
  className={`state-button ${currentState === "workspace" ? "active" : ""}`}
  onClick={() => handleStateChange("workspace")}
>
  Workspace
</button>
```

## Agent Development Requirements

### Four Unique Agents Required
Develop **4 discipline-specific agents** that are unique to your page. These agents should be relevant to the specific discipline/department and provide specialized functionality.

### Agent Implementation Pattern
Each agent is implemented as a modal button that appears when the "agents" state is selected:

```javascript
{currentState === "agents" && (
  <>
    {/* Agent 1 */}
    <button
      type="button"
      className="modal-trigger-button"
      onClick={() => handleOpenModal('Agent1Modal', { 
        modalTitle: "Agent 1 Name",
        triggerPage: "00XXX-[page-name]"
      })}
    >
      🔧 Agent 1 Name
    </button>
    {/* Agent 2 */}
    <button
      type="button"
      className="modal-trigger-button"
      onClick={() => handleOpenModal('Agent2Modal', { 
        modalTitle: "Agent 2 Name",
        triggerPage: "00XXX-[page-name]"
      })}
    >
      📊 Agent 2 Name
    </button>
    {/* Agent 3 */}
    <button
      type="button"
      className="modal-trigger-button"
      onClick={() => handleOpenModal('Agent3Modal', { 
        modalTitle: "Agent 3 Name",
        triggerPage: "00XXX-[page-name]"
      })}
    >
      📋 Agent 3 Name
    </button>
    {/* Agent 4 */}
    <button
      type="button"
      className="modal-trigger-button"
      onClick={() => handleOpenModal('Agent4Modal', { 
        modalTitle: "Agent 4 Name",
        triggerPage: "00XXX-[page-name]"
      })}
    >
      ⚙️ Agent 4 Name
    </button>
  </>
)}
```

### Agent Examples by Discipline
Use these as inspiration for discipline-specific agents:

**Engineering Disciplines:**
- Design Review Agent
- Specification Generator
- Compliance Checker
- Technical Documentation Assistant

**Project Management:**
- Schedule Optimizer
- Resource Allocator
- Risk Assessment Agent
- Progress Reporter

**Finance/Commercial:**
- Cost Analyzer
- Budget Tracker
- Invoice Processor
- Financial Reporter

**Legal/Contracts:**
- Contract Analyzer (like 00435)
- Compliance Monitor
- Risk Identifier
- Document Reviewer

### Standard Upserts State
Keep the standard upserts functionality from the template:
```javascript
{currentState === "upserts" && (
  <>
    <button onClick={() => handleOpenModal('UpsertFileModal', {...})}>
      📄 Upload Files
    </button>
    <button onClick={() => handleOpenModal('UpsertUrlModal', {...})}>
      🌐 Import from URL
    </button>
    <button onClick={() => handleOpenModal('UpsertCloudModal', {...})}>
      ☁️ Cloud Import
    </button>
    <button onClick={() => handleOpenModal('UpsertUnstructuredModal', {...})}>
      ⚙️ Advanced/Bulk
    </button>
  </>
)}
```

### Workspace State Customization
Customize the workspace state with 2-3 discipline-specific tools:
```javascript
{currentState === "workspace" && (
  <>
    <button onClick={() => handleOpenModal('WorkspaceTool1Modal', {...})}>
      🛠️ Discipline Tool 1
    </button>
    <button onClick={() => handleOpenModal('WorkspaceTool2Modal', {...})}>
      📊 Discipline Tool 2
    </button>
  </>
)}
```

## CSS Requirements

### Base Structure
Copy the CSS structure from [`00435-pages-style.css`](client/src/common/css/pages/00435-contracts-post-award/00435-pages-style.css) and adapt:

1. **Update Class Names**: Replace `A-0435-` prefixes with `A-00XXX-` (your page code)
2. **Update Page Class**: Replace `.contracts-post-award-page` with your page-specific class
3. **Import Base Styles**: Include required imports:
   ```css
   @import "../../base/00200-all-base.css";
   @import "../../components/00200-all-components.css";
   ```

### Background Image
Ensure proper background image handling:
```css
.your-page-name-page {
  background-size: cover;
  background-position: center bottom;
  background-repeat: no-repeat;
  background-attachment: fixed;
  min-height: 100vh;
  width: 100%;
}
```

## Routing Integration

### App.js Updates Required
Add the following to [`client/src/App.js`](client/src/App.js):

1. **Import Statement**:
```javascript
import { YourPageComponent } from "./pages/00XXX-[page-name]/00XXX-index.js";
```

2. **Route Definition**:
```javascript
<Route path="/your-url-path" element={<YourPageComponent />} />
```

### Index File Structure
Create proper exports in your index file:
```javascript
/**
 * [Page Name] Page Index - Entry point for [Page Name] section
 */

import React from 'react';
import YourPageComponent from './components/00XXX-[page-name]-page.js';

// Export the main component
export { YourPageComponent as default };

// Also export named exports for flexibility
export { YourPageComponent };
export { YourPageComponent as YourPageName };
```

## Accordion System Integration

### Server-Side Configuration
Ensure your page is properly configured in [`server/src/routes/accordion-sections-routes.js`](server/src/routes/accordion-sections-routes.js):

```javascript
{
  id: 'subsection-00XXX',
  title: 'Your Page Name',
  links: [
    { title: 'Your Page Name', url: '/your-url-path' },
    { title: 'All Documents', url: '/all-documents' },
    { title: 'Email Management', url: '/email-management' }
  ]
}
```

## ChatbotBase Configuration

### Required Configuration
Configure the ChatbotBase component with discipline-specific settings:

```javascript
<ChatbotBase
  pageId="00XXX-[page-name]"
  disciplineCode="00XXX"
  userId="demo-user-001"
  chatType={currentState === 'agents' ? 'agent' :
           currentState === 'upserts' ? 'upsert' : 'workspace'}
  title={`${currentState.charAt(0).toUpperCase() + currentState.slice(1)} Chat`}
  welcomeMessage="Ask me anything about your [discipline] tasks. I'm here to help!"
  exampleQueries={
    currentState === 'agents'
      ? [
          "What [discipline-specific] tasks are due this week?",
          "Summarize the latest [discipline] updates",
          "Create a [discipline] task list",
          "What are the key [discipline] action items?"
        ]
      : currentState === 'upserts'
      ? [
          "Upload the new [discipline] documents",
          "Import [discipline] files from the shared folder",
          "Process the latest [discipline] correspondence",
          "Add these [discipline] specifications to the knowledge base"
        ]
      : [
          "Show me the current [discipline] project status",
          "What are the upcoming [discipline] deadlines?",
          "Display the [discipline] team assignments",
          "Provide an overview of the [discipline] budget"
        ]
  }
  enableDocumentCount={currentState === 'agents'}
  enableCitations={true}
  autoFocus={true}
  theme={{
    primary: "#ffa500",
    secondary: "#ff8c00",
    accent: "#ff4500",
    background: "white",
    border: "#FFE8CC",
    text: "#333",
    welcome: "#8B4513"
  }}
/>
```

## Implementation Checklist

### Pre-Implementation
- [ ] Identify the 5-digit page code
- [ ] Define the page name and URL path
- [ ] Plan 4 discipline-specific agents
- [ ] Plan 2-3 workspace tools

### File Creation
- [ ] Create component file with proper naming
- [ ] Create index file with proper exports
- [ ] Create CSS file with adapted styles
- [ ] Update background image reference

### Component Implementation
- [ ] Implement three-state system
- [ ] Add proper imports and hooks
- [ ] Configure ChatbotBase integration
- [ ] Implement accordion integration
- [ ] Add modal integration with useModal
- [ ] Implement logout functionality

### Agent Development
- [ ] Design 4 unique discipline-specific agents
- [ ] Implement agent modal buttons
- [ ] Configure agent-specific functionality
- [ ] Test agent modal triggering

### Routing Integration
- [ ] Add import to App.js
- [ ] Add route definition to App.js
- [ ] Test direct URL navigation
- [ ] Test accordion navigation

### Testing & Validation
- [ ] Test page loading via direct URL
- [ ] Test page loading via accordion
- [ ] Test all three state transitions
- [ ] Test all modal button functionality
- [ ] Test chatbot integration
- [ ] Test responsive design
- [ ] Verify background image display
- [ ] Test logout functionality

### Final Verification
- [ ] Confirm accordion integration works
- [ ] Verify all agents are discipline-specific
- [ ] Test in different organization contexts
- [ ] Validate CSS styling consistency
- [ ] Confirm proper error handling

## Quality Standards

### Code Quality
- Follow React best practices and hooks patterns
- Use proper error handling and loading states
- Implement proper accessibility features
- Follow existing code style and conventions

### User Experience
- Ensure smooth state transitions
- Provide clear visual feedback
- Maintain consistent styling with other pages
- Ensure responsive design works on all devices

### Performance
- Optimize component rendering
- Implement proper cleanup in useEffect
- Ensure efficient state management
- Minimize unnecessary re-renders

## Success Criteria

Your page replication is successful when:
1. ✅ Page loads correctly via direct URL and accordion navigation
2. ✅ All three states (agents, upserts, workspace) function properly
3. ✅ Four unique discipline-specific agents are implemented and functional
4. ✅ ChatbotBase integration works with proper discipline configuration
5. ✅ Background image displays correctly with theming support
6. ✅ All modal buttons trigger appropriate modals
7. ✅ Accordion integration maintains proper navigation
8. ✅ CSS styling is consistent with the 00435 template
9. ✅ Responsive design works across different screen sizes
10. ✅ No console errors or warnings during operation

## Support Resources

- **Template Reference**: [`00435-contracts-post-award-page.js`](client/src/pages/00435-contracts-post-award/components/00435-contracts-post-award-page.js)
- **Documentation**: [`docs/1300_0000_PAGE_REPLICATIONS.md`](docs/1300_0000_PAGE_REPLICATIONS.md)
- **Modal System**: [`useModal hook`](client/src/components/modal/hooks/00170-useModal.js)
- **Accordion System**: [`AccordionComponent`](client/src/modules/accordion/00200-accordion-component.js)
- **Chatbot Base**: [`ChatbotBase`](client/src/components/chatbots/base/ChatbotBase.js)

Remember: The goal is to create a page that maintains the exact functionality and user experience of the 00435 template while providing discipline-specific agents and content that are unique and valuable to users of that particular page.
