# Contact Scraper Prompt Templates - SQL Deployment Guide

## 📋 Overview
This directory contains SQL scripts to deploy the Contact Scraper Intelligence Assistant prompt templates directly into your database. These templates are designed for intelligent webpage content analysis and procurement contact verification.

## 📁 Files Included

### `contact-scraper-prompts.sql` - Main Deployment Script
Contains the complete SQL script to insert all Contact Scraper prompt templates.

**Contains 5 prompt templates:**
1. **Contact Scraper Intelligence Assistant** - Main analysis framework
2. **Contact Analysis Enhancement** - Individual contact evaluation
3. **Search Parameter Optimization** - Query enhancement
4. **Content Authenticity Verification** - Fraud detection and validation
5. **Procurement Relevance Scoring** - Business fit analysis

### `verify-contact-scraper-prompts.sql` - Verification Script
SQL queries to verify successful deployment and check prompt status.

## 🚀 Execution Instructions

### Method 1: Command Line
```bash
# Connect to PostgreSQL
psql -d your_database_name -f contact-scraper-prompts.sql

# Verify deployment
psql -d your_database_name -f verify-contact-scraper-prompts.sql
```

### Method 2: Database Management Tool
1. Open your preferred DB management tool (pgAdmin, DBeaver, etc.)
2. Connect to your PostgreSQL database
3. Execute the `contact-scraper-prompts.sql` script
4. Run the `verify-contact-scraper-prompts.sql` for verification

### Method 3: Application Integration
```javascript
// Through your application's API
fetch('/api/prompts', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'Contact Scraper Intelligence Assistant',
    type: 'template',
    category: 'procurement',
    content: promptContent,
    // ... other fields
  })
});
```

## 🔍 Post-Deployment Verification

After executing the main script, verify successful deployment:

```sql
-- Check if prompts exist
SELECT name FROM prompts WHERE category = 'procurement' AND name LIKE '%Contact%';

-- Verify metadata
SELECT name, metadata->>'version' as version FROM prompts WHERE name LIKE '%Contact%';
```

## 🎯 Prompt Capabilities

### Main Intelligence Assistant
- **Authenticity Assessment** - Verify business legitimacy
- **Relevance Evaluation** - Match against procurement categories
- **Contextual Alignment** - Business compatibility scoring
- **Metadata Validation** - Website health indicators
- **Risk Assessment** - Stability and compliance analysis

### Application Integration Points

#### 1. Contact Scraper API Integration
```javascript
// Using ContactScraperPromptService
const scraperPrompt = contactScraperPromptService.getContactScraperPrompt({
  selectedProducts: ["Steel", "Concrete"],
  contractorType: "General Contractor",
  country: "South Africa"
});
```

#### 2. Custom API Endpoints
```javascript
// Direct API usage
const response = await fetch('/api/prompts/contact-scraper-main', {
  method: 'GET'
});
const prompt = await response.json();
```

#### 3. Database Direct Query
```sql
-- Application can retrieve prompts via direct queries
SELECT content, metadata FROM prompts
WHERE name = 'Contact Scraper Intelligence Assistant'
AND is_active = true;
```

## ⚡ Performance & Optimization

### Recommended Settings:
- **Temperature**: 0.3 (for main analysis)
- **Max Tokens**: 2500 (for comprehensive analysis)
- **Model**: GPT-4 (for high accuracy)

### Caching Strategy:
- Implement Redis caching for frequently used prompts
- Cache template variable substitutions
- Use database indexing on `category` and `name` fields

## 🔒 Security Considerations

### Prompt Template Security:
- Templates use parameterized input via `{{variable}}` syntax
- No direct SQL injection risks
- Templates validate all replacement variables

### Access Control:
```sql
-- Create role-based access control
GRANT SELECT ON prompts TO procurement_users;
GRANT UPDATE ON prompts TO admin_users;
```

## 🧪 Testing & Validation

### Test Cases:
1. **Basic Contact Analysis** - Test with dummy contact data
2. **Authenticity Detection** - Test with suspicious vs legitimate websites
3. **Geographic Relevance** - Test location-based filtering
4. **Industry Matching** - Test cross-industry compatibility

### Performance Benchmarks:
- Target response time: < 3 seconds for contact analysis
- Accuracy rate: > 85% for authenticity verification
- Recall rate: > 90% for relevant contact identification

## 📝 Usage Examples

### Procurement Contact Research:
```javascript
// Example usage in procurement contact discovery
const searchParams = {
  country: "South Africa",
  selectedProducts: ["Construction Materials", "Steel"],
  numResults: 20
};

const analysisPrompt = contactScraperPromptService.getContactScraperPrompt(searchParams);
```

### Contractor Evaluation:
```javascript
// Contractor-specific analysis
const contractorParams = {
  contractorType: "General Contractor",
  constructionType: "EPCM",
  sector: "Infrastructure",
  country: "South Africa"
};

const contractorPrompt = contactScraperPromptService.getContactScraperPrompt(contractorParams);
```

## 🔄 Version Management

### Current Version: 1.0
- Initial release with core capabilities
- Basic authenticity verification
- Relevance scoring framework

### Future Enhancements:
- Machine learning model integration
- Real-time website health monitoring
- Automated data source validation
- Advanced fraud detection algorithms

## 📞 Support

For technical support or questions about these prompt templates:
- File location: `client/src/common/data/contact-scraper-prompts.sql`
- Documentation: Generated on 2025-08-29T17:53:20.000Z
- Version: 1.0

## 📊 Monitoring & Analytics

Track prompt performance and usage:

```sql
-- Daily usage statistics
SELECT DATE(created_at), COUNT(*) as usage_count
FROM prompt_usage_logs
WHERE prompt_name LIKE '%Contact%'
GROUP BY DATE(created_at);

-- Performance metrics
SELECT prompt_name, AVG(response_time) as avg_response_time,
       AVG(confidence_score) as avg_confidence
FROM prompt_performance_metrics
WHERE prompt_name LIKE '%Contact%'
GROUP BY prompt_name;
