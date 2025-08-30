# 1300_02050_PROMPT_MANAGEMENT_SYSTEM.md

## Status
- [x] Initial draft
- [x] Tech review completed
- [x] Updated for multi-domain prompt management
- [ ] Approved for use
- [ ] Audit completed

## Version History
- v1.0 (2025-08-29): Initial version - Centralized prompt management system for safety analysis
- v1.1 (2025-08-29): Expanded to multi-domain prompt management system

## Overview
This document describes the centralized prompt management system implemented for all AI-powered components. The system allows dynamic prompt retrieval from a database with fallback mechanisms, enabling easy prompt updates without code changes across safety, procurement, contracts, and HR domains.

## System Architecture

### Components

#### 1. Prompts Service (`client/src/common/js/services/promptsService.js`)
Centralized service for prompt retrieval with these key methods:
- `getPromptByKey(promptKey, fallback)`: Retrieves prompt by key with fallback
- `getSafetyPrompts()`: Retrieves all safety-related prompts
- `getSafetyPromptByType(type)`: Retrieves specific safety prompt type

#### 2. Database Storage
Prompts are stored in the `prompts` table with these fields:
- `name`: Human-readable prompt name
- `key`: Unique identifier for programmatic access
- `type`: Category (analysis, chat, template, etc.)
- `category`: Domain category (safety, legal, engineering, etc.)
- `content`: Actual prompt text
- `description`: Brief description of prompt purpose
- `is_active`: Boolean flag for activation status
- `tags`: Array of tags for filtering
- `metadata`: JSON metadata for advanced configuration

#### 3. Import Scripts
Automated scripts generate SQL and JSON files for prompt deployment:
- `client/src/common/scripts/import-safety-prompts.cjs`: Safety analysis prompts
- `client/src/common/scripts/import-procurement-prompts.cjs`: Procurement analysis prompts
- `client/src/common/scripts/import-contracts-prompts.cjs`: Contracts analysis prompts
- `client/src/common/scripts/import-hr-prompts.cjs`: HR recruitment prompts
- Generated data files in `client/src/common/data/`

### Safety Analysis Prompts

#### Core Prompts
1. **Safety Image Analysis Default** (`safety_image_analysis_default`)
   - Content: "Analyze these construction images for safety hazards, focusing on: equipment condition, PPE compliance, environmental risks, and regulatory violations. Provide specific recommendations."
   - Metadata: temperature=0.3, max_tokens=1500

2. **Safety Video Analysis Default** (`safety_video_analysis_default`)
   - Content: "Analyze this construction video for safety hazards, focusing on: real-time equipment monitoring, PPE compliance verification, environmental safety risks, and procedural violations. Provide timestamped observations."
   - Metadata: temperature=0.3, max_tokens=2000

#### Specialized Prompts
3. **Equipment Inspection Safety** (`safety_equipment_inspection`)
   - Focus: Structural integrity, safety features, maintenance status
   - Metadata: temperature=0.2, max_tokens=1200

4. **PPE Compliance Analysis** (`safety_ppe_compliance`)
   - Focus: Helmet usage, safety vest compliance, footwear standards
   - Metadata: temperature=0.2, max_tokens=1000

5. **Hazard Identification** (`safety_hazard_identification`)
   - Focus: Fall risks, electrical hazards, chemical exposure
   - Metadata: temperature=0.3, max_tokens=1800

### Procurement Analysis Prompts

#### Core Prompts
1. **Supplier Analysis Default** (`procurement_supplier_analysis_default`)
   - Content: "Analyze supplier capabilities, financial stability, past performance, and risk factors for procurement decisions. Focus on: technical competence, delivery reliability, quality standards, and cost competitiveness."
   - Metadata: temperature=0.3, max_tokens=2000

2. **Supplier Risk Assessment** (`procurement_risk_assessment`)
   - Focus: Financial risk, supply chain vulnerabilities, compliance issues
   - Metadata: temperature=0.4, max_tokens=1500

