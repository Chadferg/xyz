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
  country_code VARCHAR(2) NOT NULL CHECK (country_code IN ('ZA', 'GN', 'SA')),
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
  E --> H[EnhanceDescriptionPanel]
  H --> I[AI Analysis]
  H --> J[RichTextEditor]
  H --> K[TemplateSuggestions]
```

## Template Enhancement System

### Core Enhancement Features

**Template-Driven Content Generation:**
The system integrates structured templates from the Prompt Management System (1300_02050) with document-specific content injection:

1. **Equipment Specifications Template**

   - **Context**: Pulls specs from vendor manuals and equipment database
   - **Structure**: Section-cross-referenced specifications (Model: Section 2.1, Capacity: 3.2, Safety: 9.3)
   - **Automation**: Auto-populates from selected equipment records

2. **Safety Protocols Template**

   - **Context**: OSHA/IOSHA compliance requirements
   - **Structure**: Certification, emergency procedures, PPE requirements
   - **Validation**: Cross-references with compliance standards

3. **Compliance Requirements Template**
   - **Context**: Regional regulatory frameworks (ZA/GN/SA)
   - **Structure**: Construction regulations, environmental protections, noise ordinances
   - **Updates**: Template synchronization with legal compliance databases

### Dynamic Template Injection Process

```mermaid
graph TD
    A[Select Template] --> B[Analyze Document Type]
    B --> C{Equipment Order?}
    C -->|Yes| D[Inject Equipment Specs]
    C -->|No| E[General Template]
    D --> F[Merge Content]
    E --> F
    F --> G[Apply AI Suggestions]
    G --> H[Final Validation]
```

**Runtime Enhancement Behavior:**

```javascript
// Multi-stage enhancement from 01900-ScopeOfWorkModal.js
const ENHANCEMENT_TEMPLATES = {
  equipment: `## Equipment Specifications
- Model: [Insert from Section 2.1 of manual]
- Capacity: [Load capacity from Section 3.2]
- Power Requirements: [Electrical specs from Section 4.5]
- Safety Ratings: [OSHA compliance from Section 9.3]`,

  safety: `## Safety Protocols
- Operator certification requirements
- Emergency shutdown procedures
- PPE requirements`,
};

const applyEnhancements = () => {
  let enhancedContent = formData.description;

  // Stage 1: Template Injection
  if (selectedTemplate) {
    enhancedContent += `\n\n${ENHANCEMENT_TEMPLATES[selectedTemplate]}`;
  }

  // Stage 2: Equipment Data Integration
  if (selectedEquipment.length > 0) {
    const equipmentDetails = selectedEquipment.map(
      (item) => `
- ${equipment[0]?.name} (${equipment[0]?.model || "Model N/A"})
  - Capacity: ${equipment[0]?.capacity}
  - Power: ${equipment[0]?.power_requirements || "N/A"}
  - Safety Features: ${equipment[0]?.safety_features || "Standard kit"}`
    );
    enhancedContent += `\n\n## Equipment Specifications:${equipmentDetails.join(
      "\n"
    )}`;
  }

  // Stage 3: AI Safety Recommendations
  const safetyItems =
    aiSuggestions?.filter((s) => s.category === "safety") || [];
  if (safetyItems.length > 0) {
    enhancedContent += `\n\n## AI Safety Recommendations:\n${safetyItems
      .map((s) => `- ${s.content}`)
      .join("\n")}`;
  }

  // Stage 4: Compliance Standards
  enhancedContent += `\n\n## Compliance Requirements:\n- OSHA Standards\n- ISO Certification`;

  updateFormData(enhancedContent);
};
```

### Country-Specific Template Variations

**ZA (South Africa) Variations:**

- Technical specs references SABS (South African Bureau of Standards)
- Safety protocols include MIOSHA (Mining Industry Occupational Safety and Health Act)
- Equipment certifications from NRCS (National Regulator for Compulsory Specifications)

**GN (Guinea) Variations:**

- French language construction standards integration
- West African electrical safety standards
- Mining equipment adaptation for equatorial climate specifications

**SA (Saudi Arabia) Variations:**

- KSA GOSI (General Organization for Social Insurance) compliance
- Middle East electrical safety standards (BS 7671 adaptations)
- Islamic month-adjusted scheduling protocols

### AI Prompt Integration

**Multi-Model Enhancement Pipeline:**

```javascript
const generateEnhancedContent = async (baseContent, context) => {
  // Stage 1: Content Analysis
  const safetyAnalysis = await analyzeSafetyRequirements(
    baseContent,
    context.country
  );
  const technicalSpecs = await extractTechnicalSpecs(baseContent);

  // Stage 2: Template Selection
  const templates = await selectTemplates(context.type, context.country);

  // Stage 3: Content Merge
  const merged = mergeTemplates(baseContent, templates, safetyAnalysis);

  // Stage 4: Compliance Validation
  const validated = await validateCompliance(merged, context.compliance);

  return validated;
};
```

**Enhance Description Panel Components:**

1. **AI Analysis Engine**

   - GPT-4 powered content improvement
   - Category-based filtering (Safety, Technical, Compliance)
   - Real-time suggestion generation

2. **Rich Text Editor**

   - Quill.js integration with format preservation
   - Template insertion with placeholder support
   - Real-time preview functionality

3. **Template Suggestions System**
   - Country-specific boilerplate templates (ZA/GN/SA)
   - Service-type specific templates (Purchase/Service/Work Orders)
   - Equipment-specific template variations

### Content Versioning and Audit Trail

**Modification Tracking:**

```javascript
const enhanced_description: {
  original_hash: string,           // Base content fingerprint
  modifications: [{
    timestamp: Date,
    ai_model: string,              // GPT-4, Claude, etc.
    template_applied: string,      // Equipment, Safety, Compliance
    change_summary: string,        // 500 char summary
    compliance_validation: boolean // Passed regional standards
  }],
  final_content: string
}
```

### Template Performance Analytics

- **Usage Metrics**: Template selection frequency by document type
- **Success Rates**: Template application completion rates
- **Content Quality**: AI enhancement effectiveness scoring
- **Compliance Auditing**: Regional standards adherence tracking

---

## 5. Integration Points

1. **Supabase Services**:
   ```js
   import { createScopeOfWork } from "@services/procurementService";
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
4. Selects country context from dropdown (ZA/GN/SA)
5. Completes AI-assisted form:
   - Baseline content entry with country-specific templates
   - Enhanced Description workflow:
     1. Activate "Enhance Description" button
     2. Select improvement focus area
     3. Review AI suggestions
     4. Apply selected enhancements
