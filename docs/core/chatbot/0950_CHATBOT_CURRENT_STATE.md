# Chatbot System - Current State Documentation

## Overview

This document describes the current implementation state of the chatbot system as of August 2025, including known behaviors, limitations, and implementation details.

## Current Implementation Status

### Page 00435 Contracts Post-Award Chatbot Behavior

#### Document Chatbot Visibility

- The document chatbot is currently **state-dependent** and only visible when a state button (Agents, Upserts, Workspace) is selected
- According to design documentation, it should be **always visible** but current implementation requires state selection
- This behavior is intentional in the current codebase pending future enhancement

#### Visual Appearance

- Chatbot uses **orange color scheme** (#FF8C00, #FFA500) as specified
- Button is designed to be **circular** with document count badge
- Some users have reported **rectangle-like artifacts** in certain viewing conditions
- These artifacts may be related to CSS rendering differences across environments

## Known Issues and Limitations

### 1. Rectangle Display Artifact

**Description**: Some users report rectangular appearance on the circular chatbot button
**Current Status**: Under investigation
**Possible Causes**:

- CSS conflicts with page styling
- Z-index or positioning issues
- Document count badge rendering
- Browser-specific rendering differences
- Render deployment environment differences

### 2. Document Chatbot Visibility

**Description**: Document chatbot not always visible as designed
**Current Status**: Working as implemented (state-dependent)
**Expected Behavior**: Should be visible at all times
**Workaround**: Select any state button to make chatbot visible

## Implementation Details

### Current Code Structure

```
client/src/pages/00435-contracts-post-award/
├── components/
│   ├── chatbots/
│   │   ├── 00435-document-langchain.js    # Document chatbot component
│   │   ├── 0435-document-chatbot.css      # Page-specific styling
│   │   └── [backup files]
│   └── 00435-contracts-post-award-page.js # Main page component
├── 00435-index.js                         # Page entry point
└── [other components]
```

### Chatbot Service Integration

The system uses a unified chatbot service for consistency:

- `client/src/components/chatbots/chatbotService.js`
- Base component: `client/src/components/chatbots/base/ChatbotBase.js`
- Base styles: `client/src/components/chatbots/base/chatbot-base.css`

## Testing and Verification

### Current Working Features

- ✅ Orange color scheme implementation
- ✅ Circular button design
- ✅ Document count badge functionality
- ✅ Chat message exchange
- ✅ State-based chatbot switching
- ✅ Responsive design

### Environment-Specific Notes

- **Local Development**: Generally works as expected
- **Render Deployment**: May show rectangle artifacts
- **Different browsers**: Rendering may vary slightly

## Future Enhancement Opportunities

### Priority Improvements

1. **Make document chatbot always visible** - Remove state dependency
2. **Investigate rectangle artifacts** - Resolve CSS/rendering issues
3. **Enhance cross-environment consistency** - Ensure consistent appearance

### Long-term Goals

- Implement vector search capabilities
- Add advanced document analysis features
- Improve performance and scalability
- Enhance user customization options

## Troubleshooting Guide

### Rectangle Artifact Investigation Steps

1. Check browser developer tools for CSS conflicts
2. Verify z-index and positioning properties
3. Test in different browser environments
4. Compare local vs Render deployment rendering
5. Check for CSS override conflicts

### Chatbot Visibility Testing

1. Load page without selecting state
2. Verify document chatbot visibility status
3. Select state and confirm chatbot appears
4. Test chat functionality in each state

## Configuration and Customization

### Theme Colors

Current discipline-specific themes:

- Contracts (00435): Orange (#FF8C00)
- Quality Control (02250): Green
- Logistics (01700): Blue
- Security (02500): Red
- Developer (00872): Purple
- IT (02050): Gray

### Customization Points

- CSS variables in `chatbot-base.css`
- Page-specific overrides in `0435-document-chatbot.css`
- Component props in `00435-document-langchain.js`

## Status Summary

**Current Implementation**: ✅ Functional but with known limitations
**Documentation**: ✅ Current state documented
**Testing**: ✅ Basic functionality verified
**Enhancement Priority**: Medium - Rectangle artifacts and visibility issues

---

**Document Created**: August 19, 2025
**Status**: For Reference - No changes to current implementation planned
**Next Review**: To be determined