3. **Supplier Performance Evaluation** (`procurement_performance_evaluation`)
   - Focus: Delivery performance, quality metrics, service levels
   - Metadata: temperature=0.2, max_tokens=1800

#### Specialized Prompts
4. **Financial Analysis** (`procurement_financial_analysis`)
   - Focus: Financial health, payment terms, creditworthiness
   - Metadata: temperature=0.2, max_tokens=2500

5. **Quality Assessment** (`procurement_quality_assessment`)
   - Focus: Quality systems, certifications, defect rates
   - Metadata: temperature=0.3, max_tokens=2000

6. **Compliance Check** (`procurement_compliance_check`)
   - Focus: Regulatory compliance, ethical standards, legal requirements
   - Metadata: temperature=0.3, max_tokens=1500

7. **Contract Negotiation** (`procurement_contract_negotiation`)
   - Focus: Terms and conditions, pricing strategies, risk allocation
   - Metadata: temperature=0.4, max_tokens=2000

### Contracts Analysis Prompts

#### Core Prompts
1. **Drawing Analysis Default** (`contracts_drawing_analysis_default`)
   - Content: "Analyze construction drawings for technical accuracy, compliance with standards, and potential issues. Focus on: design compliance, specification adherence, constructability concerns, and cost implications."
   - Metadata: temperature=0.2, max_tokens=2500

2. **Technical Review** (`contracts_technical_review`)
   - Focus: Technical specifications, design standards, engineering compliance
   - Metadata: temperature=0.2, max_tokens=3000

3. **Compliance Check** (`contracts_compliance_check`)
   - Focus: Regulatory requirements, building codes, safety standards
   - Metadata: temperature=0.3, max_tokens=2000

4. **Risk Assessment** (`contracts_risk_assessment`)
   - Focus: Contract risks, liability issues, performance guarantees
   - Metadata: temperature=0.4, max_tokens=2000

5. **Change Order Analysis** (`contracts_change_order_analysis`)
   - Focus: Scope changes, cost impacts, schedule implications
   - Metadata: temperature=0.3, max_tokens=1800

### HR Recruitment Prompts

#### Core Prompts
1. **HR Recruitment Assistant Default** (`hr_recruitment_assistant_default`)
   - Content: "You are an HR recruitment assistant helping with CV screening, candidate evaluation, and recruitment processes. Focus on: technical requirements matching, experience validation, cultural fit assessment, and interview preparation."
   - Metadata: temperature=0.3, max_tokens=1500

2. **CV Screening Analysis** (`hr_cv_screening_analysis`)
   - Focus: Skill validation, experience relevance, qualification verification
   - Metadata: temperature=0.2, max_tokens=2000

3. **Interview Question Generator** (`hr_interview_question_generator`)
   - Focus: Technical competency, behavioral assessment, problem-solving
   - Metadata: temperature=0.4, max_tokens=1800

#### Specialized Prompts
4. **Candidate Evaluation Summary** (`hr_candidate_evaluation_summary`)
   - Focus: Strengths, weaknesses, risk factors, development needs
   - Metadata: temperature=0.2, max_tokens=2500

5. **Hiring Process Guidance** (`hr_hiring_process_guidance`)
   - Focus: Job posting, candidate communication, interview scheduling
   - Metadata: temperature=0.3, max_tokens=2000

### Implementation Details

#### Safety Page Components
- **Safety Page** (`client/src/pages/02400-safety/components/02400-safety-page.js`): Imports PromptsService
- **Safety Image Analysis Agent** (`client/src/pages/02400-safety/components/agents/02400-safety-image-analysis-agent.js`): Uses dynamic prompts in API calls
- **Video Analysis Agent** (`client/src/pages/02400-safety/components/agents/02400-video-analysis-agent.js`): Uses dynamic prompts in API calls
- **Safety Image Analysis Modal** (`client/src/pages/02400-safety/components/modals/02400-SafetyImageAnalysisModal.js`): Loads default prompt on mount
- **Video Analysis Modal** (`client/src/pages/02400-safety/components/modals/02400-VideoAnalysisModal.js`): Loads default prompt on mount