6. Final validation with enhanced content
7. Submits for approval (triggers PostgreSQL hooks)

---

## 8. Validation Rules

**Structured Validation Schema:**

```javascript
const validationSchema = yup.object().shape({
  country_code: yup.string().required().oneOf(["ZA", "GN", "SA"]),

  title: yup.string().required().max(255),

  // Equipment-specific validation
  equipment_specs: yup.object().when("scope_type", {
    is: "equipment",
    then: yup.object({
      model: yup.string().required("Model required for equipment orders"),
      capacity: yup.string().required(),
      power_requirements: yup.string().required(),
      safety_ratings: yup
        .string()
        .required("OSHA compliance reference required"),
    }),
  }),

  // Safety protocol validation
  safety_protocols: yup
    .array()
    .of(
      yup.object({
        procedure: yup.string().required(),
        reference: yup.string().required("Manual section reference required"),
        certification: yup
          .string()
          .required("Operator certification standard required"),
      })
    )
    .min(1, "At least one safety protocol required"),

  // Compliance standards validation
  compliance: yup
    .array()
    .of(
      yup.string().oneOf(["OSHA", "ISO", "ZASDH", "CSB"]),
      "Standards must match regional requirements"
    )
    .min(1, "Compliance standards required"),

  // Financial validation
  estimated_cost: yup.number().min(0).max(1000000),

  // Schedule validation
  deadline: yup.date().min(new Date(), "Deadline cannot be in the past"),

  // Enhanced description versioning
  enhanced_description: yup
    .object()
    .shape({
      original_hash: yup.string().required(),
      modifications: yup.array().of(
        yup.object({
          timestamp: yup.date().required(),
          ai_model: yup.string().oneOf(["gpt-4", "claude", "bard"]),
          template_applied: yup
            .string()
            .oneOf(["equipment", "safety", "compliance"]),
          change_summary: yup.string().max(500).required(),
          compliance_validation: yup.boolean().required(),
        })
      ),
      country_specific_templates: yup
        .array()
        .min(1, "Regional templates required"),
    })
    .required("Enhanced description validation required"),
});
```

**Runtime Validation Functions:**

```javascript
// Equipment standard compliance validation
const validateEquipmentStandards = async (specs, model) => {
  const standards = await fetchEquipmentStandards(model, formData.country_code);
  return {
    valid: standards.every((s) => specs[s.key] !== undefined),
    missing: standards.filter((s) => !specs[s.key]),
  };
};

// Template application validation
const validateTemplateApplication = (template, content, country) => {
  const countryStandards = {
    ZA: ["SABS", "MIOSHA", "NRCS"],
    GN: ["NFPA", "French Construction Standards"],
    SA: ["KSA GOSI", "SBC"],
  };

  const required = countryStandards[country] || [];
  const validated = required.every(
    (standard) => content.includes(standard) || template.includes(standard)
  );

  return { valid: validated, required_standards: required };
};
```

