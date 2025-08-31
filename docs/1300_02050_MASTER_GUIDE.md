# 1300_02050_MASTER_GUIDE.md - Information Technology Page

## Status
- [x] Initial draft
- [x] Tech review
- [ ] Approved for use
- [ ] Audit completed

## Version History
- v1.0 (2025-08-27): Initial Information Technology Page Guide
- v1.1 (2025-08-29): Added Prompt Management System documentation

## Overview
Documentation for the Information Technology page (02050) covering IT infrastructure, system management, cybersecurity, and AI prompt management.

## Page Structure
**File Location:** `client/src/pages/02050-information-technology`
```javascript
export default function InformationTechnologyPage() {
  return (
    <PageLayout>
      <ITDashboard />
      <InfrastructureManagement />
      <SystemManagement />
      <Cybersecurity />
      <PromptManagement />
    </PageLayout>
  );
}
```

## Requirements
1. Use 02050-series IT components (02051-02099)
2. Implement IT infrastructure management workflows
3. Support system management tools
4. Maintain cybersecurity systems
5. Provide centralized AI prompt management

## Implementation
```bash
node scripts/it-system/setup.js --full-config

# Prompt Management System
cd client/src/pages/02050-information-technology/components/DevSettings
npm run start-prompts-management
```

## Prompt Management System

### Core Features
- **Centralized Prompt Storage**: All AI prompts stored in database with metadata
- **Dynamic Prompt Retrieval**: Agents fetch prompts dynamically at runtime
- **Fallback Mechanisms**: Hardcoded prompts used when database unavailable
- **Multi-tenant Support**: Organization/sector-based prompt filtering
- **Multi-domain Support**: Safety, Procurement, Contracts, and HR prompt categories
- **Import/Export Tools**: Automated prompt management scripts

### Key Components
1. **PromptsManagement.jsx** - Web UI for managing prompts
2. **promptsService.js** - Client-side prompt retrieval service
3. **Multiple JSON files** - Domain-specific prompt definitions
4. **Multiple import scripts** - Automated import/export for each domain

### Safety Analysis Prompts
- `safety_image_analysis_default` - Default image analysis prompt
- `safety_video_analysis_default` - Default video analysis prompt
- `safety_equipment_inspection` - Equipment inspection prompt
- `safety_ppe_compliance` - PPE compliance analysis
- `safety_hazard_identification` - Hazard identification prompt

### Procurement Analysis Prompts
- `procurement_supplier_analysis_default` - Default supplier analysis prompt
- `procurement_risk_assessment` - Supplier risk assessment
- `procurement_performance_evaluation` - Performance evaluation
- `procurement_financial_analysis` - Financial health assessment
- `procurement_quality_assessment` - Quality management evaluation
- `procurement_compliance_check` - Licensing compliance check
- `procurement_contract_negotiation` - Contract negotiation support

### Contracts Analysis Prompts
- `contracts_drawing_analysis_default` - Default drawing analysis prompt
- `contracts_technical_review` - Technical specification review
- `contracts_compliance_check` - Regulatory compliance check
- `contracts_risk_assessment` - Contract risk assessment
- `contracts_change_order_analysis` - Change order impact analysis

### HR Recruitment Prompts
- `hr_recruitment_assistant_default` - Default HR recruitment assistant
- `hr_cv_screening_analysis` - CV screening and candidate comparison
- `hr_interview_question_generator` - Position-specific interview questions
- `hr_candidate_evaluation_summary` - Candidate evaluation and recommendations
- `hr_hiring_process_guidance` - Hiring process best practices

### Usage Examples
```javascript
// Get safety image analysis prompt
const imagePrompt = await PromptsService.getPromptByKey(
  'safety_image_analysis_default',
  'Analyze these construction images for safety hazards'
);

// Get procurement supplier analysis prompt
const supplierPrompt = await PromptsService.getPromptByKey(
  'procurement_supplier_analysis_default',
  'Analyze supplier capabilities and risk factors for procurement decisions'
);

// Get contracts drawing analysis prompt
const drawingPrompt = await PromptsService.getPromptByKey(
  'contracts_drawing_analysis_default',
  'Analyze construction drawings for technical accuracy and compliance'
);

// Get HR recruitment assistant prompt
const hrPrompt = await PromptsService.getPromptByKey(
  'hr_recruitment_assistant_default',
  'I\'ll help you with CV screening, candidate evaluation, and recruitment processes'
);

// Use in safety analysis agent
const agent = new SafetyImageAnalysisAgent();
const result = await agent.analyzeSafetyImages(files, null, 'image', { 
  prompt: imagePrompt 
});
```


## Related Documentation
- [0600_IT_INFRASTRUCTURE.md](../docs/0600_IT_INFRASTRUCTURE.md)
- [0700_SYSTEM_MANAGEMENT.md](../docs/0700_SYSTEM_MANAGEMENT.md)
- [0800_CYBERSECURITY.md](../docs/0800_CYBERSECURITY.md)
- [1300_02050_PROMPT_MANAGEMENT_SYSTEM.md](../docs/1300_02050_PROMPT_MANAGEMENT_SYSTEM.md)

## Status
- [x] Core IT dashboard implemented
- [ ] Infrastructure management module integration
- [ ] System management tools
- [ ] Cybersecurity system
- [x] Prompt Management System implemented
- [x] Context Enhancement Feature with dedicated UI
- [x] File attachment and URL reference capabilities
- [x] Consolidated SQL schema

## Version History
- v1.0 (2025-08-27): Initial information technology page structure
- v1.1 (2025-08-29): Added Prompt Management System integration and documentation
- v1.2 (2025-08-31): Added Context Enhancement Feature documentation
- v1.3 (2025-08-31): Enhanced UI with dedicated enhance button and improved modal
- v1.4 (2025-08-31): Added file attachment and URL reference capabilities
- v1.5 (2025-08-31): Consolidated SQL schema into unified file
