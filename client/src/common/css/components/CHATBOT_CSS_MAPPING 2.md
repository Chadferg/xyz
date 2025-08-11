# Chatbot CSS Mapping - Page and Element Usage Tracking

## Overview
This document tracks where each chatbot CSS element is being used across different pages in the application. This provides visibility into the current state of chatbot styling and helps with maintenance and consistency.

## Current Chatbot Implementations

### 1. ChatbotBase Component (Primary Implementation)
**File**: `client/src/components/chatbots/base/chatbot-base.css`
**Usage**: Primary chatbot component used across multiple pages
**Pages Using This**: 
- 00435-contracts-post-award (via ChatbotBase component)
- Other pages that use the ChatbotBase component

#### CSS Classes Used:
- `.document-chatbot-container` - Main container
- `.document-chat-toggle-button` - Toggle button
- `.document-chat-window` - Chat window
- `.document-chat-header` - Chat header
- `.document-chat-messages` - Messages container
- `.document-chat-input` - Input area
- Various utility classes for styling

### 2. Consolidated Chatbot CSS (Deprecated but Still Referenced)
**File**: `client/src/common/css/components/00200-chatbot-consolidated.css`
**Usage**: Legacy consolidated styling approach
**Pages Using This**:
- Pages that import `00200-chatbot.css` which references this file

#### CSS Classes Used:
- `.construction-chat` - Legacy container
- `.chatbot-base` - Base styling
- `.document-chatbot` - Document chatbot styling
- `.chatbot-modal` - Modal styling
- Various utility classes

### 3. Page-Specific Chatbot Implementations

#### 00435 Contracts Post-Award
**Files**: 
- `client/src/pages/00435-contracts-post-award/components/chatbots/00435-document-langchain.js`
- `client/src/pages/00435-contracts-post-award/components/chatbots/0435-04-document-langchain.js`
**Usage**: Page-specific chatbot implementations
**CSS References**: 
- References `./0435-document-chatbot.css` (file doesn't exist yet)
- Also references `../../../components/chatbots/base/chatbot-base.css`

#### 0850 Civil Engineering
**Files**: 
- `client/src/pages/0850-civil-engineering/components/chatbots/0850-01-workspace-flowise.js`
- `client/src/pages/0850-civil-engineering/components/chatbots/0850-02-upsert-flowise.js`
- `client/src/pages/0850-civil-engineering/components/chatbots/0850-03-agent-flowise.js`
**Usage**: Page-specific Flowise chatbot implementations
**CSS References**: Uses Flowise embedded styling

#### 0200 Commercial
**Files**: 
- `client/src/pages/0200-commercial/components/chatbots/0200-01-workspace-flowise.js`
- `client/src/pages/0200-commercial/components/chatbots/0200-02-upsert-flowise.js`
- `client/src/pages/0200-commercial/components/chatbots/0200-03-agent-flowise.js`
**Usage**: Page-specific Flowise chatbot implementations
**CSS References**: Uses Flowise embedded styling

#### 0435 Contracts Post-Award (Alternative)
**Files**: 
- `client/src/pages/0435-contracts-post-award/components/chatbots/0435-01-workspace-flowise.js`
- `client/src/pages/0435-contracts-post-award/components/chatbots/0435-02-upsert-flowise.js`
- `client/src/pages/0435-contracts-post-award/components/chatbots/0435-03-agent-flowise.js`
**Usage**: Page-specific Flowise chatbot implementations
**CSS References**: Uses Flowise embedded styling

## CSS Class Mapping by Page

### 00435 Contracts Post-Award
**Container Classes**:
- `.chatbot-container-wrapper` (inline styles in component)
- Uses ChatbotBase component styling

**Button Classes**:
- `.document-chat-toggle-button` (from ChatbotBase)
- `.chat-icon` (from ChatbotBase)

### 0850 Civil Engineering
**Container Classes**:
- Uses Flowise embedded container styling

**Button Classes**:
- Flowise default toggle button styling

### 0200 Commercial
**Container Classes**:
- Uses Flowise embedded container styling

**Button Classes**:
- Flowise default toggle button styling

### Other Pages with Generic References
**Container Classes**:
- `#chatbot-container` (generic ID reference)
- `.chatbot-container` (generic class reference)

## Recommendations for Better Organization

### 1. Standardize on ChatbotBase Component
All new chatbot implementations should use the ChatbotBase component which provides consistent styling and functionality.

### 2. Create Page-Specific CSS Documentation
Each page that uses chatbots should have documentation indicating:
- Which chatbot implementation is being used
- What CSS classes are being applied
- Any page-specific overrides or customizations

### 3. Consolidate CSS Files
Remove redundant CSS files and ensure all chatbot styling comes from a single source (ChatbotBase CSS).

### 4. Create a CSS Usage Registry
Maintain this document as the central registry for tracking where chatbot CSS is used across the application.

## Future Improvements

### 1. CSS Custom Properties
Use CSS variables for consistent colors, spacing, and other design tokens across all chatbot implementations.

### 2. Theme Support
Build in support for different themes per page or user preference.

### 3. Responsive Design
Ensure all chatbot styles include proper responsive considerations.

### 4. Animation Enhancements
Continue to improve the user experience with smooth animations and transitions.

## Maintenance Guidelines

### For Developers
1. **Check this mapping document first**: Before implementing chatbot styling, check if the style already exists
2. **Use ChatbotBase component**: For new implementations, use the ChatbotBase component
3. **Update this document**: When adding new chatbot implementations, update this mapping document
4. **Follow CSS organization**: Add new styles to the appropriate section in the ChatbotBase CSS file

### For Legacy Code
1. **Gradual migration**: Migrate legacy chatbot implementations to use ChatbotBase when possible
2. **Maintain backward compatibility**: Ensure existing functionality is preserved during migration
3. **Document changes**: Update this mapping document when making changes to chatbot implementations