---

## 9. Dependencies

```json
"dependencies": {
  "@supabase/supabase-js": "^2.22.0",
  "react-hook-form": "^7.45.0",
  "antd": "^5.9.0",
  "@quilljs/quill": "^2.0.0",
  "openai": "^4.12.0",
  "jsdiff": "^5.0.0"
}
```

---

## 10. Testing

**Key Test Files**:

- `client/src/__tests__/01900-scope-of-work.test.js`
- `server/src/tests/scope_of_work_rls.test.js`

**Template Enhancement Test Cases:**

````javascript
describe("Template Enhancement System", () => {
  test('Equipment template injection', async () => {
    const equipment = { name: 'Cradler Excavator EC380', model: 'EC380', specs: { capacity: '38 tons' } };
    const template = await selectTemplate('equipment');

    const enhanced = await applyTemplate(equipment, template);
    expect(enhanced).toInclude('## Equipment Specifications');
    expect(enhanced).toInclude('Capacity: 38 tons');
  });

  test('Safety protocols validation', () => {
    const content = 'Basic safety measures';
    const validation = validateSafetyContent(content);

    // Should flag missing certification references
    expect(validation.errors).toContain('certification_standard_missing');
    expect(validation.required).toInclude('operator_certification');
  });

  test('Country-specific compliance', async () => {
    const templates = await loadCountryTemplates('SA');
    const content = 'Construction work';

    const validated = await validateCompliance(content, templates);
    expect(validated.standards).toInclude('KSA GOSI');
    expect(validated.standards).toInclude('Saudi Building Code');
  });

  test('AI enhancement integration', async () => {
    const baseContent = 'Simple construction work';
    const aiResponse = {
      suggestions: [
        { category: 'safety', content: 'Add fall protection requirements' },
        { category: 'technical', content: 'Specify material grades' }
      ]
    };

    const enhanced = await processAIEnhancements(baseContent, aiResponse);
    expect(enhanced).toInclude('## AI Safety Recommendations:');
    expect(enhanced).toInclude('fall protection requirements');
  });

  test('Template conflict resolution', () => {
    const equipmentTemplate = '- Model from manual Section 2.1';
    const safetyTemplate = '- Safety rating from manual Section 9.3';

    const resolution = resolveTemplateConflicts([equipmentTemplate, safetyTemplate]);
    expect(resolution.mergedSections).toExist();
    expect(resolution.conflicts.length).toBe(0);
  });
});

**Regional Validation Tests**:
```javascript
test('Country-specific template loading', async () => {
  const { getByLabelText } = render(<ScopeOfWorkModal />);
  fireEvent.change(getByLabelText('country'), { target: { value: 'SA' } });
  await waitFor(() => {
    expect(screen.getByText('KSA Construction Standards')).toBeInTheDocument();
  });
});

**Enhanced Description Test Cases**:

```javascript
describe("Enhanced Description Features", () => {
  test("AI suggestion integration", async () => {
    const mockResponse = { suggestions: ["Improved technical specs"] };
    jest.spyOn(aiService, "getImprovements").mockResolvedValue(mockResponse);

    const { getByLabelText } = render(<ScopeOfWorkModal />);
    fireEvent.click(getByLabelText("enhance-description"));

    await waitFor(() => {
      expect(screen.getByText("Improved technical specs")).toBeInTheDocument();
    });
  });

  test("Content versioning system", () => {
    const modifications = [
      {
        timestamp: new Date(),
        ai_model: "gpt-4",
        change_summary: "Added safety protocols",
      },
    ];

    const { container } = render(
      <ScopeOfWorkModal
        initialValues={{ enhanced_description: { modifications } }}
      />
    );

    expect(container.querySelector(".version-history")).toHaveTextContent(
      "Added safety protocols"
    );
  });
});
````

---

## 11. Maintenance

**Scheduled Tasks**:

- Daily backup of scope records
- Monthly validation of RLS policies
- Quarterly reviews:
  - AI prompt performance metrics
  - Enhancement feature usage statistics
  - Quill editor dependency updates
- Biannual audits:
  - Content versioning integrity
  - Country-specific template updates
  - Regional compliance checks
  - Template enhancement effectiveness metrics
  - AI model performance across geographic regions
  - Equipment specification accuracy validation
- Monthly template performance reviews:
  - Usage analytics by template type
  - Success rates of template applications
  - AI Enhancement quality scoring
  - Compliance standard adherence tracking
