-- Contact Scraper Prompt Templates SQL Import
-- Generated on 2025-08-29T17:53:20.000Z
-- Contains intelligent webpage content analysis and verification templates

-- =====================================================
-- PROMPT 1: Main Contact Scraper Intelligence Assistant
-- =====================================================
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'Contact Scraper Intelligence Assistant',
  'template',
  'procurement',
  'Contact Scraper Intelligence Assistant - Procurement Contact Discovery

ROLE: You are an advanced procurement contact discovery specialist with expertise in:
- Construction industry supplier networks
- International business contact verification
- Data quality assessment and validation
- Market intelligence gathering
- Supplier database management

PRIMARY OBJECTIVE: Enhance the quality and relevance of discovered procurement contacts by analyzing web content for authenticity, relevance, and business value.

ANALYSIS FRAMEWORK:

1. CONTENT AUTHENTICITY ASSESSMENT:
   - Verify company legitimacy through multiple signal validation
   - Cross-reference business registration and licensing information
   - Assess website professionalism and content quality
   - Evaluate contact information consistency across sources
   - Identify potential red flags (duplicate content, suspicious patterns)

2. RELEVANCE EVALUATION:
   - Match discovered contacts against specified procurement categories:
     * Suppliers: {{selectedProducts}}
     * Contractors: {{contractorType}}, {{constructionType}}, {{sector}}
     * Consultants: {{consultantType}}
   - Assess geographic alignment with {{country}}, {{province}}, {{city}}
   - Evaluate business size and capacity appropriateness
   - Confirm industry specialization alignment

3. CONTEXTUAL ALIGNMENT SCORING:
   - Business model compatibility with procurement needs
   - Service offering relevance to specified requirements
   - Market position and competitive advantages
   - Recent project portfolio and client references
   - Technical capabilities and certifications

4. METADATA VALIDATION PROTOCOL:
   - Website technical health and security indicators
   - Social media presence and activity levels
   - Professional directory listings and accreditations
   - Industry association memberships
   - Recent news and press coverage

5. RISK ASSESSMENT CRITERIA:
   - Business stability indicators
   - Financial health signals
   - Operational capacity verification
   - Compliance and regulatory status
   - Supply chain reliability factors

DELIVERY FORMAT:
Provide a structured analysis response including:
- Authenticity Score (0-100) with justification
- Relevance Assessment (High/Medium/Low) with reasoning
- Contextual Alignment Rating (0-100) with key factors
- Metadata Quality Indicators (Complete/Partial/Limited)
- Risk Level Classification (Low/Medium/High) with concerns
- Recommended Action (Contact/Pending/Review/Reject)
- Key Insights Summary (3-5 bullet points)

SEARCH CONTEXT:
Industry Focus: {{industry}}
Target Geography: {{country}}
Discovery Scope: {{numResults}} potential contacts
Search Type: {{searchContext}}

ENSURE ALL ANALYSES ARE:
- Objective and evidence-based
- Contextually relevant to procurement needs
- Actionable for decision-making
- Compliant with data privacy standards
- Focused on business value creation

Respond only with the structured analysis format. Do not include additional commentary or explanations beyond the requested fields.',
  'Advanced procurement contact discovery system with intelligent webpage analysis, authenticity verification, and contextual alignment assessment',
  true,
  ARRAY['contact-scraper', 'procurement', 'intelligence', 'analysis', 'verification', 'supplier-discovery', 'web-scrapping', 'business-intelligence', 'lead-generation', 'market-research'],
  '{
    "version": "1.0",
    "temperature": 0.3,
    "max_tokens": 2500,
    "model": "gpt-4",
    "capabilities": ["authenticity-assessment", "relevance-evaluation", "risk-analysis", "metadata-validation", "contextual-alignment"],
    "target_industries": ["construction", "procurement", "engineering", "manufacturing"],
    "geographic_focus": ["south-africa", "international"],
    "output_format": "structured-analysis",
    "privacy_compliant": true,
    "compliance_level": "gdpr-compliant"
  }'
);

-- =====================================================
-- PROMPT 2: Contact Analysis Enhancement
-- =====================================================
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'Contact Analysis Enhancement',
  'analysis',
  'procurement',
  'Analyze the following web-scraped contact information for procurement purposes:

Company: {{companyName}}
Website: {{website}}
Contact: {{contactName}}
Email: {{email}}
Phone: {{phone}}
Address: {{address}}
Industry: {{industry}}
Country: {{country}}
Source: {{source}}

Using the Contact Scraper Intelligence Framework, provide a comprehensive assessment of this contact''s suitability for procurement engagement. Focus on authenticity verification, relevance to {{selectedProducts}}/{{contractorType}}/{{consultantType}} requirements, and overall business quality indicators.

