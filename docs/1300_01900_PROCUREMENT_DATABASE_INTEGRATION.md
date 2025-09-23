# Procurement Database Integration Guide

## Overview
This document describes the database integration for the procurement module, including the contractors, suppliers, and consultants tables that store contact information scraped by the enhanced ContactScraperModal with advanced filtering capabilities.

## Database Schema

### Contractors Table
```sql
CREATE TABLE IF NOT EXISTS public.contractors (
  id SERIAL PRIMARY KEY,
  name CHARACTER VARYING(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  address TEXT,
  email TEXT,
  phone TEXT,
  contact_person TEXT,
  project_id UUID,
  contractor_type TEXT,
  construction_type TEXT,
  sector TEXT,
  CONSTRAINT contractors_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects (id)
) TABLESPACE pg_default;

COMMENT ON TABLE public.contractors IS 'Table to store contractor information for projects';
COMMENT ON COLUMN public.contractors.contractor_type IS 'Type of contractor (e.g., general, electrical, plumbing)';
COMMENT ON COLUMN public.contractors.construction_type IS 'Type of construction (EPCM, EPC, Construction Only, Design-Build)';
COMMENT ON COLUMN public.contractors.sector IS 'Industry sector (Mining, Oil & Gas, Power Generation, etc)';
```

### Suppliers Table
```sql
CREATE TABLE IF NOT EXISTS public.suppliers (
  id SERIAL PRIMARY KEY,
  name CHARACTER VARYING(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  address TEXT,
  email TEXT,
  phone TEXT,
  contact_person TEXT,
  project_id UUID,
  supplier_type TEXT,
  CONSTRAINT suppliers_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects (id)
) TABLESPACE pg_default;

COMMENT ON TABLE public.suppliers IS 'Table to store supplier information for procurement';
COMMENT ON COLUMN public.suppliers.supplier_type IS 'Type of supplier (e.g., materials, equipment, services)';
```

### Consultants Table
```sql
CREATE TABLE IF NOT EXISTS public.consultants (
  id SERIAL PRIMARY KEY,
  name CHARACTER VARYING(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  address TEXT,
  email TEXT,
  phone TEXT,
  contact_person TEXT,
  project_id UUID,
  consultant_type TEXT,
  CONSTRAINT consultants_project_id_fkey FOREIGN KEY (project_id) REFERENCES projects (id)
) TABLESPACE pg_default;

COMMENT ON TABLE public.consultants IS 'Table to store consultant information for projects';
COMMENT ON COLUMN public.consultants.consultant_type IS 'Type of consultant (e.g., engineering, architectural, legal)';
```

## Enhanced ContactScraperModal Features

The enhanced ContactScraperModal provides advanced filtering capabilities for each entity type:

### Suppliers
- **Product-based search**: Search by specific products/materials with checkbox selection
- **Multiple product selection**: Select multiple products to search for suppliers that handle all selected items
- **Add new products**: Ability to add products not currently in the predefined list
- **Automatic supplier_type population**: Supplier type is automatically set based on selected products

### Contractors
- **Contractor Type**: Filter by specialization (General Contractor, Electrical Contractor, etc.)
- **Construction Type**: Filter by project delivery method (EPCM, EPC, Construction Only, Design-Build)
- **Sector**: Filter by industry sector (Mining, Oil & Gas, Power Generation, etc.)
- **Enhanced categorization**: All contractor-specific fields are automatically populated

### Consultants
- **Consultant Type**: Filter by area of expertise (Civil Engineer, Architect, Project Manager, etc.)
- **Specialization tracking**: Automatic consultant_type population based on selection

## Data Flow

1. User selects entity type (Suppliers/Contractors/Consultants) in ContactScraperModal
2. User applies specific filters based on entity type:
   - Suppliers: Select products from checkbox list or add new products
   - Contractors: Select contractor type, construction type, and sector from dropdowns
   - Consultants: Select consultant type from dropdown
3. User enters common search criteria (country, number of results, email, etc.)
4. LangChain agent scrapes web for contact information using enhanced search parameters
5. Results are automatically saved to appropriate Supabase table with contextual metadata
6. Data is available for reporting and project assignment with enhanced filtering capabilities

## Migration Scripts

To create the tables, run the migration script:
`sql/create-suppliers-consultants-tables.sql`

