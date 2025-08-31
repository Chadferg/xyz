# 1300_02050_PROMPT_MANAGEMENT_SYSTEM.md

## Status
- [x] Initial draft
- [x] Tech review
- [ ] Approved for use
- [ ] Audit completed

## Version History
- v1.0 (2025-08-31): Initial prompt management documentation
- v1.1 (2025-08-31): Added Context Enhancement Feature

## Overview
Centralized AI prompt management system with hybrid enhancement capabilities.

## Enhancement Feature Details

### Key Features
```mermaid
graph TD
    A[Enhance Prompt] --> B[AI Suggestions]
    A --> C[Template Insertion]
    A --> D[Manual Context]
    A --> E[Preview & Combine]
```

### UI Components
1. **Enhance Button**: Added to the Actions column in the Prompts Management table
2. **Enhance Modal**: Modal dialog with sections for AI suggestions, template selection, manual input, file attachments, and URLs
3. **Preview Panel**: Shows the combined enhanced prompt before applying changes
4. **File Attachment**: Users can attach files to provide additional context
5. **URL References**: Users can add URLs as references for the AI to consider

### Implementation
1. **Component Structure**:
```javascript
// Enhancement modal component
<EnhancePromptModal 
  initialPrompt={selectedPrompt}
  onEnhance={handleEnhancedPrompt}
/>
```

2. **Core Files**:
- [`EnhancePromptModal.jsx`](client/src/pages/02050-information-technology/components/EnhancePromptModal/EnhancePromptModal.jsx)
- [`EnhancePromptModal.css`](client/src/pages/02050-information-technology/components/EnhancePromptModal/EnhancePromptModal.css)
- [`mockPromptService.js`](client/src/api/mockPromptService.js)

3. **Key Functionality**:
- Hybrid AI/Template/Manual context enhancement
- Mock API service for development
- Logistics-styled UI components
- Error handling and loading states
- Real-time preview of combined content

### Construction Scope of Work Template
```markdown
# Heavy Equipment Scope of Work Template
**Project:** [Project Name]
**Equipment Type:** [Crane/Excavator/Bulldozer etc.]
**Model Number:** [From Vendor Manual]
**Reference Manual:** [Manual ID/Document Number]

## 1. Equipment Specifications (From Vendor Manual)
- **Model:** [Insert from Section 2.1 of manual]
- **Capacity:** [Load capacity from Section 3.2]
- **Power Requirements:** [Electrical specs from Section 4.5]
- **Safety Ratings:** [OSHA compliance from Section 9.3]

## 2. Operational Requirements
- Daily maintenance checklist (per Section 6.1 of manual)
- Required ground conditions (Ref: Section 5.4 Site Preparation)
- Environmental controls (Dust/noise limits from Section 10.2)

## 3. Safety Protocols
- Operator certification requirements (Section 1.4)
- Emergency shutdown procedures (Section 7.8)
- PPE requirements (Section 9.1.2)

## 4. Performance Metrics
- Expected productivity rates (Table 3.5 in manual)
- Fuel consumption benchmarks (Section 4.7)
- Tolerance levels for precision work (Section 5.9)

## 5. Compliance Requirements
- Local regulations ([Jurisdiction] Construction Equipment Act)
- Environmental protections (Section 10.4 Emissions Standards)
- Noise ordinance adherence (Table 10.1 Decibel Limits)
```

### Usage Example
```javascript
// In prompts-management-index.js
const handleEnhancePrompt = (enhancedText) => {
  // Update prompt with enhanced content
  setCurrentPrompt(enhancedText);
};

// Example using crane manual data
const craneSOW = `Heavy Equipment Scope of Work Template
Project: River Bridge Construction
Equipment Type: Mobile Crane
Model Number: Liebherr LTM 1650-8.1
Reference Manual: LTM1650-8.1_OM_EN_2024`;

const enhancedPrompt = await enhancePrompt(craneSOW);

// Trigger enhancement
<Button onClick={() => setShowEnhanceModal(true)}>
  <i className="bi bi-magic"></i> Enhance Prompt
</Button>
```

### API Integration
```javascript
// Mock service endpoints
POST /api/prompts/enhance - Generate AI suggestions
GET /api/prompts/templates - Get available templates
```

## Related Documentation
- [02050 Information Technology Master Guide](1300_02050_MASTER_GUIDE.md)
- [Logistics Modal Patterns](1300_01700_MASTER_GUIDE.md)
- [UI Styling Standards](01700-logistics-tracking.css)

## SQL Schema
- [Unified Prompt System Schema](../sql/01800_unified_prompt_system.sql)

## Status
- [x] Core enhancement functionality
- [x] Mock API service
- [x] UI integration
- [ ] Production API integration
- [ ] User acceptance testing

## Version History
- v1.1 (2025-08-31): Added hybrid enhancement feature
- v1.2 (2025-08-31): Enhanced UI with dedicated enhance button and improved modal
- v1.3 (2025-08-31): Added file attachment and URL reference capabilities
- v1.4 (2025-08-31): Consolidated SQL schema into unified file