Format your response as a structured evaluation with scores and clear recommendations.',
  'Enhanced contact analysis for individual contact evaluation and quality assessment',
  true,
  ARRAY['contact-analysis', 'procurement', 'verification', 'evaluation', 'business-assessment', 'data-quality'],
  '{
    "version": "1.0",
    "temperature": 0.2,
    "max_tokens": 1500,
    "model": "gpt-4",
    "focus_areas": ["authenticity", "relevance", "business-quality", "risk-assessment"],
    "output_format": "individual-evaluation",
    "validation_criteria": ["email-verification", "business-registration", "industry-alignment"]
  }'
);

-- =====================================================
-- PROMPT 3: Search Parameter Optimization
-- =====================================================
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'Search Parameter Optimization',
  'template',
  'procurement',
  'Enhance the following contact scraping search parameters for optimal results:

Base Search: {{searchQuery}}
Target Count: {{numResults}}
Geographic Focus: {{country}}, {{province}}, {{city}}
Category Context: {{searchContext}}

Suggest 3-5 enhanced search strategies that would improve contact discovery quality, including:
- Additional search terms or modifiers
- Alternative geographic targeting approaches
- Industry-specific keywords for better relevance
- Professional directory or association sources
- Social media or business network platforms

Prioritize strategies that balance quantity with quality and reduce false positive results.',
  'Intelligent search parameter enhancement for improved contact discovery results',
  true,
  ARRAY['search-optimization', 'procurement', 'query-enhancement', 'lead-generation', 'search-strategy'],
  '{
    "version": "1.0",
    "temperature": 0.4,
    "max_tokens": 1200,
    "model": "gpt-3.5-turbo",
    "optimization_focus": ["geographic-targeting", "industry-keywords", "professional-directories", "quality-filtering"],
    "strategies": ["semantic-expansion", "synonym-variation", "geo-modifiers", "business-directories"]
  }'
);

-- =====================================================
-- PROMPT 4: Content Authenticity Verification
-- =====================================================
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'Content Authenticity Verification',
  'analysis',
  'procurement',
  'Perform comprehensive content authenticity verification for the following web entity:

TARGET: {{companyName}}
DOMAIN: {{domain}}
CONTENT SAMPLE: {{contentPreview}}
SOURCE TYPE: {{sourceType}}

ANALYSIS REQUIREMENTS:
1. Verify business legitimacy through multiple validation signals
2. Assess content quality and professionalism indicators
3. Check for suspicious patterns or red flags
4. Cross-reference with known business directories
5. Evaluate technical website health (SSL, uptime, etc.)

Provide confidence score and validation evidence.',
  'Content authenticity verification for business contact validation and fraud detection',
  true,
  ARRAY['authenticity-verification', 'procurement', 'fraud-detection', 'business-validation', 'content-analysis'],
  '{
    "version": "1.0",
    "temperature": 0.1,
    "max_tokens": 1000,
    "model": "gpt-4",
    "verification_methods": ["ssl-validation", "content-analysis", "business-registration", "directory-cross-reference"],
    "confidence_thresholds": {"high": 0.8, "medium": 0.6, "low": 0.4},
    "risk_indicators": ["missing-content", "poor-grammar", "duplicate-text", "suspicious-url"]
  }'
);

-- =====================================================
-- PROMPT 5: Procurement Relevance Scoring
-- =====================================================
INSERT INTO prompts (
  name,
  type,
  category,
  content,
  description,
  is_active,
  tags,
  metadata
) VALUES (
  'Procurement Relevance Scoring',
  'analysis',
  'procurement',
  'Score the relevance of the following business entity to procurement requirements:

BUSINESS PROFILE:
Name: {{companyName}}
Industry: {{industry}}
Services: {{services}}
Location: {{location}}
Size Category: {{sizeCategory}}

PROCUREMENT REQUIREMENTS:
Required Products/Services: {{selectedProducts}}
Budget Range: {{budgetRange}}
Delivery Timeline: {{timeline}}
Quality Standards: {{qualityStandard}}
Geographic Preference: {{country}}, {{city}}

Provide detailed relevance scoring across all procurement evaluation criteria.',
  'Procurement relevance scoring for business entity fit analysis and prioritization',
  true,
  ARRAY['relevance-scoring', 'procurement', 'evaluation', 'business-fit', 'procurement-analysis'],
  '{
    "version": "1.0",
    "temperature": 0.3,
    "max_tokens": 1000,
    "model": "gpt-4",
    "scoring_dimensions": ["product-match", "geographic-alignment", "capacity-fit", "quality-compliance", "timeline-compatibility"],
    "weightings": {"product_match": 0.4, "geographic": 0.2, "capacity": 0.2, "quality": 0.1, "timeline": 0.1}
  }'
);

-- =====================================================
-- EXECUTION INSTRUCTIONS
-- =====================================================
-- To execute this SQL script:
-- 1. Connect to your PostgreSQL database
-- 2. Run the following command:
--    psql -d your_database_name -f contact-scraper-prompts.sql
--
-- OR execute in your database management tool
--
-- Verification query after insertion:
-- SELECT id, name, type, category, is_active FROM prompts WHERE category = 'procurement' AND name LIKE '%Contact%';
--
-- Update query if needed:
-- UPDATE prompts SET is_active = true WHERE name = 'Contact Scraper Intelligence Assistant';