This script is safe to run on both new and existing installations as it uses `IF NOT EXISTS` clauses and will add the enhanced fields to existing tables automatically.

If you prefer to run a separate script to add the enhanced fields to existing tables, run:
`sql/alter-contractors-add-enhanced-fields.sql`

Both scripts are idempotent and can be run multiple times without causing errors.

## Multi-Source Tender Integration System

### Overview
The procurement module now includes a comprehensive multi-source tender integration system that connects to three major South African government tender platforms:

- **OCDS API** (Open Contracting Data Standard) - RESTful API integration
- **eTenders National Treasury Portal** - Web scraping integration
- **CSD (Central Supplier Database)** - Supplier verification integration

### Integration Architecture

#### System Components
- **Integration Service** (`server/src/services/tender-integration-service.js`)
- **API Routes** (`server/src/routes/tender-integration-routes.js`)
- **Dashboard UI** (`client/src/pages/01900-procurement/components/01900-integration-management-page.js`)
- **Database Schema** (`sql/create_tender_integration_tables.sql`)
- **Setup Script** (`setup-tender-integration.sh`)

#### Database Tables
The integration system uses 9 specialized tables:

1. **integration_sources** - Configuration for each data source
2. **integration_sync_history** - Audit trail of all sync operations
3. **integration_metrics** - Performance and usage metrics
4. **integration_error_logs** - Error tracking and debugging
5. **multi_source_tenders** - Normalized tender data from all sources
6. **supplier_verifications** - CSD verification records
7. **tender_attachments** - Document management
8. **integration_config** - System-wide configuration
9. **integration_notifications** - User notification preferences

#### Integration Types
- **API Integration**: Direct RESTful API calls with authentication
- **Web Scraping**: Automated browser-based data extraction
- **Real-time Updates**: Webhook support for live data updates

### Integration Sources Configuration

#### OCDS API Integration
```javascript
{
  source_id: 'ocds_api',
  name: 'OCDS API',
  integration_type: 'api',
  base_url: 'https://api.data.gov.za/v1/ocds',
  api_key_encrypted: 'encrypted_api_key',
  sync_interval_minutes: 15,
  rate_limit_per_minute: 60,
  timeout_seconds: 30
}
```

#### eTenders Portal Integration
```javascript
{
  source_id: 'etenders_portal',
  name: 'eTenders National Treasury',
  integration_type: 'web_scraping',
  base_url: 'https://www.etenders.gov.za',
  username: 'encrypted_username',
  password_encrypted: 'encrypted_password',
  sync_interval_minutes: 30,
  rate_limit_per_minute: 10,
  timeout_seconds: 60
}
```

#### CSD Supplier Database Integration
```javascript
{
  source_id: 'csd_database',
  name: 'Central Supplier Database',
  integration_type: 'api',
  base_url: 'https://secure.csd.gov.za',
  api_key_encrypted: 'encrypted_api_key',
  sync_interval_minutes: 60,
  rate_limit_per_minute: 30,
  timeout_seconds: 45
}
```

### API Endpoints

#### Integration Management
- `GET /api/tender-integration/health` - System health check
- `POST /api/tender-integration/initialize` - Initialize integration service
- `GET /api/tender-integration/sources` - List all integration sources
- `PUT /api/tender-integration/sources/:sourceId` - Update source configuration
- `POST /api/tender-integration/sources/:sourceId/test` - Test connection
- `POST /api/tender-integration/sources/:sourceId/sync` - Trigger manual sync

#### Data Access
- `GET /api/tender-integration/sync-history` - Get sync history
- `GET /api/tender-integration/metrics` - Get performance metrics
- `GET /api/tender-integration/errors` - Get error logs
- `GET /api/tender-integration/tenders` - Get multi-source tenders
- `GET /api/tender-integration/suppliers/verifications` - Get supplier verifications

#### Bulk Operations
- `POST /api/tender-integration/bulk/sync` - Bulk sync multiple sources
- `POST /api/tender-integration/webhooks/:sourceId` - Webhook endpoints

### Dashboard Features

#### Real-time Monitoring
- Integration status indicators (Active/Inactive/Error/Syncing)
- Performance metrics and statistics
- Sync history with detailed logs
- Error tracking and notifications

#### Management Controls
- Configure integration parameters
- Test connections to data sources
- Trigger manual synchronization
- Enable/disable integrations
- View detailed sync reports

