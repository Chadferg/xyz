# Tavily API Configuration for Contact Scraper

## 📋 **Overview**

This document provides the complete SQL-based setup for configuring Tavily API to work with the Contact Scraper system. The Tavily Search API provides intelligent web search capabilities that enable the Contact Scraper to discover authentic procurement contacts.

## 🔧 **Prerequisites**

- PostgreSQL/Supabase database with `external_apis` table
- Valid Tavily API key from [Tavily](https://tavily.com)
- Contact Scraper prompt templates deployed (see `contact-scraper-prompts.sql`)

## 📁 **Files in This Configuration**

| File | Purpose |
|------|---------|
| `add-tavily-api-configuration.sql` | Adds Tavily API configuration to database |
| `verify-tavily-api-configuration.sql` | Verifies installation and system readiness |
| `TAVILY_API_CONFIGURATION_README.md` | This documentation file |

## 🚀 **Quick Setup**

### **Step 1: Get Tavily API Key**
1. Visit [Tavily](https://tavily.com)
2. Sign up for an account
3. Generate an API key from your dashboard
4. Note down your API key (starts with `tvly-`)

### **Step 2: Deploy Contact Scraper Prompts**
```bash
# First deploy the AI prompt templates
psql -d your_database_name -f client/src/common/data/contact-scraper-prompts.sql
```

### **Step 3: Deploy Tavily API Configuration**
```bash
# Add Tavily API configuration (replace YOUR_KEY with actual key)
psql -d your_database_name -f client/src/common/data/add-tavily-api-configuration.sql
```

### **Step 4: Verify Installation**
```bash
# Verify everything is working
psql -d your_database_name -f client/src/common/data/verify-tavily-api-configuration.sql
```

## 📊 **Database Schema**

The Tavily configuration uses the following `external_apis` table structure:

| Column | Type | Description |
|--------|------|-------------|
| `id` | bigint | Primary key (auto-increment) |
| `api_name` | text | Descriptive name (e.g., "Tavily Search API") |
| `api_type` | text | Must be "Tavily" for system recognition |
| `endpoint_url` | text | Tavily API endpoint URL |
| `api_key` | text | Encrypted Tavily API key |
| `organization_id` | text | Organization context |
| `is_active` | boolean | Enable/disable configuration |
| `created_at` | timestamp | Record creation timestamp |
| `updated_at` | timestamp | Last update timestamp |

## 🛠️ **Manual Configuration (Alternative)**

### **Through Web UI**
1. Navigate to: `http://localhost:3001/pages/02050-information-technology/external-api-settings`
2. Click "**+ Add New API Configuration**"
3. Fill in the form:
   - **API Name:** `Tavily Search API`
   - **API Type:** `Tavily` (from dropdown)
   - **Endpoint URL:** `https://api.tavily.com/search`
   - **API Key:** `tvly-your-actual-api-key-here`
4. Check "**Active**" checkbox
5. Click "**Create Configuration**"
6. Click "**Test Connection**" to verify

### **Through Supabase Dashboard**
1. Open your Supabase project
2. Go to **SQL Editor**
3. Run the SQL script from `add-tavily-api-configuration.sql`
4. Replace the placeholder API key with your real key

## 🔍 **Verification Queries**

### **Check Configuration Exists**
```sql
SELECT api_name, api_type, LEFT(api_key, 10) || '...' as key_preview, is_active
FROM external_apis
WHERE api_type = 'Tavily';
```

### **System Readiness Check**
```sql
-- Check both prompts and API configuration
SELECT 'Contact Scraper Prompts' as component, COUNT(*) as count
FROM prompts WHERE category = 'procurement' AND name LIKE '%Contact%' AND is_active = true
UNION ALL
SELECT 'Tavily API Config' as component, COUNT(*) as count
FROM external_apis WHERE api_type = 'Tavily' AND is_active = true;
```

## ⚙️ **Configuration Options**

### **Multiple Environments**
```sql
-- Production Configuration
INSERT INTO external_apis (api_name, api_type, endpoint_url, api_key, organization_id, is_active)
VALUES ('Tavily Search API - Production', 'Tavily', 'https://api.tavily.com/search', 'tvly-prod-key', 'default-org', true);

-- Development Configuration
INSERT INTO external_apis (api_name, api_type, endpoint_url, api_key, organization_id, is_active)
VALUES ('Tavily Search API - Development', 'Tavily', 'https://api.tavily.com/search', 'tvly-dev-key', 'default-org', false);
```

### **Organization-Specific Configurations**
```sql
INSERT INTO external_apis (api_name, api_type, endpoint_url, api_key, organization_id, is_active)
VALUES ('Tavily API - South Africa', 'Tavily', 'https://api.tavily.com/search', 'tvly-za-key', 'za-org', true);

INSERT INTO external_apis (api_name, api_type, endpoint_url, api_key, organization_id, is_active)
VALUES ('Tavily API - International', 'Tavily', 'https://api.tavily.com/search', 'tvly-intl-key', 'intl-org', true);
```

## 🧪 **Testing Configuration**

### **Test API Connection**
```bash
# Using the UI (recommended)
Navigate to External API Settings → Click "Test Connection"
```

### **Manual API Test**
```bash
curl -X POST https://api.tavily.com/search \
  -H "Content-Type: application/json" \
  -d '{
    "api_key": "YOUR_TAVILY_API_KEY",
    "query": "construction suppliers South Africa",
    "max_results": 5
  }'
```

### **Contact Scraper Test**
1. Go to: `http://localhost:3001/pages/01900-procurement/scope-of-work`
2. Click "**Contact Scraper**" button
3. Select product (e.g., "Steel")
4. Set location: "South Africa"
5. Click "**Scrape Contact Information**"
6. Should see: "✅ API Configuration Complete\n\nTavily API found"

## 🐛 **Troubleshooting**

### **Common Issues**

#### **1. Tavily API Not Found**
```sql
-- Check if configuration exists
SELECT * FROM external_apis WHERE api_type = 'Tavily';

-- If no results, run the add script again
\i add-tavily-api-configuration.sql
```

#### **2. Invalid API Key**
```sql
-- Update with correct key
UPDATE external_apis
SET api_key = 'tvly-YOUR_REAL_KEY_HERE',
    updated_at = CURRENT_TIMESTAMP
WHERE api_type = 'Tavily';
```

#### **3. Multiple Active Configurations**
```sql
-- Deactivate old configurations, keep one active
UPDATE external_apis
SET is_active = false
WHERE api_type = 'Tavily' AND created_at < (
  SELECT MAX(created_at) FROM external_apis WHERE api_type = 'Tavily'
);
```

#### **4. Contact Scraper Shows "API Not Configured"**
```sql
-- Check database connectivity
SELECT COUNT(*) FROM external_apis WHERE api_type = 'Tavily' AND is_active = true;

-- Restart application if config change was made
# Kill and restart the application
killall node npm
./build_and_serve.sh
```

## ⚠️ **Security Considerations**

- **API Key Encryption:** Rotate keys regularly
- **Access Control:** Limit who can manage API configurations
- **Audit Logging:** Monitor API usage through Tavily dashboard
- **Rate Limits:** Be aware of Tavily API rate limits (1000 requests/month free tier)

## 📈 **Performance Optimization**

- **Cache Results:** Implement result caching for frequent searches
- **Rate Limiting:** Respect Tavily API limits
- **Batch Processing:** Group similar searches together
- **Connection Pooling:** Use connection pooling for production

## 🎯 **Integration Points**

### **Frontend Components**
- `ContactScraperModal.jsx` - Main interface
- `ExternalApiSettings.jsx` - API management UI
- `DisplayFlowisePrompts.jsx` - Shows prompt templates

### **Backend Services**
- `externalApiConfigurationService.js` - API management
- `contactScraperPromptService.js` - Prompt templates
- Database triggers for audit logging

### **Database Tables**
- `external_apis` - API configurations
- `prompts` - AI prompt templates
- `suppliers` - Scraped contact data

## 📞 **Support**

### **For Tavily API Issues:**
- Check [Tavily Documentation](https://docs.tavily.com)
- Verify API key validity in Tavily dashboard
- Check API usage limits and billing

### **For Contact Scraper Issues:**
- Verify both prompt templates and API configuration exist
- Check application logs for error messages
- Ensure database connectivity

### **For Database Issues:**
- Verify `external_apis` table structure
- Check user permissions for INSERT/SELECT operations
- Ensure Supabase connection settings are correct

---

## ✅ **Quick Reference**

```bash
# Deploy everything (run in order)
psql -d your_db -f contact-scraper-prompts.sql
psql -d your_db -f add-tavily-api-configuration.sql
psql -d your_db -f verify-tavily-api-configuration.sql

# Access application
open http://localhost:3001/pages/01900-procurement/scope-of-work
```

**🎉 System Ready:** Your Contact Scraper now has AI-powered search capabilities!