#### Procurement Components
- **Supplier Analysis Agent** (`client/src/pages/01900-procurement/components/agents/01900-supplier-analysis-agent.js`): Uses dynamic procurement prompts
- **Financial Analysis Agent** (`client/src/pages/01900-procurement/components/agents/01900-financial-analysis-agent.js`): Specialized financial prompts
- **Quality Analysis Agent** (`client/src/pages/01900-procurement/components/agents/01900-quality-analysis-agent.js`): Quality assessment prompts
- **Performance Analysis Agent** (`client/src/pages/01900-procurement/components/agents/01900-performance-analysis-agent.js`): Performance evaluation prompts
- **Licensing Analysis Agent** (`client/src/pages/01900-procurement/components/agents/01900-licensing-analysis-agent.js`): Compliance check prompts

#### Contracts Components
- **Drawings Analysis Agent** (`client/src/pages/00435-contracts-post-award/components/agents/00435-03-drawings-analysis-agent.js`): Uses drawing analysis prompts
- **Contractor Vetting Agents** (`client/src/pages/02400-safety/02400-contractor-vetting/components/agents/`): Multiple specialized agents with domain prompts

#### HR Components
- **CV Processing Agent** (`client/src/pages/01500-human-resources/components/01500-cv-processing-agent.js`): Uses HR recruitment prompts for chatbot integration

#### Fallback Mechanism
All prompt retrieval includes fallback values to ensure system reliability:
```javascript
const safetyPrompt = await PromptsService.getPromptByKey(
  'safety_image_analysis_default',
  'Analyze these construction images for safety hazards'
);

const procurementPrompt = await PromptsService.getPromptByKey(
  'procurement_supplier_analysis_default',
  'Analyze supplier capabilities and risk factors for procurement decisions'
);

const contractsPrompt = await PromptsService.getPromptByKey(
  'contracts_drawing_analysis_default',
  'Analyze construction drawings for technical accuracy and compliance'
);

const hrPrompt = await PromptsService.getPromptByKey(
  'hr_recruitment_assistant_default',
  'I\'ll help you with CV screening, candidate evaluation, and recruitment processes'
);
```

### Benefits

#### Immediate Benefits
- Centralized prompt management through existing UI
- No code changes needed for prompt updates
- Version control and audit trail for prompt changes
- Maintains backward compatibility with fallbacks

#### Advanced Features
- A/B testing different prompt variations
- Metadata-driven prompt parameters (temperature, max_tokens)
- Multi-language prompt support
- Role-based prompt access control
- Multi-domain prompt organization

### Usage Instructions

#### Adding New Prompts
1. Use the Prompts Management UI to create new entries
2. Or run import scripts to generate SQL/JSON files
3. Or manually insert into the database

#### Updating Existing Prompts
1. Access Prompts Management UI
2. Find prompt by key or name
3. Edit content, metadata, or tags
4. Changes take effect immediately

#### Testing Prompt Variations
1. Create multiple prompts with different keys
2. Use metadata to track variations
3. Implement A/B testing logic in agents
4. Monitor results through analytics

#### Domain-Specific Management
1. **Safety**: Focus on hazard identification and compliance
2. **Procurement**: Emphasize risk assessment and supplier evaluation
3. **Contracts**: Prioritize technical accuracy and legal compliance
4. **HR**: Concentrate on candidate matching and cultural fit

## Status
- [x] Initial draft
- [x] Tech review completed
- [x] Updated for multi-domain prompt management
- [ ] Approved for use
- [ ] Audit completed

## Version History
- v1.0 (2025-08-29): Initial version - Centralized prompt management system for safety analysis
- v1.1 (2025-08-29): Expanded to multi-domain prompt management system