#### Filtering and Search
- Filter by integration status
- Filter by integration type (API/Web Scraping)
- Search across integration sources
- Sort by last sync time, success rate, etc.

### Setup and Configuration

#### Automated Setup Script
```bash
# Run the setup script
./setup-tender-integration.sh

# This will:
# 1. Create database tables
# 2. Set up environment variables
# 3. Configure integration sources
# 4. Initialize the integration service
# 5. Start scheduled sync processes
```

#### Environment Variables
```bash
# OCDS API Configuration
OCDS_API_BASE_URL=https://api.data.gov.za/v1/ocds
OCDS_API_KEY=your_api_key_here

# eTenders Configuration
ETENDERS_BASE_URL=https://www.etenders.gov.za
ETENDERS_USERNAME=your_username
ETENDERS_PASSWORD=your_password

# CSD Configuration
CSD_BASE_URL=https://secure.csd.gov.za
CSD_API_KEY=your_api_key_here

# Integration Service Configuration
INTEGRATION_SYNC_INTERVAL_MINUTES=15
INTEGRATION_MAX_RETRIES=3
INTEGRATION_RETRY_DELAY_SECONDS=5
```

### Data Flow and Processing

#### Automated Sync Process
1. **Initialization**: Integration service starts with configured sources
2. **Scheduling**: Each source has its own sync interval (15-60 minutes)
3. **Data Fetching**: API calls or web scraping based on source type
4. **Transformation**: Raw data normalized to common schema
5. **Deduplication**: Remove duplicate records across sources
6. **Storage**: Save to multi_source_tenders table
7. **Notification**: Update dashboard and send alerts

#### Error Handling and Recovery
- **Retry Logic**: Exponential backoff for failed requests
- **Error Logging**: Detailed error tracking in integration_error_logs
- **Health Monitoring**: Continuous health checks for all sources
- **Alert System**: Email/SMS notifications for critical failures
- **Recovery Procedures**: Automatic retry with manual override options

### Security and Compliance

#### Authentication
- API key encryption for sensitive credentials
- JWT token validation for admin operations
- Row Level Security (RLS) policies on all tables
- Organization-based data isolation

#### Data Protection
- Encrypted storage of API keys and passwords
- Audit logging for all data access
- GDPR compliance for personal data handling
- South African POPIA compliance

#### Access Control
- Admin-only configuration management
- User-based data access permissions
- Integration-specific access controls
- Audit trail for all operations

### Performance Optimization

#### Caching Strategy
- Redis caching for frequently accessed data
- Database query optimization with indexes
- Connection pooling for API calls
- Batch processing for large datasets

#### Monitoring and Analytics
- Real-time performance metrics
- Success rate tracking per integration
- Response time monitoring
- Resource usage analytics

### Testing and Validation

#### Integration Testing
- Connection testing for each source
- Data validation against schemas
- Performance benchmarking
- Error scenario testing

#### User Acceptance Testing
- End-to-end workflow testing
- Data accuracy verification
- UI/UX testing
- Performance testing under load

### Troubleshooting Guide

#### Common Issues
1. **API Connection Failures**
   - Check API credentials and endpoints
   - Verify network connectivity
   - Review rate limiting settings

2. **Web Scraping Issues**
   - Check website structure changes
   - Verify login credentials
   - Monitor for anti-bot measures

3. **Database Performance**
   - Optimize queries with proper indexing
   - Monitor connection pool usage
   - Check for long-running transactions

4. **Sync Failures**
   - Review error logs in integration_error_logs table
   - Check integration source status
   - Verify data transformation logic

#### Debug Mode
Enable debug logging by setting:
```javascript
const DEBUG_MODE = process.env.NODE_ENV === 'development';
```

### Future Enhancements

- **AI-Powered Data Matching**: Machine learning for better data correlation
- **Advanced Analytics**: Predictive analytics for tender success rates
- **Mobile Integration**: Mobile app for on-the-go access
- **Multi-language Support**: Support for additional African languages
- **Blockchain Integration**: Immutable audit trail for tender processes
- **Advanced Reporting**: Business intelligence dashboards
- **Workflow Automation**: Automated tender response generation
- **Supplier Portal**: Direct supplier communication platform

#### Integration with Existing Systems
- Seamless integration with current tender management system
- Shared authentication and user management
- Unified dashboard and reporting
- Consistent UI/UX patterns
- Shared data models where applicable
