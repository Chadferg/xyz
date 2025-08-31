export const enhancePrompt = async (prompt) => {
  // Mock AI suggestions with 1s delay
  return new Promise(resolve => setTimeout(() => {
    resolve({
      suggestions: [
        'Consider adding industry-specific terminology',
        'Include measurable success metrics',
        'Add compliance requirements section',
        'Specify expected output format',
        'Define target audience and tone'
      ]
    });
  }, 1000));
};

export const getTemplates = async () => {
  // Mock templates with 0.5s delay
  return new Promise(resolve => setTimeout(() => {
    resolve([
      {
        id: 1,
        name: 'Heavy Equipment Specs',
        content: `Technical Requirements (From Vendor Manual):
- Equipment Type: [Crane/Excavator/Dozer from Section 1.2]
- Model Number: [Section 2.1 Identification]
- Load Capacity: [Max working load - Table 3.1]
- Power System: [Engine specs - Section 4.2]
- Safety Systems: [ISO 13849 PLd compliant - Section 9.4]
- Operational Limits: [Terrain/Slope requirements - Section 5.3]
- Maintenance Schedule: [Daily/Weekly checks - Section 6.5]
- Environmental Tolerance: [Operating temp range - Table 10.3]
- Compliance: [ANSI/SAI standards - Appendix B]`
      },
      {
        id: 2,
        name: 'Country Legal Compliance',
        content: `Country-Specific Legal Requirements:

1. South Africa:
- POPIA Compliance (Protection of Personal Information Act)
- Broad-Based Black Economic Empowerment (B-BBEE)
- Construction Regulations: OHS Act 85 of 1993
- Mining: MPRDA Regulations (Mineral and Petroleum Resources Development Act)

2. Guinea:
- Code Minier (Mining Code) 2011/2013
- Data Localization: Personal data must be stored locally
- Environmental: Code de l'Environnement
- Labor: Code du Travail (2014 reforms)

3. Saudi Arabia:
- SDAIA Regulations (Saudi Data & AI Authority)
- Vision 2030 Local Content Requirements
- Saudi Building Code (SBC 601/602)
- Anti-Corruption Law (Nazaha Regulations)
- Labor Law (Royal Decree M/51)`
      },
      {
        id: 3,
        name: 'Construction SOW',
        content: `Heavy Equipment Scope of Work Template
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
  - Noise ordinance adherence (Table 10.1 Decibel Limits)`
      }
    ]);
  }, 500));
};